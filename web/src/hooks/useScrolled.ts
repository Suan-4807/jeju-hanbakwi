"use client";

// 페이지를 threshold(px) 넘게 내렸는지. 위 메뉴가 스크롤하면 어두운 배경으로 바뀌는 데 씁니다.
// 값이 바뀔 때(넘는 순간 · 돌아오는 순간)만 다시 그립니다. 서버 렌더링 때는 false.
import { useSyncExternalStore } from "react";

export function useScrolled(threshold = 8) {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("scroll", cb, { passive: true });
      return () => window.removeEventListener("scroll", cb);
    },
    () => window.scrollY > threshold,
    () => false,
  );
}
