"use client";

// 개인정보 동의 체크 상태. 한 번 동의하면 이 브라우저에 기억합니다(lib/consent.ts).
// 리뷰 칸과 로그인 칸이 같은 값을 보도록 useSyncExternalStore 로 묶습니다.
import { useSyncExternalStore } from "react";
import { hasConsent, saveConsent } from "@/lib/consent";

const listeners = new Set<() => void>();
let memory = false; // 저장소를 못 쓰는 브라우저에서도 이번 방문 동안은 체크가 유지되게

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

const getSnapshot = () => memory || hasConsent(window.localStorage);
const getServerSnapshot = () => false;

export function useConsent() {
  const agreed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function setAgreed(value: boolean) {
    memory = value;
    saveConsent(window.localStorage, value);
    listeners.forEach((l) => l());
  }

  return { agreed, setAgreed };
}
