"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { TEMPLATE_METHODS, kanbanLevelOf, type Board, type BoardMapping, type CardType, type MappingResult, type TemplateInfo } from "@trainyard/core";
import type { RefSummary } from "@/components/link-picker";
import { CanvasEditor, cssColor } from "@/components/canvas-editor";
import { ClassBoard } from "@/components/class-board";
import { KanbanBoard } from "@/components/kanban-board";
import { TeamBoard } from "@/components/team-board";
import { ReadinessBoard } from "@/components/readiness-board";
import { AlignBriefCanvasBoard, HexagonCanvasBoard, KpiCanvasBoard, TransformationCanvasBoard, ValueMaxCanvasBoard } from "@/components/transformation-canvas";
import dynamic from "next/dynamic";
import { ErrorList, Loading, PageHead } from "@/components/ui";
import { CLASS_LANGUAGES, useClassLanguage } from "@/lib/translate";
import { api, download, useApi, useMe, type ApiFailure } from "@/lib/api";

// Loaded when needed, not with the page: the planning room (its own bundle), and the trainer's panels.
const PlanningRoomPage = dynamic(() => import("@/components/planning-pages").then((m) => m.PlanningRoomPage), { ssr: false, loading: () => <Loading error={null} /> });
const ClassStudents = dynamic(() => import("@/components/class-students").then((m) => m.ClassStudents), { ssr: false });
const ImportActivities = dynamic(() => import("@/components/activity-editor").then((m) => m.ImportActivities), { ssr: false });
const AssistButton = dynamic(() => import("@/components/assist").then((m) => m.AssistButton as React.ComponentType<React.ComponentProps<typeof m.AssistButton<BoardReview>>>), { ssr: false });

const SOURCE_LABEL: Record<string, string> = { miro: "Miro", lucid: "Lucid", mural: "Mural", monday: "monday.com", trello: "Trello", iobeya: "iObeya", csv: "CSV", json: "JSON", trainyard: "Trainyard" };

interface BoardReview {
  summary: string;
  themes: { name: string; cardIds: string[] }[];
  risks: { title: string; why: string; cardIds: string[] }[];
  dependencies: { fromCardId: string; toCardId: string; why: string }[];
  questions: string[];
}

