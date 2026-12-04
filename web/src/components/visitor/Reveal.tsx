"use client";

// 화면에 처음 들어올 때 아래에서 부드럽게 올라오며 나타나게 하는 껍데기(스크롤 움직임).
// 한 번 나타나면 그대로 둡니다. "움직임 줄이기" 설정이면 globals.css 가 처음부터 보이게 합니다.
import { useEffect, useRef, useState, type ReactNode } from "react";

export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${shown ? "reveal-in" : ""}`}>
      {children}
    </div>
  );
}
