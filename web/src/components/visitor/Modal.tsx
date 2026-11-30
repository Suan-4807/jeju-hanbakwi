"use client";

// 화면 위에 뜨는 상세 창. 브라우저의 <dialog> 를 써서 포커스 가두기를 따로 만들지 않습니다.
// 닫기는 사람이 한 행동(Esc 키 · 닫기 버튼 · 바깥 누르기)에서만 onClose 를 부릅니다.
// 왜 dialog 의 close 이벤트를 쓰지 않나요? close 이벤트는 늦게(약 1초 뒤) 도착할 때가 있어,
// 그사이 다른 창을 열면 늦게 온 이벤트가 새 창까지 닫아 버렸습니다.
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

type Props = { open: boolean; onClose: () => void; label: string; children: React.ReactNode };

export function Modal({ open, onClose, label, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  // 그릴 때마다 상태(open)와 실제 창을 맞춥니다. (화면 코드가 바뀌어 다시 불러올 때처럼
  // 창만 닫히고 상태는 열림으로 남는 경우에도, 다음에 누르면 다시 열리게)
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  });

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault(); // Esc: 브라우저가 직접 닫지 않게 막고, 상태(open)를 바꿔 위 useEffect 가 닫게 합니다.
        onClose();
      }}
      onClose={() => {
        // 브라우저가 스스로 창을 닫은 경우에만 상태를 맞춥니다.
        // 늦게 도착한 close 이벤트(그사이 다른 창이 이미 열림)는 창이 열려 있으므로 무시됩니다.
        if (ref.current && !ref.current.open && open) onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose(); // 창 바깥(배경)을 누름
      }}
      className="m-auto max-h-[90vh] w-[min(56rem,calc(100vw-2rem))] overflow-y-auto rounded-card bg-night-raised p-0 text-night-text shadow-2xl backdrop:bg-black/75"
    >
      {open && (
        <div className="relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기 Close"
            className="absolute right-3 top-3 z-10 rounded-pill bg-night p-2 text-night-text hover:bg-night-line"
          >
            <X size={20} aria-hidden="true" />
          </button>
          {children}
        </div>
      )}
    </dialog>
  );
}
