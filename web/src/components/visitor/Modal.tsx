"use client";

// 화면 위에 뜨는 상세 창. 브라우저의 <dialog> 를 써서 Esc 키 닫기와 포커스 가두기를 따로 만들지 않습니다.
// 바깥 어두운 곳을 눌러도 닫힙니다.
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

type Props = { open: boolean; onClose: () => void; label: string; children: React.ReactNode };

export function Modal({ open, onClose, label, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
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
