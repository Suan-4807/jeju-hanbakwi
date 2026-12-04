"use client";

// 하루 챗봇: 오른쪽 아래 하루 버튼 → 대화 창. 답에 나온 음식 · 촬영지는 카드로 보여 줍니다.
// 서버(POST /visitor/chat)만 부르고, Gemini 키는 서버에만 있습니다.
import { useEffect, useRef, useState } from "react";
import { Heart, X } from "lucide-react";
import { Bi, Tr } from "@/components/Bi";
import { useAuth } from "@/hooks/useAuth";
import { useSavedPlaces } from "@/hooks/useSaved";
import { useT } from "@/hooks/useLang";
import { useChat } from "@/hooks/useChat";
import { useScrollHide } from "@/hooks/useScrollHide";
import { CHAT_COPY } from "@/lib/brand";
import { canSend, QUICK_QUESTIONS, quotaNotice, type ChatMessage } from "@/lib/chat";
import { ChatAccountBar } from "./ChatAccountBar";
import type { JejuDish } from "@/lib/jeju-menu";
import type { ScenePlace } from "@/lib/screen-places";
import { Tangerine } from "./Tangerine";

type Props = { dishes: JejuDish[]; places: ScenePlace[]; onOpenPlace: (id: string) => void; onOpenDish: (id: string) => void };

export function ChatBot({ dishes, places, onOpenPlace, onOpenDish }: Props) {
  const auth = useAuth();
  const chat = useChat(dishes, places, auth.token);
  const [text, setText] = useState("");
  const { t } = useT();
  const scrolling = useScrollHide();
  const bottom = useRef<HTMLDivElement>(null);

  // 새 말풍선이 생기면 맨 아래로
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [chat.messages, chat.sending, chat.open]);

  function submit(value: string) {
    if (!canSend(value)) return;
    void chat.send(value);
    setText("");
  }

  if (!chat.open) {
    return (
      <button
        type="button"
        onClick={() => chat.setOpen(true)}
        aria-label={`${CHAT_COPY.open.ko} ${CHAT_COPY.open.en}`}
        title={t(CHAT_COPY.open.en)}
        className={`fixed bottom-20 right-3 z-40 flex items-center justify-center drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)] transition-all duration-200 hover:scale-105 md:bottom-6 ${
          scrolling ? "pointer-events-none translate-y-6 opacity-0" : ""
        }`}
      >
        <span className="haru-wander inline-flex [&>svg]:size-[80px] md:[&>svg]:size-[112px]"><Tangerine size={112} full /></span>
      </button>
    );
  }

  return (
    <section
      aria-label={`${CHAT_COPY.name.ko} ${CHAT_COPY.name.en}`}
      className="fixed inset-x-2 bottom-20 z-40 flex h-[70vh] max-h-[640px] flex-col overflow-hidden rounded-xl border border-night-line bg-night-raised text-night-text shadow-2xl md:inset-x-auto md:bottom-6 md:right-6 md:h-[80vh] md:w-[440px]"
    >
      <header className="flex items-center gap-2 bg-primary px-3 py-2 text-white">
        <Tangerine size={36} thinking={chat.sending} />
        <p className="flex-1 font-bold">
          <Bi {...CHAT_COPY.name} />
        </p>
        <button
          type="button"
          onClick={() => chat.setOpen(false)}
          aria-label={`${CHAT_COPY.close.ko} ${CHAT_COPY.close.en}`}
          className="rounded-full p-1 hover:bg-white/20"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <ChatAccountBar
        notice={quotaNotice({ loginReady: auth.ready, loggedIn: auth.token !== null, hasKey: chat.aiKey !== null, quota: chat.quota })}
        email={auth.email}
        aiKey={chat.aiKey}
        onSendLink={auth.sendLoginLink}
        onSignOut={auth.signOut}
        onSaveKey={chat.saveOwnKey}
        onForgetKey={chat.forgetKey}
      />

      <div className="flex-1 space-y-3 overflow-y-auto p-3" aria-live="polite">
        {chat.messages.map((m) => (
          <Bubble key={m.id} message={m} onOpenPlace={onOpenPlace} onOpenDish={(id) => { chat.setOpen(false); onOpenDish(id); }} />
        ))}
        {chat.sending && (
          <p className="flex items-center gap-2 text-sm text-night-muted">
            <Tangerine size={24} thinking />
            <Bi {...CHAT_COPY.thinking} />
          </p>
        )}
        <div ref={bottom} />
      </div>

      <div className="flex gap-1 overflow-x-auto border-t border-night-line px-2 py-2">
        {QUICK_QUESTIONS.map((q) => (
          <button
            key={q.en}
            type="button"
            disabled={chat.sending}
            onClick={() => submit(q.ask)}
            className="shrink-0 rounded-full border border-primary px-3 py-1 text-xs text-night-text hover:bg-primary/20 disabled:opacity-50"
          >
            <Bi ko={q.ko} en={q.en} />
          </button>
        ))}
      </div>

      <form
        className="flex gap-2 border-t border-night-line p-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder={`${t(CHAT_COPY.placeholder.en)} · ${CHAT_COPY.placeholder.ko}`}
          aria-label={`${CHAT_COPY.placeholder.ko} ${CHAT_COPY.placeholder.en}`}
          className="min-w-0 flex-1 rounded-full bg-night px-3 py-2 text-sm text-night-text outline-none ring-1 ring-night-line focus:ring-primary"
        />
        <button
          type="submit"
          disabled={chat.sending || !canSend(text)}
          className="rounded-full bg-primary px-4 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {CHAT_COPY.send.ko}
        </button>
      </form>
    </section>
  );
}

