"use client";

// 하루 채팅 창 위의 안내 줄: 로그인 · 오늘 남은 무료 횟수 · 내 Gemini 키.
// 어떤 안내를 보일지는 lib/chat.ts 의 quotaNotice(순수 함수)가 정합니다.
import { useState } from "react";
import { Bi } from "@/components/Bi";
import { useConsent } from "@/hooks/useConsent";
import { useT } from "@/hooks/useLang";
import { maskKey } from "@/lib/aiKey";
import { CHAT_COPY } from "@/lib/brand";
import type { QuotaNotice } from "@/lib/chat";
import { ConsentCheck } from "./ConsentCheck";

type Props = {
  notice: QuotaNotice;
  email: string | null;
  aiKey: string | null;
  onSendLink: (email: string) => Promise<string | null>;
  onSignOut: () => void;
  onSaveKey: (key: string) => Promise<"shape" | "invalid" | "offline" | null>;
  onForgetKey: () => void;
};

const BTN = "shrink-0 rounded-full border border-primary px-3 py-1 text-xs font-bold text-night-text hover:bg-primary/20 disabled:opacity-50";
const INPUT = "min-w-0 flex-1 rounded-full bg-night px-3 py-1.5 text-xs text-night-text outline-none ring-1 ring-night-line focus:ring-primary";

export function ChatAccountBar({ notice, email, aiKey, onSendLink, onSignOut, onSaveKey, onForgetKey }: Props) {
  const [panel, setPanel] = useState<"none" | "login" | "key">("none");
  const [text, setText] = useState("");
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const consent = useConsent();
  const [message, setMessage] = useState<{ ko: string; en: string } | null>(null);

  function openPanel(p: "login" | "key") {
    setPanel(panel === p ? "none" : p);
    setText("");
    setMessage(null);
  }

  async function submit() {
    setBusy(true);
    if (panel === "login") {
      const error = await onSendLink(text);
      setMessage(error ? CHAT_COPY.linkFailed : CHAT_COPY.linkSent);
    } else {
      const error = await onSaveKey(text);
      const errors = { shape: CHAT_COPY.keyShape, invalid: CHAT_COPY.keyInvalid, offline: CHAT_COPY.keyOffline };
      if (error) setMessage(errors[error]);
      else {
        setPanel("none");
        setText("");
      }
    }
    setBusy(false);
  }

  const warn = notice.kind === "needKey" || notice.kind === "keyError";

  return (
    <div className={`space-y-2 border-b border-night-line px-3 py-2 text-xs ${warn ? "bg-primary/15" : ""}`}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1">
          {notice.kind === "noLogin" && <Bi {...CHAT_COPY.noLogin} />}
          {notice.kind === "login" && <Bi {...CHAT_COPY.loginHint} />}
          {notice.kind === "freeLeft" && (
            <>
              <Bi {...CHAT_COPY.freeLeft} /> <b className="text-primary">{notice.left}/{notice.limit}</b>
            </>
          )}
          {notice.kind === "needKey" && <Bi {...CHAT_COPY.needKey} />}
          {notice.kind === "ownKey" && (
            <>
              <Bi {...CHAT_COPY.ownKey} /> <span className="text-night-muted">{aiKey && maskKey(aiKey)}</span>
            </>
          )}
          {notice.kind === "keyError" && <Bi {...CHAT_COPY.keyError} />}
        </p>
        {notice.kind === "login" && (
          <button type="button" className={BTN} onClick={() => openPanel("login")}>
            <Bi {...CHAT_COPY.login} />
          </button>
        )}
        {email && !aiKey && (
          <button type="button" className={BTN} onClick={() => openPanel("key")}>
            {CHAT_COPY.addKey.ko}
          </button>
        )}
        {email && aiKey && (
          <button type="button" className={BTN} onClick={onForgetKey}>
            {CHAT_COPY.removeKey.ko}
          </button>
        )}
        {email && (
          <button type="button" className="shrink-0 text-night-muted underline" onClick={onSignOut} title={email}>
            {CHAT_COPY.logout.ko}
          </button>
        )}
      </div>

      {panel !== "none" && (
        <form
          className="space-y-1"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <div className="flex gap-2">
            <input
              type={panel === "login" ? "email" : "password"}
              autoComplete={panel === "login" ? "email" : "off"}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={panel === "login" ? CHAT_COPY.emailPlaceholder.ko + " · " + t(CHAT_COPY.emailPlaceholder.en) : CHAT_COPY.keyPlaceholder.ko}
              aria-label={panel === "login" ? CHAT_COPY.emailPlaceholder.en : CHAT_COPY.keyPlaceholder.en}
              className={INPUT}
            />
            <button type="submit" disabled={busy || !text.trim() || (panel === "login" && !consent.agreed)} className="shrink-0 rounded-full bg-primary px-3 text-xs font-bold text-white disabled:opacity-50">
              {panel === "login" ? CHAT_COPY.sendLink.ko : CHAT_COPY.saveKey.ko}
            </button>
          </div>
          {panel === "login" && <ConsentCheck agreed={consent.agreed} onChange={consent.setAgreed} />}
          {panel === "key" && (
            <p className="text-[11px] text-night-muted">
              <Bi {...CHAT_COPY.keyNote} />{" "}
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-secondary underline">
                <Bi {...CHAT_COPY.getKey} />
              </a>
            </p>
          )}
          {message && (
            <p className="text-[11px] text-primary" role="status">
              <Bi {...message} />
            </p>
          )}
        </form>
      )}
    </div>
  );
}
