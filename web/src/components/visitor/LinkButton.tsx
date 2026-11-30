// 버튼 모양 두 가지(어두운 화면용). primary 는 흰 바탕(가장 중요한 행동), 아니면 반투명 회색.
// href 가 있으면 바깥 사이트로 나가는 링크(새 탭), 없으면 onClick 버튼입니다.
import { ExternalLink } from "lucide-react";

type Props = {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  primary?: boolean;
  newTab?: boolean;
};

export function ActionButton({ children, href, onClick, primary = false, newTab = true }: Props) {
  const style = `inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-bold transition-colors ${
    primary ? "bg-night-text text-night hover:bg-night-muted" : "bg-white/20 text-night-text hover:bg-white/30"
  }`;
  if (href) {
    return (
      <a href={href} className={style} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
        {newTab && <ExternalLink size={14} aria-hidden="true" />}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={style}>
      {children}
    </button>
  );
}
