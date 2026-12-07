// 서버(api, FastAPI)를 부르는 곳. 화면 · 훅은 fetch 를 직접 쓰지 않고 여기 함수만 부릅니다.
// 주소는 web/.env.local 의 NEXT_PUBLIC_API_URL (없으면 로컬 서버 http://localhost:8000).
import type { AdminResource, AdminRow } from "./admin";
import type { AiPlan, AiResult } from "./admin-ai";
import type { ChatAnswer, ChatQuota, ChatTurn } from "./chat";
import type { PlanAnswer } from "./plan";
import type { Review, ReviewKind, ReviewList } from "./reviews";
import { toDish, toEatery, toScenePlace, type ApiDish, type ApiEateryRow, type ApiScenePlace } from "./visitor-api";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { signal });
  if (!res.ok) throw new Error(`${path} → ${res.status}`);
  return (await res.json()) as T;
}

/** 하루에게 물을 때 함께 보내는 것: 로그인 토큰(하루 무료) · 내 Gemini 키(무료를 다 쓴 뒤). 둘 다 선택. */
export type ChatAuth = { token?: string | null; aiKey?: string | null };

function chatHeaders(auth: ChatAuth, json = false): Record<string, string> {
  return {
    ...(json ? { "Content-Type": "application/json" } : {}),
    ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
    ...(auth.aiKey ? { "X-Gemini-Key": auth.aiKey } : {}), // 키는 주소가 아니라 머리글로만
  };
}

/** 서버가 준 오류 상태. 429(너무 자주) 는 화면이 따로 안내합니다. */
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** 하루 챗봇에게 묻습니다. 서버가 Gemini 를 부르고, DB 에 있는 id 만 돌려줍니다. docs/api.md 참고 */
export async function sendChat(message: string, history: ChatTurn[], auth: ChatAuth = {}, signal?: AbortSignal): Promise<ChatAnswer> {
  const res = await fetch(`${API_URL}/visitor/chat`, {
    method: "POST",
    headers: chatHeaders(auth, true),
    body: JSON.stringify({ message, history }),
    signal,
  });
  if (!res.ok) throw new ApiError(res.status, `/visitor/chat → ${res.status}`);
  return (await res.json()) as ChatAnswer;
}

/** 촬영지 여행 플래너. 로그인 · 내 키 규칙과 하루 무료 횟수는 하루와 같습니다. docs/api.md 참고 */
export async function requestPlan(days: number, message: string, auth: ChatAuth = {}, signal?: AbortSignal): Promise<PlanAnswer> {
  const res = await fetch(`${API_URL}/visitor/plan`, {
    method: "POST",
    headers: chatHeaders(auth, true),
    body: JSON.stringify({ days, message }),
    signal,
  });
  if (!res.ok) throw new ApiError(res.status, `/visitor/plan → ${res.status}`);
  return (await res.json()) as PlanAnswer;
}

/** 오늘 남은 무료 횟수 */
export async function fetchChatQuota(auth: ChatAuth = {}): Promise<ChatQuota> {
  const res = await fetch(`${API_URL}/visitor/chat/quota`, { headers: chatHeaders(auth) });
  if (!res.ok) throw new ApiError(res.status, `/visitor/chat/quota → ${res.status}`);
  return (await res.json()) as ChatQuota;
}

/** 내 키가 진짜 쓸 수 있는지 서버에 확인합니다(로그인 필요). */
export async function checkAiKey(auth: ChatAuth): Promise<boolean> {
  const res = await fetch(`${API_URL}/visitor/chat/key-check`, { method: "POST", headers: chatHeaders(auth) });
  if (!res.ok) throw new ApiError(res.status, `/visitor/chat/key-check → ${res.status}`);
  return ((await res.json()) as { ok: boolean }).ok;
}

