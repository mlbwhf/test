"use client";

import Link from "next/link";
import { useState } from "react";
import { parseSprint, type BoardOrigin } from "@trainyard/core";
import { ErrorList, Loading, PageHead } from "@/components/ui";
import { api, useApi, type ApiFailure } from "@/lib/api";

interface Connection {
  id: string;
  system: string;
  label: string;
  account?: string;
  createdAt: string;
  lastUsedAt?: string;
}
interface SourceInfo {
  label: string;
  fields: { key: "token" | "apiKey"; label: string; help: string }[];
  docs: string;
}
interface BoardSummary {
  id: string;
  name: string;
  origin: BoardOrigin;
  isTemplate: boolean;
  templateId?: string;
  shape: string;
  counts: { frames: number; nodes: number; edges: number; columns: number; rows: number };
}
interface RemoteBoard {
  id: string;
  name: string;
  url?: string;
  container?: string;
  updatedAt?: string;
  imported: boolean;
}

const SOURCE_LABEL: Record<string, string> = { miro: "Miro", lucid: "Lucid", mural: "Mural", monday: "monday.com", trello: "Trello", iobeya: "iObeya", csv: "CSV", json: "JSON", trainyard: "Trainyard" };

// One list of tools, ordered by reach: Miro reports 90–100 million users, Lucid about 100 million
// across its suite (after Miro, whose users are all on the whiteboard), Mural around 10 million,
// Trello and monday.com are work-management tools whose boards still come over, and iObeya is
// an enterprise obeya platform with a smaller, mostly SAFe user base. Spreadsheet and JSON
// uploads cover everything else.
type ToolId = "miro" | "lucid" | "mural" | "trello" | "monday" | "iobeya" | "piplanning" | "csv" | "json";
const TOOLS: { id: ToolId; label: string; how: string; connect?: string; upload?: "iobeya" | "miro" | "lucid" | "csv" | "json" }[] = [
  { id: "miro", label: "Miro", how: "connect, or upload its CSV", connect: "miro", upload: "miro" },
  { id: "lucid", label: "Lucid", how: "connect, or upload its shape CSV", connect: "lucid", upload: "lucid" },
  { id: "mural", label: "Mural", how: "connect", connect: "mural" },
  { id: "trello", label: "Trello", how: "connect", connect: "trello" },
  { id: "monday", label: "monday.com", how: "connect", connect: "monday" },
  { id: "iobeya", label: "iObeya", how: "upload a board export", upload: "iobeya" },
  { id: "piplanning", label: "PIPlanning.io", how: "through Jira, or send us an export" },
  { id: "csv", label: "Any spreadsheet", how: "Excel, Sheets, Airtable, Jira… as CSV", upload: "csv" },
  { id: "json", label: "Trainyard JSON", how: "from a script or another workspace", upload: "json" },
];

