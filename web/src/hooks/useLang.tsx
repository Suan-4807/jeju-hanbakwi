"use client";

// 고른 둘째 언어(영어 · 중국어 · 일본어)를 화면 전체가 함께 씁니다. 고른 값은 이 브라우저에만 기억합니다.
import { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { DEFAULT_LANG, isLang, LANGS, translate, type Lang } from "@/lib/i18n";

const STORAGE = "jeju-hanbakwi.lang";
const STORAGE_KO = "jeju-hanbakwi.showKo"; // "1" 이면 한국어도 함께 보임(기본은 꺼짐: 고른 언어만 크게)

// 고른 언어는 브라우저 저장소에 두고, 바뀌면 듣는 쪽(화면)에 알립니다.
// 서버에서 그릴 때는 저장소가 없으므로 영어로 그리고, 브라우저에서 기억한 언어로 바꿉니다.
const listeners = new Set<() => void>();
let memory: Lang | null = null; // 저장소를 못 쓰는 브라우저에서도 이번 화면에서는 바뀌게

function readLang(): Lang {
  if (memory) return memory;
  try {
    const saved = localStorage.getItem(STORAGE);
    return isLang(saved) ? saved : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

function writeLang(next: Lang) {
  memory = next;
  try {
    localStorage.setItem(STORAGE, next);
  } catch {
    // 사생활 보호 모드 등: 저장하지 못해도 이번 화면에서는 바뀝니다.
  }
  listeners.forEach((fn) => fn());
}

// "한국어 함께 보기": 기본은 꺼 두어 화면이 한 언어로 깔끔하게 보이고, 켜면 모든 글 옆에 한국어가 나옵니다.
let koMemory: boolean | null = null;

function readShowKo(): boolean {
  if (koMemory !== null) return koMemory;
  try {
    return localStorage.getItem(STORAGE_KO) === "1";
  } catch {
    return false;
  }
}

function writeShowKo(next: boolean) {
  koMemory = next;
  try {
    localStorage.setItem(STORAGE_KO, next ? "1" : "0");
  } catch {
    // 저장하지 못해도 이번 화면에서는 바뀝니다.
  }
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

type LangState = { lang: Lang; setLang: (lang: Lang) => void; showKo: boolean; setShowKo: (on: boolean) => void };

const LangContext = createContext<LangState>({ lang: DEFAULT_LANG, setLang: writeLang, showKo: false, setShowKo: writeShowKo });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, readLang, () => DEFAULT_LANG);
  const showKo = useSyncExternalStore(subscribe, readShowKo, () => false);
  return <LangContext.Provider value={{ lang, setLang: writeLang, showKo, setShowKo: writeShowKo }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/** 영어 문장을 고른 언어로 바꾸는 함수와, 그 언어의 lang 속성 값 */
export function useT() {
  const { lang, showKo } = useLang();
  const t = useCallback((en: string) => translate(en, lang), [lang]);
  const htmlLang = LANGS.find((l) => l.id === lang)?.htmlLang ?? "en";
  return { t, lang, htmlLang, showKo };
}
