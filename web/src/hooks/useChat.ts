"use client";

// 귤이 챗봇의 상태: 말풍선 목록 · 보내는 중 · 열림/닫힘.
import { useRef, useState } from "react";
import { sendChat } from "@/lib/api";
import { canSend, GREETING, pickCards, toHistory, type ChatMessage } from "@/lib/chat";
import type { JejuDish } from "@/lib/jeju-menu";
import type { ScenePlace } from "@/lib/screen-places";

export function useChat(dishes: JejuDish[], places: ScenePlace[]) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 0, role: "bot", text: GREETING }]);
  const [sending, setSending] = useState(false);
  const nextId = useRef(1);

  async function send(text: string) {
    if (!canSend(text) || sending) return;
    const history = toHistory(messages.slice(1)); // 첫 인사는 보내지 않음
    const mine: ChatMessage = { id: nextId.current++, role: "user", text: text.trim() };
    setMessages((m) => [...m, mine]);
    setSending(true);
    try {
      const answer = await sendChat(mine.text, history);
      const cards = pickCards(answer, dishes, places);
      setMessages((m) => [
        ...m,
        { id: nextId.current++, role: "bot", text: answer.reply, ...cards, phrase: answer.phrase },
      ]);
    } catch {
      // 서버가 꺼져 있어도 화면은 멈추지 않고 안내만 합니다.
      setMessages((m) => [
        ...m,
        {
          id: nextId.current++,
          role: "bot",
          error: true,
          text: "서버에 연결할 수 없어요. 잠시 후 다시 물어봐 주세요.\nCan't reach the server. Please try again soon.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return { open, setOpen, messages, sending, send };
}
