// 서버(api, FastAPI)를 부르는 곳. 화면 · 훅은 fetch 를 직접 쓰지 않고 여기 함수만 부릅니다.
// 주소는 web/.env.local 의 NEXT_PUBLIC_API_URL (없으면 로컬 서버 http://localhost:8000).
import type { ChatAnswer, ChatTurn } from "./chat";
import { toDish, toEatery, toScenePlace, type ApiDish, type ApiEateryRow, type ApiScenePlace } from "./visitor-api";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { signal });
  if (!res.ok) throw new Error(`${path} → ${res.status}`);
  return (await res.json()) as T;
}

/** 귤이 챗봇에게 묻습니다. 서버가 Gemini 를 부르고(키는 서버에만), DB 에 있는 id 만 돌려줍니다. docs/api.md 참고 */
export async function sendChat(message: string, history: ChatTurn[], signal?: AbortSignal): Promise<ChatAnswer> {
  const res = await fetch(`${API_URL}/visitor/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history }),
    signal,
  });
  if (!res.ok) throw new Error(`/visitor/chat → ${res.status}`);
  return (await res.json()) as ChatAnswer;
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
