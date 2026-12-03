"use client";

// 귤이 챗봇의 상태: 말풍선 목록 · 보내는 중 · 열림/닫힘 · 남은 무료 횟수 · 내 키.
import { useEffect, useRef, useState } from "react";
import { ApiError, checkAiKey, fetchChatQuota, sendChat } from "@/lib/api";
import { clearKey, loadKey, looksLikeKey, normalizeKey, saveKey } from "@/lib/aiKey";
import { canSend, GREETING, pickCards, toHistory, type ChatMessage, type ChatQuota } from "@/lib/chat";
import type { JejuDish } from "@/lib/jeju-menu";
import type { ScenePlace } from "@/lib/screen-places";

const OFFLINE = "서버에 연결할 수 없어요. 잠시 후 다시 물어봐 주세요.\nCan't reach the server. Please try again soon.";
const TOO_MANY = "너무 자주 물었어요. 1분 뒤에 다시 물어봐 주세요.\nToo many questions. Please wait a minute.";

export function useChat(dishes: JejuDish[], places: ScenePlace[], token: string | null) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 0, role: "bot", text: GREETING }]);
  const [sending, setSending] = useState(false);
  const [quota, setQuota] = useState<ChatQuota | null>(null);
  // 저장해 둔 내 키(브라우저에만 있음). 서버에서 그릴 때는 null 이고, 닫힌 버튼은 키와 상관없이 같게 그려집니다.
  const [aiKey, setAiKey] = useState<string | null>(() => loadKey());
  const nextId = useRef(1);

  // 창을 열거나 로그인 상태가 바뀌면 남은 횟수를 다시 받습니다. 실패해도 채팅은 됩니다.
  useEffect(() => {
    if (!open) return;
    let alive = true;
    fetchChatQuota({ token, aiKey })
      .then((q) => alive && setQuota(q))
      .catch(() => alive && setQuota(null));
    return () => {
      alive = false;
    };
  }, [open, token, aiKey]);

  function push(m: Omit<ChatMessage, "id">) {
    setMessages((list) => [...list, { id: nextId.current++, ...m }]);
  }

  async function send(text: string) {
    if (!canSend(text) || sending) return;
    const history = toHistory(messages.slice(1)); // 첫 인사는 보내지 않음
    const mine = text.trim();
    push({ role: "user", text: mine });
    setSending(true);
    try {
      const answer = await sendChat(mine, history, { token, aiKey });
      if (answer.quota) setQuota(answer.quota);
      push({ role: "bot", text: answer.reply, ...pickCards(answer, dishes, places), phrase: answer.phrase });
    } catch (e) {
      // 서버가 꺼져 있어도 화면은 멈추지 않고 안내만 합니다.
      push({ role: "bot", error: true, text: e instanceof ApiError && e.status === 429 ? TOO_MANY : OFFLINE });
    } finally {
      setSending(false);
    }
  }

  /** 내 키를 서버에서 확인한 뒤 저장합니다. → null(성공) 또는 오류 종류 */
  async function saveOwnKey(raw: string): Promise<"shape" | "invalid" | "offline" | null> {
    const key = normalizeKey(raw);
    if (!looksLikeKey(key)) return "shape";
    try {
      if (!(await checkAiKey({ token, aiKey: key }))) return "invalid";
    } catch {
      return "offline";
    }
    saveKey(key);
    setAiKey(key);
    return null;
  }

  function forgetKey() {
    clearKey();
    setAiKey(null);
  }

  return { open, setOpen, messages, sending, send, quota, aiKey, saveOwnKey, forgetKey };
}