export default function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const view = useApi<{ board: Board; shape: "canvas" | "table" | "mixed" | "empty"; refs: Record<string, RefSummary | null>; cardTypes: CardType[] }>(`/v1/boards/${encodeURIComponent(id)}`);
  const model = useApi<{ model: { workLevels: { key: string; label: string; planned?: boolean }[] } }>("/v1/model");
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [tab, setTab] = useState<"board" | "map">("board");
  const [showStudents, setShowStudents] = useState(false);
  const me = useMe();
  const router = useRouter();
  // A class shows in its own language, to its trainers and its students.
  const lang = typeof view.data?.board.fields?.lang === "string" ? view.data.board.fields.lang : undefined;
  useClassLanguage(lang);
  if (!view.data || (!model.data && !me.data?.principal.guestBoardId)) return <Loading error={view.error ?? (me.data?.principal.guestBoardId ? null : model.error)} />;
  const { board, shape } = view.data;
  // A class board shows a tab per lesson; a student who joined by link sees only that.
  const isClass = !!board.fields?.class;
  // A board made from the "PI planning room" template is the planning room with its own document.
  const isRoom = board.fields?.room === "planning";
  // A board made from a Kanban template (portfolio, Solution Train, ART, team) is that level's Kanban board.
  const kanban = board.frames[0] ? kanbanLevelOf(board) : null;
  const teamBoard = !!board.fields?.teamBoard && !!board.frames[0];
  const readiness = !!board.fields?.readiness && !!board.frames[0];
  const tcanvas = !!board.fields?.transformationCanvas && !!board.frames[0];
  const guest = !!me.data?.principal.guestBoardId;
  // The public demo is read-only: every board shows, nothing invites a change (the server refuses it too).
  const demo = !!(me.data?.principal as { demo?: boolean } | undefined)?.demo;
  if (guest) {
    return (
      <>
        <PageHead title={board.name} sub="Your class board: open a lesson tab, add cards and write on them. Your trainer and classmates see the same board." />
        {err ? <ErrorList title="That did not work" items={[{ message: err }]} /> : null}
        <ClassBoard board={board} refs={view.data.refs} cardTypes={view.data.cardTypes} readOnly={false} onChanged={() => void view.reload()} onError={setErr} trainer={false} />
      </>
    );
  }

  const run = async (label: string, fn: () => Promise<unknown>) => {
    try {
      await fn();
      setErr(null);
      setDone(label);
    } catch (e) {
      setDone(null);
      setErr((e as ApiFailure).message);
    }
  };

  return (
    <>
      <div>
        <Link href="/boards" className="faint" style={{ fontSize: "0.85rem" }}>
          ← Your boards
        </Link>
      </div>
      <PageHead
        title={board.name}
        sub={
          <>
            <span className="chip">{board.isTemplate ? "Template" : SOURCE_LABEL[board.origin.system] ?? board.origin.system}</span> {board.origin.system === "trainyard" ? "Created" : "Imported"} {board.origin.importedAt.slice(0, 10)}
            {board.origin.url ? (
              <>
                {" "}
                ·{" "}
                <a href={board.origin.url} target="_blank" rel="noreferrer">
                  open in {SOURCE_LABEL[board.origin.system]}
                </a>
              </>
            ) : null}
            {board.templateId ? <> · from template {board.templateId}</> : null}
          </>
        }
        actions={
          board.isTemplate ? (
            <button
              className="btn primary"
              onClick={() => {
                const n = `${board.name.replace(/ template$/i, "")} ${new Date().toISOString().slice(0, 10)}`;
                void run(`Created "${n}" from this template.`, () => api("POST", `/v1/boards/${encodeURIComponent(board.id)}/instantiate`, { name: n }));
              }}
            >
              New board from template
            </button>
          ) : isClass ? (
            <>
              <button className="btn primary" onClick={() => setShowStudents((v) => !v)} aria-expanded={showStudents}>
                {board.fields?.event ? "Participants" : "Students"}
              </button>
              <button
                className="btn"
                onClick={() => {
                  const n = window.prompt("Name this class", board.name)?.trim();
                  if (n && n !== board.name) void run(`Renamed to "${n}".`, () => api("PATCH", `/v1/boards/${encodeURIComponent(board.id)}`, { name: n })).then(() => view.reload());
                }}
              >
                Rename
              </button>
              <label className="row" style={{ gap: 6, alignItems: "center" }} data-no-i18n>
                <span className="faint" style={{ fontSize: 13 }}>Language</span>
                <select
                  aria-label="Class language"
                  value={lang ?? "en"}
                  onChange={(e) => void run("", () => api("PATCH", `/v1/boards/${encodeURIComponent(board.id)}`, { lang: e.target.value })).then(() => window.location.reload())}
                >
                  {CLASS_LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </label>
              <ImportActivities board={board} onDone={(m) => (setErr(null), setDone(m), void view.reload())} onError={setErr} />
              <button className="btn" onClick={() => run("Saved as your own class template: start new classes from it under Classes.", () => api("POST", `/v1/boards/${encodeURIComponent(board.id)}/template`, { name: `${board.name} (my template)`, keepCards: true }))}>
                Save as my class template
              </button>
              <select
                className="select"
                aria-label="Wipe the class"
                value=""
                onChange={(e) => {
                  const to = e.target.value as "template" | "empty";
                  if (!to) return;
                  if (window.confirm(to === "template" ? "Wipe everything learners added and start the class fresh?" : "Clear the whole board, content and all?")) void run(to === "template" ? "Wiped: the class is back as it starts." : "The board is empty.", () => api("POST", `/v1/boards/${encodeURIComponent(board.id)}/reset`, { to })).then(() => view.reload());
                }}
              >
                <option value="">Wipe…</option>
                <option value="template">Start fresh: remove learners&apos; work</option>
                <option value="empty">Clear the whole board</option>
              </select>
              <select
                className="select"
                aria-label="Download the class record"
                value=""
                onChange={(e) => {
                  const f = e.target.value as "json" | "html" | "";
                  if (!f) return;
                  const stem = board.name.replace(/[^\w.-]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "class";
                  void download(`/v1/boards/${encodeURIComponent(board.id)}/export?format=${f}`, `${stem}.${f}`).then(() => (setErr(null), setDone(f === "html" ? "The printable report is downloading." : "The class record is downloading.")), (x: ApiFailure) => setErr(x.message));
                }}
              >
                <option value="">Download record…</option>
                <option value="html">Printable report (HTML)</option>
                <option value="json">Full record (JSON, for keeping or importing)</option>
              </select>
              <button
                className="btn"
                onClick={() => {
                  const archived = typeof board.fields?.archived === "string";
                  if (archived || window.confirm("Archive this class? Students' links close and the class leaves your list; you keep it, can download it, and can reopen it. Archived classes are deleted after the retention period, with the record emailed to you first.")) void run(archived ? "The class is open again." : "The class is archived.", () => api("POST", `/v1/boards/${encodeURIComponent(board.id)}/archive`, { archived: !archived })).then(() => view.reload());
                }}
              >
                {typeof board.fields?.archived === "string" ? "Reopen class" : "Archive class"}
              </button>
              <button
                className="btn ghost"
                onClick={() => {
                  if (window.confirm(`Delete "${board.name}"? Students' links stop working and the planning room goes with it. A copy of the class record is emailed to you first; use "Download record" if you want it on this computer too.`)) void api("DELETE", `/v1/boards/${encodeURIComponent(board.id)}`).then(() => router.push("/classroom"), (e: ApiFailure) => setErr(e.message));
                }}
              >
                Delete
              </button>
            </>
          ) : (
            <>
              <AddTemplate onAdd={(templateId, name) => void run(`Added "${name}" to this board, to the right of what was there.`, () => api("POST", `/v1/boards/${encodeURIComponent(board.id)}/insert-template`, { templateId })).then(() => view.reload())} />
              <button className="btn" onClick={() => run("Saved as a template. Find it under Templates.", () => api("POST", `/v1/boards/${encodeURIComponent(board.id)}/template`, {}))}>
                Save as template
              </button>
            </>
          )
        }
      />
      {err ? <ErrorList title="That did not work" items={[{ message: err }]} /> : null}
      {done ? <div className="notice" role="status">{done}</div> : null}
      {isClass && showStudents && !board.isTemplate ? <ClassStudents boardId={board.id} /> : null}
      {!board.isTemplate && !isClass ? (
        <AssistButton
          label="Review this board"
          path={`/v1/assist/boards/${encodeURIComponent(board.id)}`}
          small
          render={(r) => (
            <>
              <p style={{ margin: 0 }}>{r.summary}</p>
              {r.themes.length ? (
                <div className="row" style={{ gap: 6 }}>
                  {r.themes.map((t) => (
                    <span key={t.name} className="chip" title={`${t.cardIds.length} cards`}>
                      {t.name} · {t.cardIds.length}
                    </span>
                  ))}
                </div>
              ) : null}
              {r.risks.length ? (
                <div className="stack" style={{ gap: 4 }}>
                  <span className="eyebrow">Risks the cards suggest</span>
                  {r.risks.map((k) => (
                    <div key={k.title}>
                      <strong>{k.title}</strong> <span className="muted">{k.why}</span>
                    </div>
                  ))}
                </div>
              ) : null}
              {r.dependencies.length ? (
                <div className="stack" style={{ gap: 4 }}>
                  <span className="eyebrow">Connections not drawn yet</span>
                  {r.dependencies.map((d) => (
                    <div key={`${d.fromCardId}-${d.toCardId}`}>
                      <span className="mono faint">{d.fromCardId} → {d.toCardId}</span> <span className="muted">{d.why}</span>
                    </div>
                  ))}
                </div>
              ) : null}
              {r.questions.length ? (
                <div className="stack" style={{ gap: 4 }}>
                  <span className="eyebrow">Ask the room</span>
                  <ol style={{ margin: 0, paddingLeft: 18 }}>
                    {r.questions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ol>
                </div>
              ) : null}
            </>
          )}
        />
      ) : null}

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "board"} onClick={() => setTab("board")}>
          {board.origin.system === "trainyard" ? "Board" : "Board as imported"}
        </button>
        <button role="tab" aria-selected={tab === "map"} onClick={() => setTab("map")} disabled={board.isTemplate}>
          Map onto the plan
        </button>
      </div>

      {tab === "board" ? (
        <>
          {isRoom ? (
            board.isTemplate ? (
              <div className="panel panel-body faint">Create a board from this template: it opens as the planning room, with its own teams, PI calendar and backlog.</div>
            ) : (
              <PlanningRoomPage docKey={`planning-room:${board.id}`} mode="template" />
            )
          ) : tcanvas ? (
            <TransformationCanvasBoard board={board} readOnly={board.isTemplate || demo} onChanged={() => void view.reload()} onError={setErr} />
          ) : board.fields?.alignBrief && board.frames[0] ? (
            <AlignBriefCanvasBoard board={board} readOnly={board.isTemplate || demo} onChanged={() => void view.reload()} onError={setErr} />
          ) : board.fields?.valueMax && board.frames[0] ? (
            <ValueMaxCanvasBoard board={board} readOnly={board.isTemplate || demo} onChanged={() => void view.reload()} onError={setErr} />
          ) : board.fields?.kpiBoard && board.frames[0] ? (
            <KpiCanvasBoard board={board} readOnly={board.isTemplate || demo} onChanged={() => void view.reload()} onError={setErr} />
          ) : board.fields?.hexCanvas && board.frames[0] ? (
            <HexagonCanvasBoard board={board} readOnly={board.isTemplate || demo} onChanged={() => void view.reload()} onError={setErr} />
          ) : readiness ? (
            <ReadinessBoard board={board} readOnly={board.isTemplate || demo} onChanged={() => void view.reload()} onError={setErr} />
          ) : teamBoard ? (
            <TeamBoard board={board} readOnly={board.isTemplate || demo} onChanged={() => void view.reload()} onError={setErr} />
          ) : kanban ? (
            <KanbanBoard board={board} level={kanban} readOnly={board.isTemplate || demo} onChanged={() => void view.reload()} onError={setErr} />
          ) : isClass ? (
            <ClassBoard board={board} refs={view.data.refs} cardTypes={view.data.cardTypes} readOnly={board.isTemplate || demo} onChanged={() => void view.reload()} onError={setErr} />
          ) : shape === "canvas" || shape === "mixed" || (shape === "empty" && !board.isTemplate) ? <CanvasEditor board={board} refs={view.data.refs} cardTypes={view.data.cardTypes} readOnly={board.isTemplate || demo} onChanged={() => void view.reload()} onError={setErr} /> : null}
          {!kanban && (shape === "table" || shape === "mixed") ? <Table board={board} /> : null}
          {shape === "empty" && board.isTemplate && !isRoom ? <div className="panel panel-body faint">This board is empty.</div> : null}
        </>
      ) : (
        <Mapper board={board} shape={shape} levels={model.data?.model.workLevels ?? []} onApplied={(r) => setDone(`Added ${r.items.length} items, ${r.risks.length} risks, ${r.dependencies.length} dependencies${r.newTeams.length ? ` and ${r.newTeams.length} teams` : ""} to the plan.`)} onError={(e) => setErr(e)} />
      )}
    </>
  );
}

/** Pick any template and add it to this board: a blank whiteboard becomes whatever the session needs. */
function AddTemplate({ onAdd }: { onAdd: (templateId: string, name: string) => void }) {
  const list = useApi<{ builtin: { id: string; name: string; info?: TemplateInfo }[]; saved: { id: string; name: string }[] }>("/v1/templates/boards");
  const [pick, setPick] = useState("");
  if (!list.data) return null;
  const byMethod = TEMPLATE_METHODS.map((m) => ({ m, items: list.data!.builtin.filter((t) => t.info?.method === m.id && !t.info.tags.includes("class" as never)) })).filter((g) => g.items.length);
  const classes = list.data.builtin.filter((t) => t.info?.tags.includes("class" as never));
  const all = [...list.data.builtin, ...list.data.saved];
  return (
    <span className="row" style={{ gap: 6 }}>
      <select className="select" aria-label="Template to add" value={pick} onChange={(e) => setPick(e.target.value)} style={{ maxWidth: 260 }}>
        <option value="">Add a template to this board…</option>
        {byMethod.map((g) => (
          <optgroup key={g.m.id} label={g.m.label}>
            {g.items.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </optgroup>
        ))}
        {classes.length ? (
          <optgroup label="Classes">
            {classes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </optgroup>
        ) : null}
        {list.data.saved.length ? (
          <optgroup label="Your templates">
            {list.data.saved.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </optgroup>
        ) : null}
      </select>
      <button className="btn" disabled={!pick} onClick={() => (onAdd(pick, all.find((t) => t.id === pick)?.name ?? "template"), setPick(""))}>
        Add
      </button>
    </span>
  );
}

function Table({ board }: { board: Board }) {
  const cols = board.columns.filter((c) => !c.id.endsWith(":raw"));
  const groups = board.groups.length ? board.groups : [{ id: "", title: "" }];
  return (
    <section className="panel scroll-x" tabIndex={0}>
      <table className="table" style={{ minWidth: Math.max(600, cols.length * 160) }}>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c.id}>
                {c.title}
                {c.type ? <span className="faint" style={{ textTransform: "none", letterSpacing: 0 }}> · {c.type}</span> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {groups.map((g) => {
            const rows = board.rows.filter((r) => (g.id ? r.groupId === g.id : !r.groupId || !board.groups.some((x) => x.id === r.groupId)));
            if (!rows.length) return null;
            return [
              g.title ? (
                <tr key={`g-${g.id}`}>
                  <td colSpan={cols.length} style={{ background: "var(--sunken)", fontWeight: 700 }}>
                    <span className="dot" style={{ background: g.color ?? "var(--chart)", marginRight: 8 }} />
                    {g.title} <span className="faint">({rows.length})</span>
                  </td>
                </tr>
              ) : null,
              ...rows.map((r) => (
                <tr key={r.id}>
                  {cols.map((c) => (
                    <td key={c.id} style={{ maxWidth: 320, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={String(r.cells[c.id] ?? "")}>
                      {formatCell(r.cells[c.id])}
                    </td>
                  ))}
                </tr>
              )),
            ];
          })}
        </tbody>
      </table>
    </section>
  );
}

function formatCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

function Mapper({ board, shape, levels, onApplied, onError }: { board: Board; shape: string; levels: { key: string; label: string; planned?: boolean }[]; onApplied: (r: MappingResult) => void; onError: (m: string) => void }) {
  const tableLike = shape === "table" || (shape === "mixed" && board.rows.length >= board.nodes.length);
  const [m, setM] = useState<BoardMapping>({
    from: tableLike ? "rows" : "nodes",
    level: levels.find((l) => l.planned)?.key ?? levels[0]!.key,
    ...(tableLike ? { titleColumn: board.columns[0]?.id, team: board.groups.length ? { by: "group" as const } : undefined } : { team: board.frames.length ? { by: "frame" as const } : undefined, edgesAsDependencies: board.edges.length > 0 }),
    createMissingTeams: false,
  });
  const [preview, setPreview] = useState<(MappingResult & { replaced: number }) | null>(null);
  const [busy, setBusy] = useState(false);
  const cols = board.columns.filter((c) => !c.id.endsWith(":raw"));
  const colors = [...new Set(board.nodes.map((n) => n.color).filter(Boolean))] as string[];
  const set = (patch: Partial<BoardMapping>) => {
    setM({ ...m, ...patch });
    setPreview(null);
  };
  const call = async (dry: boolean) => {
    setBusy(true);
    try {
      const r = await api<MappingResult & { replaced: number }>("POST", `/v1/boards/${encodeURIComponent(board.id)}/map?dry_run=${dry}`, m);
      if (dry) setPreview(r);
      else onApplied(r);
    } catch (e) {
      onError((e as ApiFailure).message);
    } finally {
      setBusy(false);
    }
  };
  const colSelect = (id: string, label: string, value: string | undefined, onChange: (v: string | undefined) => void) => (
    <label className="field">
      {label}
      <select id={id} className="select" value={value ?? ""} onChange={(e) => onChange(e.target.value || undefined)}>
        <option value="">—</option>
        {cols.map((c) => (
          <option key={c.id} value={c.id}>
            {c.title}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="stack">
      <section className="panel panel-body stack">
        <p className="muted">Nothing changes until you press Apply. Preview first: it shows exactly which items, risks and dependencies would be created, and what would be skipped.</p>
        <div className="row" style={{ alignItems: "flex-end" }}>
          <label className="field">
            Read
            <select id="map-from" className="select" value={m.from} onChange={(e) => set({ from: e.target.value as "nodes" | "rows" })}>
              <option value="nodes">cards on the canvas ({board.nodes.length})</option>
              <option value="rows">rows of the table ({board.rows.length})</option>
            </select>
          </label>
          <label className="field">
            Create as
            <select id="map-level" className="select" value={m.level} onChange={(e) => set({ level: e.target.value })}>
              {levels.map((l) => (
                <option key={l.key} value={l.key}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Team from
            <select
              id="map-team"
              className="select"
              value={m.team ? (m.team.by === "column" ? `column:${m.team.column}` : m.team.by) : ""}
              onChange={(e) => {
                const v = e.target.value;
                set({ team: !v ? undefined : v.startsWith("column:") ? { by: "column", column: v.slice(7) } : { by: v as "frame" | "group" } });
              }}
            >
              <option value="">nowhere</option>
              {m.from === "nodes" ? <option value="frame">the frame the card is in</option> : <option value="group">the group the row is in</option>}
              {m.from === "rows" ? cols.map((c) => <option key={c.id} value={`column:${c.id}`}>column “{c.title}”</option>) : null}
            </select>
          </label>
          <label className="field">
            Iteration from
            <select
              id="map-iter"
              className="select"
              value={m.iteration ? (m.iteration.by === "column" ? `column:${m.iteration.column}` : m.iteration.by) : ""}
              onChange={(e) => {
                const v = e.target.value;
                set({ iteration: !v ? undefined : v.startsWith("column:") ? { by: "column", column: v.slice(7) } : { by: v as "frame" | "group" } });
              }}
            >
              <option value="">nowhere</option>
              {m.from === "nodes" ? <option value="frame">the frame the card is in</option> : <option value="group">the group the row is in</option>}
              {m.from === "rows" ? cols.map((c) => <option key={c.id} value={`column:${c.id}`}>column “{c.title}”</option>) : null}
            </select>
          </label>
          <label className="row" style={{ gap: 6, marginBottom: 8 }}>
            <input id="map-create-teams" type="checkbox" checked={!!m.createMissingTeams} onChange={(e) => set({ createMissingTeams: e.target.checked })} /> create missing teams
          </label>
        </div>
        {m.from === "rows" ? (
          <div className="row" style={{ alignItems: "flex-end" }}>
            {colSelect("map-title", "Title column", m.titleColumn, (v) => set({ titleColumn: v }))}
            {colSelect("map-est", "Estimate column", m.estimateColumn, (v) => set({ estimateColumn: v }))}
            {colSelect("map-bv", "Business value column", m.businessValueColumn, (v) => set({ businessValueColumn: v }))}
            {colSelect("map-status", "Status column", m.statusColumn, (v) => set({ statusColumn: v }))}
          </div>
        ) : (
          <div className="stack" style={{ gap: 6 }}>
            <span className="eyebrow">Card colours</span>
            <div className="row">
              {colors.map((c) => {
                const rule = m.colorRules?.find((r) => r.color === c);
                return (
                  <label key={c} className="row" style={{ gap: 6, border: "1px solid var(--line)", borderRadius: 6, padding: "4px 8px" }}>
                    <span className="dot" style={{ background: cssColor(c), width: 14, height: 14, border: "1px solid rgba(0,0,0,0.15)" }} />
                    <span className="mono" style={{ fontSize: "0.75rem" }}>{c}</span>
                    <select
                      id={`map-color-${c}`}
                      className="select"
                      value={rule?.as ?? "feature"}
                      onChange={(e) => set({ colorRules: [...(m.colorRules ?? []).filter((r) => r.color !== c), ...(e.target.value === "feature" ? [] : [{ color: c, as: e.target.value as "risk" | "enabler" | "defect" | "debt" }])] })}
                    >
                      <option value="feature">feature</option>
                      <option value="enabler">enabler</option>
                      <option value="defect">defect</option>
                      <option value="debt">debt</option>
                      <option value="risk">risk</option>
                    </select>
                  </label>
                );
              })}
              {colors.length === 0 ? <span className="faint">No colours on this board.</span> : null}
            </div>
            <label className="row" style={{ gap: 6 }}>
              <input id="map-edges" type="checkbox" checked={!!m.edgesAsDependencies} onChange={(e) => set({ edgesAsDependencies: e.target.checked })} /> connectors become dependencies (arrow from provider to consumer)
            </label>
          </div>
        )}
        <div className="row">
          <button className="btn" onClick={() => call(true)} disabled={busy}>
            Preview
          </button>
          <button className="btn primary" onClick={() => call(false)} disabled={busy || !preview}>
            Apply to the plan
          </button>
        </div>
      </section>

      {preview ? (
        <section className="panel">
          <div className="panel-head">
            <h2>Preview</h2>
            <span className="faint">
              {preview.items.length} items · {preview.risks.length} risks · {preview.dependencies.length} dependencies · {preview.newTeams.length} new teams · {preview.skipped.length} skipped
              {preview.replaced ? ` · ${preview.replaced} would replace earlier imports of the same card` : ""}
            </span>
          </div>
          <div className="panel-body stack">
            {preview.warnings.length ? (
              <div className="notice warn">
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {preview.warnings.map((w, n) => (
                    <li key={n}>{w}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Team</th>
                  <th>Iteration</th>
                  <th>Estimate</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {preview.items.slice(0, 200).map((i) => (
                  <tr key={i.id}>
                    <td>{i.title}</td>
                    <td className="muted">{i.flowType}</td>
                    <td className="mono faint">{i.teamId ?? "–"}</td>
                    <td className="mono faint">{i.iterationId ?? "–"}</td>
                    <td className="mono">{i.estimate ?? "–"}</td>
                    <td className="muted">{i.status.replace("_", " ")}</td>
                  </tr>
                ))}
                {preview.risks.map((r) => (
                  <tr key={r.id}>
                    <td>{r.title}</td>
                    <td className="muted">risk</td>
                    <td colSpan={4} />
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.skipped.length ? (
              <p className="faint" style={{ fontSize: "0.8rem" }}>
                Skipped: {preview.skipped.map((x) => `${x.id} (${x.reason})`).join(", ")}
              </p>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}
