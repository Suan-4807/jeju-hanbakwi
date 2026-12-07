// 관리자 AI 도우미(/admin 의 "AI 도우미" 탭)의 모양과 순수 함수. 서버가 AI 제안을 검사해서 준 결과를 화면용으로 다듬습니다.
import type { AdminResource } from "./admin";

export type AiOp = "create" | "update" | "delete";

export type AiChange = { field: string; before: unknown; after: unknown };

/** 서버가 준 "할 일" 하나. ok=false 면 이유(error)가 있고 저장할 수 없습니다. */
export type AiProposal = {
  op: AiOp;
  resource: AdminResource;
  id: string;
  data: Record<string, unknown>;
  ok: boolean;
  error: string | null;
  label: string;
  changes: AiChange[];
};

export type AiPlan = { reply: string; proposals: AiProposal[] };
export type AiResult = { ok: boolean; error: string | null; op?: AiOp; resource?: AdminResource; id?: string };

export const OP_LABEL: Record<AiOp, string> = { create: "추가", update: "수정", delete: "삭제" };
export const RESOURCE_LABEL: Record<AdminResource, string> = { places: "촬영지", dishes: "음식", eateries: "맛집" };

/** 처음에 체크해 둘 것: 저장할 수 있는 것 중 "삭제"가 아닌 것. 삭제는 사람이 직접 체크해야 합니다. */
export function defaultSelected(proposals: AiProposal[]): boolean[] {
  return proposals.map((p) => p.ok && p.op !== "delete");
}

/** 체크한 것만 서버(apply)로 보낼 모양으로. 검사 결과 칸(ok · label …)은 빼고 서버가 다시 검사합니다. */
export function toActions(proposals: AiProposal[], selected: boolean[]) {
  return proposals
    .filter((p, i) => selected[i] && p.ok)
    .map((p) => ({ op: p.op, resource: p.resource, id: p.id, data: p.data }));
}

/** 값을 한 줄 글로(빈 값은 "(비어 있음)", 긴 글은 줄임) */
export function show(value: unknown): string {
  if (value === null || value === undefined || value === "") return "(비어 있음)";
  const s = Array.isArray(value) ? value.join(", ") || "(비어 있음)" : typeof value === "object" ? JSON.stringify(value) : String(value);
  return s.length > 80 ? `${s.slice(0, 77)}…` : s;
}

/** 미리 보기 줄들: 수정은 "칸: 이전 → 이후", 추가는 "칸: 값" 으로 */
export function detailLines(p: AiProposal): string[] {
  if (p.op === "delete") return [];
  if (p.op === "update") return p.changes.map((c) => `${c.field}: ${show(c.before)} → ${show(c.after)}`);
  return Object.entries(p.data)
    .filter(([, v]) => v !== null && v !== "" && !(Array.isArray(v) && v.length === 0))
    .map(([k, v]) => `${k}: ${show(v)}`);
}

/** 결과 요약: "3개 저장, 1개 실패" */
export function resultSummary(results: AiResult[]): string {
  const done = results.filter((r) => r.ok).length;
  const failed = results.length - done;
  return failed === 0 ? `${done}개를 저장했어요.` : `${done}개 저장, ${failed}개 실패했어요.`;
}
