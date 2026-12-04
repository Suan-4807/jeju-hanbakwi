"use client";

import { useEffect, useState } from "react";
import { nextScroll, START_STATE } from "@/lib/scroll-hide";

/** 아래로 스크롤하는 동안 true (떠 있는 단추를 숨길 때 씁니다) */
export function useScrollHide(): boolean {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let state = { ...START_STATE, anchor: window.scrollY };
    const onScroll = () => {
      state = nextScroll(state, window.scrollY);
      setHidden(state.hidden);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return hidden;
}
