// 세 기능을 고르는 메뉴. 영상 서비스의 위쪽 메뉴처럼 글자만 두고, 고른 것은 굵고 밝게.
import { Bi } from "@/components/Bi";
import { FEATURES, type Feature } from "@/lib/visitor-sample";

export function FeatureTabs({ value, onChange }: { value: Feature; onChange: (f: Feature) => void }) {
  return (
    <div role="tablist" aria-label="기능 Features" className="no-scrollbar flex gap-4 overflow-x-auto md:gap-6">
      {FEATURES.map((f) => {
        const selected = f.id === value;
        return (
          <button
            key={f.id}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(f.id)}
            className={`shrink-0 border-b-2 pb-2 text-sm transition-colors md:text-lg ${
              selected ? "border-primary font-bold text-night-text" : "border-transparent text-night-muted hover:text-night-text"
            }`}
          >
            <Bi ko={f.label} en={f.en} />
          </button>
        );
      })}
    </div>
  );
}