function Bubble({ message: m, onOpenPlace, onOpenDish }: { message: ChatMessage; onOpenPlace: (id: string) => void; onOpenDish: (id: string) => void }) {
  const saved = useSavedPlaces(); // 챗봇이 추천한 장소도 바로 찜(이 기기에 저장, 로그인 없이)
  if (m.role === "user") {
    return <p className="ml-auto w-fit max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-sm text-white">{m.text}</p>;
  }
  return (
    <div className="flex gap-2">
      <span className="shrink-0">
        <Tangerine size={28} />
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <p className={`w-fit whitespace-pre-line rounded-2xl rounded-tl-sm px-3 py-2 text-sm ${m.error ? "bg-red-900/40" : "bg-night"}`}>{m.text}</p>

        {m.dishes && m.dishes.length > 0 && (
          <ul className="grid grid-cols-2 gap-2">
            {m.dishes.map((d) => (
              <li key={d.id} className="overflow-hidden rounded-md bg-night hover:ring-1 hover:ring-primary">
                {/* 누르면 맛집 지도의 그 음식 카드(먹을 수 있는 곳)로 이동 */}
                <button type="button" onClick={() => onOpenDish(d.id)} className="block w-full text-left">
                  <img src={d.photo.src} alt={`${d.ko} ${d.en}`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  <p className="px-2 py-1 text-xs">
                    <Tr en={d.en} className="block font-bold" />
                    <span className="block text-night-muted">{d.ko}</span>
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}

        {m.places && m.places.length > 0 && (
          <ul className="space-y-1">
            {m.places.map((p) => (
              <li key={p.id} className="flex items-center gap-1 rounded-md bg-night hover:ring-1 hover:ring-primary">
                <button type="button" onClick={() => onOpenPlace(p.id)} className="flex min-w-0 flex-1 items-center gap-2 p-1 text-left text-xs">
                  {p.photo && <img src={p.photo.src} alt="" loading="lazy" className="h-10 w-14 shrink-0 rounded object-cover" />}
                  <span className="min-w-0">
                    <Tr en={p.en} className="block truncate font-bold" />
                    <span className="block truncate text-night-muted">{p.ko}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => saved.toggle(p.id)}
                  aria-pressed={saved.isSaved(p.id)}
                  aria-label={saved.isSaved(p.id) ? "찜 취소 Remove from saved" : "찜하기 Save"}
                  title={saved.isSaved(p.id) ? "찜 취소 Remove from saved" : "찜하기 Save"}
                  className={`mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${saved.isSaved(p.id) ? "bg-primary text-white" : "bg-white/10 text-night-text hover:bg-white/20"}`}
                >
                  <Heart size={14} fill={saved.isSaved(p.id) ? "currentColor" : "none"} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {m.phrase && (
          <div className="rounded-md border border-secondary p-2 text-sm">
            <p className="text-[11px] text-night-muted">
              <Bi {...CHAT_COPY.phrase} />
            </p>
            <p className="text-lg font-bold" lang="ko">
              {m.phrase.ko}
            </p>
            <p className="text-xs text-night-muted">{m.phrase.en}</p>
          </div>
        )}
      </div>
    </div>
  );
}