/** 외국인 여행 준비 화면의 데이터(촬영지 · 음식 · 식당)를 한 번에 받아 화면 모양으로 바꿉니다. docs/api.md 참고 */
export async function fetchVisitorData(signal?: AbortSignal) {
  const [places, dishes, eateries] = await Promise.all([
    getJson<{ items: ApiScenePlace[] }>("/visitor/places", signal),
    getJson<{ items: ApiDish[] }>("/visitor/dishes", signal),
    getJson<{ items: ApiEateryRow[] }>("/visitor/eateries", signal),
  ]);
  return {
    places: places.items.map(toScenePlace),
    dishes: dishes.items.map(toDish),
    eateries: eateries.items.map(toEatery),
  };
}

/** 촬영지 · 음식의 리뷰(개수 · 평균 · 최근 20개). docs/api.md 참고 */
export async function fetchReviews(kind: ReviewKind, target: string, signal?: AbortSignal): Promise<ReviewList> {
  return getJson<ReviewList>(`/visitor/reviews?kind=${kind}&target=${encodeURIComponent(target)}`, signal);
}

/** 리뷰 남기기(로그인 없음). 429 는 "너무 많이 남김", 422 는 "코멘트가 비었음". */
export async function postReview(body: {
  kind: ReviewKind; target: string; nickname: string; rating: number; comment: string; agreed: boolean;
}): Promise<Review> {
  const res = await fetch(`${API_URL}/visitor/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new ApiError(res.status, `/visitor/reviews → ${res.status}`);
  return (await res.json()) as Review;
}

// ---------- 관리자(/admin): 촬영지 · 음식 · 식당 관리. 로그인 토큰이 필요하고 서버가 관리자 이메일인지 확인합니다. ----------

async function adminFetch<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}/admin${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...(init.body ? { "Content-Type": "application/json" } : {}) },
  });
  if (!res.ok) {
    // 서버가 한국어 · 영어로 이유를 준 경우(detail)는 그 글을 그대로 보여 줍니다.
    const detail = await res.json().then((b: { detail?: unknown }) => (typeof b.detail === "string" ? b.detail : "")).catch(() => "");
    throw new ApiError(res.status, detail || `/admin${path} → ${res.status}`);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

/** 커서 방식 목록: next_cursor 를 다음 요청의 cursor 로 그대로 보내면 이어서 받고, null 이면 끝입니다. */
export type AdminList = { items: AdminRow[]; total: number; next_cursor: number | null };

export const adminMe = (token: string) => adminFetch<{ admin: boolean; email: string | null }>("/me", token);

export function adminList(token: string, resource: AdminResource, q: string, cursor: number | null, size: number): Promise<AdminList> {
  const params = new URLSearchParams({ q, size: String(size), ...(cursor !== null ? { cursor: String(cursor) } : {}) });
  return adminFetch<AdminList>(`/${resource}?${params}`, token);
}

export const adminCreate = (token: string, resource: AdminResource, body: Record<string, unknown>) =>
  adminFetch<AdminRow>(`/${resource}`, token, { method: "POST", body: JSON.stringify(body) });

export const adminUpdate = (token: string, resource: AdminResource, id: string, body: Record<string, unknown>) =>
  adminFetch<AdminRow>(`/${resource}/${encodeURIComponent(id)}`, token, { method: "PUT", body: JSON.stringify(body) });

export const adminDelete = (token: string, resource: AdminResource, id: string) =>
  adminFetch<void>(`/${resource}/${encodeURIComponent(id)}`, token, { method: "DELETE" });

/** AI 도우미: 말로 한 부탁 → 서버가 Gemini 로 할 일을 만들고 검사한 결과(저장은 아직 안 함). */
export const adminAiPlan = (token: string, instruction: string) =>
  adminFetch<AiPlan>("/ai/plan", token, { method: "POST", body: JSON.stringify({ instruction }) });

/** 사람이 확인한 할 일만 저장(서버가 한 번 더 검사). 하나씩의 결과를 돌려줍니다. */
export const adminAiApply = (token: string, actions: { op: string; resource: string; id: string; data: Record<string, unknown> }[]) =>
  adminFetch<{ results: AiResult[] }>("/ai/apply", token, { method: "POST", body: JSON.stringify({ actions }) });
