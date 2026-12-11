"use client";

// The transformation canvas as a board of its own (template "transformation-canvas"): the same
// canvas the Advanced SPC class fills part by part, here whole, for a team's own transformation.

import { ASPC_INDICATORS, KPI_GROUPS, KPI_REFS, TRANSFORMATION_CANVAS_EXAMPLE, TRANSFORMATION_CANVAS_QUESTIONS, type Board } from "@trainyard/core";
import { useFrameState } from "@/components/exercise-boards";
import { AsCanvasBoard, AsHexBoard } from "@/components/popm-boards";
import { ValueMaxBoard } from "@/components/value-max";
import { AlignBriefBoard } from "@/components/bright";
import { KpiBoard } from "@/components/kpi-board";

const CONFIG = { focus: "all", reference: ASPC_INDICATORS, questions: TRANSFORMATION_CANVAS_QUESTIONS, example: TRANSFORMATION_CANVAS_EXAMPLE, prompt: "Align your transformation objective with the business objective it serves: fill in the context, both objectives and their key results, then connect each leading indicator to the business results it leads to." };

export function TransformationCanvasBoard({ board, readOnly, onChanged, onError }: { board: Board; readOnly: boolean; onChanged: () => void; onError: (m: string) => void }) {
  const frame = board.frames[0]!;
  const [st, op] = useFrameState(board, frame, onChanged, onError);
  return <AsCanvasBoard board={board} frame={frame} config={CONFIG} st={st} op={op} readOnly={readOnly} trainer={false} />;
}

const HEX_CONFIG = { prompt: "One idea, challenge or fact per hexagon. Put them on the honeycomb so that the ones that belong together touch, and write why for the connections that matter.", steps: ["Identify connections", "Arrange and rearrange", "Create your final hexagon diagram"], credit: "Potash, B. \"Hexagonal Thinking.\"" };

/** The hexagon canvas as a board of its own (template "hexagon-canvas"). */
export function HexagonCanvasBoard({ board, readOnly, onChanged, onError }: { board: Board; readOnly: boolean; onChanged: () => void; onError: (m: string) => void }) {
  const frame = board.frames[0]!;
  const [st, op] = useFrameState(board, frame, onChanged, onError);
  return <AsHexBoard board={board} frame={frame} config={HEX_CONFIG} st={st} op={op} readOnly={readOnly} trainer={false} />;
}

/** The Value Maximization Worksheet as a board of its own (template "value-maximization"). */
export function ValueMaxCanvasBoard({ board, readOnly, onChanged, onError }: { board: Board; readOnly: boolean; onChanged: () => void; onError: (m: string) => void }) {
  const frame = board.frames[0]!;
  const [st, op] = useFrameState(board, frame, onChanged, onError);
  return <ValueMaxBoard config={{}} st={st} op={op} readOnly={readOnly} />;
}

/** The blank Alignment Brief as a board of its own (template "alignment-brief"). */
export function AlignBriefCanvasBoard({ board, readOnly, onChanged, onError }: { board: Board; readOnly: boolean; onChanged: () => void; onError: (m: string) => void }) {
  const frame = board.frames[0]!;
  const [st, op] = useFrameState(board, frame, onChanged, onError);
  return <AlignBriefBoard st={st} op={op} readOnly={readOnly} />;
}

const KPI_CONFIG = { groups: KPI_GROUPS, refs: KPI_REFS, ctxLabel: "The value stream or solution you measure", ctxHint: "describe the value stream or solution" };

/** The KPI scorecard as a board of its own (template "kpi-scorecard"): the Implementing SAFe lesson 13 board, for any value stream. */
export function KpiCanvasBoard({ board, readOnly, onChanged, onError }: { board: Board; readOnly: boolean; onChanged: () => void; onError: (m: string) => void }) {
  const frame = board.frames[0]!;
  const [st, op] = useFrameState(board, frame, onChanged, onError);
  return <KpiBoard board={board} frame={frame} config={KPI_CONFIG} st={st} op={op} readOnly={readOnly} trainer={false} />;
}
