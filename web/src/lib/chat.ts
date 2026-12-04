// 하루 챗봇의 계산 — 화면 없이 테스트할 수 있게 순수 함수로 둡니다(chat.test.ts).
import type { JejuDish } from "./jeju-menu";
import type { ScenePlace } from "./screen-places";

/** 서버에 보내는 지난 대화 한 줄 (docs/api.md 의 POST /visitor/chat) */
export type ChatTurn = { role: "user" | "bot"; text: string };

/** AI 답을 얼마나 더 받을 수 있는지 (docs/api.md 의 quota) */
export type ChatQuota = {
  logged_in: boolean;
  free_limit: number;
  free_left: number | null;
  own_key: boolean;
  need_key: boolean;
  key_error: boolean;
};

/** 서버의 답 */
export type ChatAnswer = {
  reply: string;
  dish_ids: string[];
  place_ids: string[];
  phrase: { ko: string; en: string } | null;
  source: "ai" | "rule";
  quota?: ChatQuota | null;
};

/** 채팅 창 위 안내 줄의 종류. 화면은 이 값으로 문구와 버튼을 고릅니다. */
export type QuotaNotice =
  | { kind: "noLogin" } // 로그인 설정이 없음(간단 답만)
  | { kind: "login" } // 로그인하면 하루 무료
  | { kind: "freeLeft"; left: number; limit: number }
  | { kind: "needKey" } // 오늘 무료를 다 씀
  | { kind: "ownKey" } // 내 키로 답하는 중
  | { kind: "keyError" }; // 내 키로 AI 를 부르지 못함

export function quotaNotice(opts: { loginReady: boolean; loggedIn: boolean; hasKey: boolean; quota: ChatQuota | null }): QuotaNotice {
  const { loginReady, loggedIn, hasKey, quota } = opts;
  if (!loginReady) return { kind: "noLogin" };
  if (!loggedIn) return { kind: "login" };
  if (quota?.key_error) return { kind: "keyError" };
  if (hasKey) return { kind: "ownKey" };
  if (!quota || quota.free_left === null) return { kind: "freeLeft", left: 3, limit: 3 };
  if (quota.need_key || quota.free_left <= 0) return { kind: "needKey" };
  return { kind: "freeLeft", left: quota.free_left, limit: quota.free_limit };
}

/** 화면의 말풍선 하나 */
export type ChatMessage = {
  id: number;
  role: "user" | "bot";
  text: string;
  dishes?: JejuDish[];
  places?: ScenePlace[];
  phrase?: { ko: string; en: string } | null;
  error?: boolean; // 서버에 닿지 못한 안내(대화 기록으로 보내지 않음)
};

/** 서버 · AI 에 보내는 지난 대화 수. 많을수록 토큰이 듭니다. */
export const HISTORY_LIMIT = 6;
export const MESSAGE_LIMIT = 500;

/** 첫 인사 */
export const GREETING =
  "안녕하세요! 저는 제주 돌하르방 '하루'예요 🗿 무엇이 궁금하세요?\nHi! I'm Haru, a Jeju dol hareubang (stone grandpa). Ask me about food, filming spots or getting around!";

/** 눌러서 바로 묻는 질문 (외국인이 입력하지 않아도 되게) */
export const QUICK_QUESTIONS: { ko: string; en: string; ask: string }[] = [
  { ko: "할랄 메뉴", en: "Halal food", ask: "Which Jeju dishes are halal-friendly?" },
  { ko: "안 매운 음식", en: "Not spicy", ask: "Recommend Jeju food that is not spicy." },
  { ko: "넷플릭스 촬영지", en: "Netflix spots", ask: "Where are the Netflix filming locations in Jeju?" },
  { ko: "공항에서 가는 법", en: "From the airport", ask: "How do I get from Jeju airport to Gapado island?" },
];

/** 오류 안내와 첫 인사는 빼고, 최근 HISTORY_LIMIT 개만 서버 모양으로 */
export function toHistory(messages: ChatMessage[]): ChatTurn[] {
  return messages
    .filter((m) => !m.error)
    .slice(-HISTORY_LIMIT)
    .map((m) => ({ role: m.role, text: m.text.slice(0, 1000) }));
}

/** 서버가 준 id 를 이미 받은 데이터로 바꿉니다. 모르는 id 는 버립니다(서버 · 화면 데이터가 어긋나도 안전). */
export function pickCards(answer: Pick<ChatAnswer, "dish_ids" | "place_ids">, dishes: JejuDish[], places: ScenePlace[]) {
  const byId = <T extends { id: string }>(list: T[], ids: string[]) =>
    ids.map((id) => list.find((x) => x.id === id)).filter((x): x is T => x !== undefined);
  return { dishes: byId(dishes, answer.dish_ids), places: byId(places, answer.place_ids) };
}

/** 보낼 수 있는 글인지(빈 글 · 너무 긴 글 막기) */
export function canSend(text: string) {
  const t = text.trim();
  return t.length > 0 && t.length <= MESSAGE_LIMIT;
}