export default function ImportsPage() {
  const conns = useApi<{ connections: Connection[]; sources: Record<string, SourceInfo>; persistent: boolean }>("/v1/connections");
  const boards = useApi<{ boards: BoardSummary[] }>("/v1/boards");
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [tool, setTool] = useState<ToolId>("miro");
  const cur = TOOLS.find((t) => t.id === tool)!;
  if (!conns.data || !boards.data) return <Loading error={conns.error ?? boards.error} />;

  const after = (msg: string) => {
    setErr(null);
    setDone(msg);
    void boards.reload();
    void conns.reload();
  };
  const fail = (e: unknown) => {
    setDone(null);
    setErr((e as ApiFailure).message);
  };
  const templates = boards.data.boards.filter((b) => b.isTemplate);
  const imported = boards.data.boards.filter((b) => !b.isTemplate);

  return (
    <>
      <PageHead title="Bring your own boards" sub="Pull a board in from the tool it lives in, exactly as it is: Miro, Lucidchart, Lucidspark, Mural, Trello, monday.com, iObeya, or a spreadsheet export from anything else. Save any board as a template, add it to another board, and map its cards or rows onto the plan when you are ready." />
      {!conns.data.persistent ? <div className="notice warn">Connection tokens are encrypted with a key that lives only in this process. Set TRAINYARD_SECRET on the API server so connections survive a restart.</div> : null}
      {err ? <ErrorList title="That did not work" items={[{ message: err }]} /> : null}
      {done ? <div className="notice" role="status">{done}</div> : null}

      <section className="panel">
        <div className="panel-head">
          <h2>Where is your board?</h2>
          <span className="faint">ordered by how many people use each tool</span>
        </div>
        <div className="panel-body stack">
          <div className="imp-tools" role="tablist" aria-label="Tool">
            {TOOLS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tool === t.id} className="imp-tool" onClick={() => setTool(t.id)}>
                <b>{t.label}</b>
                <span>{t.how}</span>
              </button>
            ))}
          </div>
          {cur.connect && conns.data.sources[cur.connect] ? <ConnectForm key={cur.connect} sources={conns.data.sources} fixed={cur.connect} onConnected={(label) => after(`Connected ${label}. Pick a board under Connections below.`)} onError={fail} /> : null}
          {tool === "piplanning" ? <PiPlanningGuide /> : null}
          {cur.upload ? (
            <div className="stack">
              {cur.connect ? <span className="eyebrow">Or upload an export</span> : null}
              <UploadForms key={cur.upload} mode={cur.upload} onImported={(name) => after(`Imported "${name}".`)} onError={fail} />
            </div>
          ) : null}
        </div>
      </section>

      {conns.data.connections.length ? (
        <section className="panel">
          <div className="panel-head">
            <h2>Connections</h2>
            <span className="faint">{conns.data.connections.length}</span>
          </div>
          <div className="panel-body stack">
            {conns.data.connections.map((c) => (
              <ConnectionRow key={c.id} connection={c} onImported={(name) => after(`Imported "${name}".`)} onError={fail} onRemoved={() => after("Connection removed.")} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="panel">
        <div className="panel-head">
          <h2>Imported boards</h2>
          <span className="faint">{imported.length}</span>
        </div>
        <BoardTable boards={imported} empty="Nothing imported yet." />
      </section>
      <section className="panel">
        <div className="panel-head">
          <h2>Templates</h2>
          <span className="faint">{templates.length}</span>
        </div>
        <BoardTable boards={templates} empty="Open an imported board and choose “Save as template”." />
      </section>
    </>
  );
}

function BoardTable({ boards, empty }: { boards: BoardSummary[]; empty: string }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Board</th>
          <th>From</th>
          <th>Shape</th>
          <th>Contents</th>
          <th>Imported</th>
        </tr>
      </thead>
      <tbody>
        {boards.map((b) => (
          <tr key={b.id}>
            <td>
              <Link href={`/boards/${encodeURIComponent(b.id)}`}>
                <strong>{b.name}</strong>
              </Link>
            </td>
            <td>
              <span className="chip">{SOURCE_LABEL[b.origin.system] ?? b.origin.system}</span>{" "}
              {b.origin.url ? (
                <a href={b.origin.url} target="_blank" rel="noreferrer" className="faint" style={{ fontSize: "0.8rem" }}>
                  open source
                </a>
              ) : null}
            </td>
            <td className="muted">{b.shape}</td>
            <td className="mono faint" style={{ fontSize: "0.8rem" }}>
              {b.shape === "table" ? `${b.counts.rows} rows · ${b.counts.columns} columns` : `${b.counts.frames} frames · ${b.counts.nodes} cards · ${b.counts.edges} connectors`}
            </td>
            <td className="mono faint" style={{ fontSize: "0.8rem" }}>{b.origin.importedAt.slice(0, 10)}</td>
          </tr>
        ))}
        {boards.length === 0 ? (
          <tr>
            <td colSpan={5} className="faint">
              {empty}
            </td>
          </tr>
        ) : null}
      </tbody>
    </table>
  );
}

function ConnectionRow({ connection: c, onImported, onError, onRemoved }: { connection: Connection; onImported: (name: string) => void; onError: (e: unknown) => void; onRemoved: () => void }) {
  const [remote, setRemote] = useState<RemoteBoard[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const browse = async () => {
    setBusy("list");
    try {
      setRemote((await api<{ boards: RemoteBoard[] }>("GET", `/v1/connections/${c.id}/boards`)).boards);
    } catch (e) {
      onError(e);
    } finally {
      setBusy(null);
    }
  };
  const pull = async (b: RemoteBoard) => {
    setBusy(b.id);
    try {
      await api("POST", "/v1/imports", { connectionId: c.id, boardId: b.id });
      onImported(b.name);
      setRemote((r) => r?.map((x) => (x.id === b.id ? { ...x, imported: true } : x)) ?? null);
    } catch (e) {
      onError(e);
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="stack" style={{ gap: 6, borderBottom: "1px solid var(--line)", paddingBottom: 10 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span>
          <span className="chip">{SOURCE_LABEL[c.system]}</span> <strong>{c.label}</strong>
          {c.account ? <span className="faint"> · {c.account}</span> : null}
        </span>
        <span className="row">
          <button className="btn small" onClick={browse} disabled={busy === "list"}>
            {busy === "list" ? "Loading…" : remote ? "Refresh" : "Browse boards"}
          </button>
          <button className="btn small ghost" onClick={async () => (await api("DELETE", `/v1/connections/${c.id}`), onRemoved())}>
            Remove
          </button>
        </span>
      </div>
      {remote ? (
        <table className="table">
          <tbody>
            {remote.map((b) => (
              <tr key={b.id}>
                <td>
                  {b.name}
                  {b.container ? <span className="faint"> · {b.container}</span> : null}
                </td>
                <td className="mono faint" style={{ fontSize: "0.78rem" }}>{b.updatedAt?.slice(0, 10)}</td>
                <td style={{ textAlign: "right" }}>
                  <button className="btn small" onClick={() => pull(b)} disabled={busy === b.id}>
                    {busy === b.id ? "Importing…" : b.imported ? "Import again" : "Import"}
                  </button>
                </td>
              </tr>
            ))}
            {remote.length === 0 ? (
              <tr>
                <td className="faint">No boards visible to this token.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}

function ConnectForm({ sources, fixed, onConnected, onError }: { sources: Record<string, SourceInfo>; fixed?: string; onConnected: (label: string) => void; onError: (e: unknown) => void }) {
  const keys = Object.keys(sources);
  const [picked, setSystem] = useState(keys[0] ?? "miro");
  const system = fixed ?? picked;
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const src = sources[system]!;
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          await api("POST", "/v1/connections", { system, token: values.token ?? "", ...(values.apiKey ? { apiKey: values.apiKey } : {}) });
          setValues({});
          onConnected(src.label);
        } catch (x) {
          onError(x);
        } finally {
          setBusy(false);
        }
      }}
    >
      <span className="eyebrow">Connect {fixed ? src.label : "a tool"}</span>
      <div className="row" style={{ alignItems: "flex-end" }}>
        {fixed ? null : (
          <label className="field">
            Tool
            <select id="conn-system" className="select" value={system} onChange={(e) => (setSystem(e.target.value), setValues({}))}>
              {keys.map((k) => (
                <option key={k} value={k}>
                  {sources[k]!.label}
                </option>
              ))}
            </select>
          </label>
        )}
        {src.fields.map((f) => (
          <label key={f.key} className="field" style={{ flex: "1 1 200px" }}>
            {f.label}
            <input id={`conn-${f.key}`} className="input" type="password" autoComplete="off" required value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
          </label>
        ))}
        <button className="btn primary" type="submit" disabled={busy}>
          {busy ? "Checking…" : "Connect"}
        </button>
      </div>
      <p className="faint" style={{ fontSize: "0.8rem" }}>
        {src.fields.map((f) => f.help).join(" ")}{" "}
        <a href={src.docs} target="_blank" rel="noreferrer">
          Docs
        </a>
        . Tokens are stored encrypted and used only to read your boards.
      </p>
    </form>
  );
}

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

function IobeyaUpload({ onError }: { onError: (e: unknown) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [library, setLibrary] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!file) return;
        setBusy(true);
        try {
          const contentBase64 = toBase64(await file.arrayBuffer());
          const r = await api<{ board: { id: string } }>("POST", "/v1/imports/iobeya", { fileName: file.name, contentBase64, ...(library ? { includeLibrary: true } : {}), ...(name.trim() ? { name: name.trim() } : {}) });
          window.location.assign(`/boards/${encodeURIComponent(r.board.id)}`);
        } catch (x) {
          onError(x);
          setBusy(false);
        }
      }}
    >
      <div className="row" style={{ alignItems: "flex-end" }}>
        <label className="field" style={{ flex: "1 1 200px" }}>
          iObeya export (.zip or the .csv inside it)
          <input id="iobeya-file" className="input" type="file" accept=".zip,.csv,application/zip,text/csv" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
        </label>
        <label className="field" style={{ flex: "1 1 160px" }}>
          Board name (optional)
          <input id="iobeya-name" className="input" placeholder="Taken from the file" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
      </div>
      <label className="row" style={{ gap: 8, fontSize: "0.88rem" }}>
        <input id="iobeya-library" type="checkbox" checked={library} onChange={(e) => setLibrary(e.target.checked)} />
        Also bring the card library (cards defined in the room but not placed on this board)
      </label>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="faint" style={{ fontSize: "0.8rem" }}>
          In iObeya, open the board menu and choose Export. Program boards, team boards, Kanban, roadmaps and free boards come in with their teams, iterations, stages, cards, notes, charts, images and dependencies.
        </span>
        <button className="btn primary" type="submit" disabled={!file || busy}>
          {busy ? "Importing…" : "Import board"}
        </button>
      </div>
    </form>
  );
}

function UploadForms({ mode, onImported, onError }: { mode: "iobeya" | "miro" | "lucid" | "csv" | "json"; onImported: (name: string) => void; onError: (e: unknown) => void }) {
  const [name, setName] = useState("");
  const [groupBy, setGroupBy] = useState("");
  const [text, setText] = useState("");
  const read = (file: File) => {
    const r = new FileReader();
    r.onload = () => {
      setText(String(r.result ?? ""));
      if (!name) setName(file.name.replace(/\.[^.]+$/, ""));
    };
    r.readAsText(file);
  };
  if (mode === "iobeya") return <IobeyaUpload onError={onError} />;
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          if (mode === "csv") await api("POST", "/v1/imports/csv", { name, csv: text, ...(groupBy ? { groupBy } : {}) });
          else if (mode === "miro") await api("POST", "/v1/imports/miro-csv", { name, csv: text });
          else if (mode === "lucid") await api("POST", "/v1/imports/lucid-csv", { name, csv: text });
          else await api("POST", "/v1/imports/json", { board: JSON.parse(text) });
          onImported(name || "board");
          setText("");
        } catch (x) {
          onError(x instanceof SyntaxError ? new Error(`Not valid JSON: ${x.message}`) : x);
        }
      }}
    >
      <div className="row" style={{ alignItems: "flex-end" }}>
        <label className="field" style={{ flex: "1 1 160px" }}>
          File
          <input id="upload-file" className="input" type="file" accept={mode === "json" ? ".json,application/json" : ".csv,.tsv,text/csv,text/plain"} onChange={(e) => e.target.files?.[0] && read(e.target.files[0])} />
        </label>
        {mode === "csv" || mode === "miro" || mode === "lucid" ? (
          <>
            <label className="field">
              Board name
              <input id="upload-name" className="input" required value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            {mode === "csv" ? (
              <label className="field">
                Group rows by column (optional)
                <input id="upload-group" className="input" placeholder="e.g. Team" value={groupBy} onChange={(e) => setGroupBy(e.target.value)} />
              </label>
            ) : null}
          </>
        ) : null}
      </div>
      <label className="field">
        {mode === "json" ? "Or paste JSON" : "Or paste CSV"}
        <textarea id="upload-text" className="textarea mono" style={{ minHeight: 110, fontSize: "0.8rem" }} value={text} onChange={(e) => setText(e.target.value)} placeholder={mode === "csv" ? "Feature,Team,Points\nGuest checkout,Checkout,13" : mode === "miro" ? "Paste the CSV Miro exports (board menu → Export → CSV)" : mode === "lucid" ? "Paste the CSV Lucid exports (File → Export → CSV of Shape Data)" : '{ "name": "My board", "columns": ["Title", "Team"], "rows": [{ "Title": "Guest checkout", "Team": "Checkout" }] }'} required />
      </label>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="faint" style={{ fontSize: "0.8rem" }}>
          {mode === "miro" ? "Needs a free account. Miro: board menu → Export → CSV. Widget texts come in reading order without positions, so blocks become frames of cards; a class board arrives as its lessons and exercises, ready to tidy. (.rtb backups are encrypted by Miro and cannot be read.)" : mode === "lucid" ? "Lucidchart or Lucidspark: File → Export → CSV of Shape Data. Each page becomes a frame with its containers inside, shapes and sticky notes become cards with their text, and lines become connectors. The export has no positions, so cards are laid out in a grid." : mode === "csv" ? "Any export with a header row: Excel, Google Sheets, Airtable, Notion, Smartsheet, Jira, Asana." : "Frames, cards, connectors, columns and rows; see the README for the format. Any script or tool that can write this file can bring a board in."}
        </span>
        <button className="btn primary" type="submit" disabled={!text}>
          Import
        </button>
      </div>
    </form>
  );
}

