"use client";

// 오른쪽 위 언어 단추: 누르면 영어 · 중국어 · 일본어 목록이 열립니다. 한국어는 늘 함께 보입니다.
import { useEffect, useRef, useState } from "react";
import { Check, Languages } from "lucide-react";
import { useLang } from "@/hooks/useLang";
import { LANGS } from "@/lib/i18n";

export function LangSwitcher() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const current = LANGS.find((l) => l.id === lang) ?? LANGS[0];

  // 바깥을 누르거나 Esc 를 누르면 닫습니다.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`언어 Language: ${current.label}`}
        className="flex items-center gap-1 rounded-pill px-3 py-2 text-sm font-semibold text-ink hover:bg-sand"
      >
        <Languages size={18} aria-hidden="true" />
        <span>{current.short}</span>
      </button>
      {open && (
        <ul role="menu" className="absolute right-0 z-50 mt-1 w-40 overflow-hidden rounded-card border border-line bg-surface py-1 shadow-lg">
          {LANGS.map((l) => (
            <li key={l.id} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={l.id === lang}
                lang={l.htmlLang}
                onClick={() => {
                  setLang(l.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-sand ${
                  l.id === lang ? "font-bold text-primary" : "text-ink"
                }`}
              >
                {l.label}
                {l.id === lang && <Check size={16} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