/** PIPlanning.io keeps its boards in step with Jira, so the plan comes across from Jira: sprints become
 *  iterations, the team field the teams, parent links the feature a story belongs to. Its own export
 *  format is not read yet: we ask for a sample instead of guessing at it. */
function PiPlanningGuide() {
  const [name, setName] = useState("Q4.26.S1");
  const r = parseSprint(name);
  return (
    <div className="stack">
      <p>PIPlanning.io keeps its boards in step with Jira, so the plan comes across from Jira. In a planning room choose <b>Your own backlog</b>, then <b>Pull from Jira</b>.</p>
      <table className="table">
        <thead><tr><th>In PIPlanning.io and Jira</th><th>In Trainyard</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>Features and their child stories (parent link)</td><td>Features on the ART planning board, stories under them</td><td>Pulled today</td></tr>
          <tr><td>Story points</td><td>Points against each iteration&apos;s capacity</td><td>Pulled today</td></tr>
          <tr><td>Sprint <code>Q4.26.S1</code> … <code>Q4.26.S4</code>, <code>Q4.26.IP</code></td><td>Iterations 1–4 and the IP iteration of PI Q4.26</td><td>Name reading ready (try it below); placing stories on wagons comes with your sample</td></tr>
          <tr><td>Team field</td><td>The team&apos;s train in the planning room</td><td>Next, once we see your field name</td></tr>
          <tr><td>Dependency and risk issues linked to a feature</td><td>Strings on the ART planning board, risks to ROAM</td><td>Next, once we see your link types</td></tr>
        </tbody>
      </table>
      <label className="field">
        <span>Try one of your sprint names</span>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Q4.26.S2" />
      </label>
      <div className="notice" role="status">
        {r ? <>PI <b>{r.pi}</b> · {r.ip ? <b>Innovation and Planning iteration</b> : <>iteration <b>{r.iter}</b></>}</> : "That name does not say which PI and iteration it is. Tell us how your sprints are named and we will map them."}
      </div>
      <p className="faint">Exporting straight from PIPlanning.io (boards, sticky notes, objectives, confidence votes)? Send us a sample export with made-up data and we will read that format too. We do not guess at a format we have not seen.</p>
    </div>
  );
}
