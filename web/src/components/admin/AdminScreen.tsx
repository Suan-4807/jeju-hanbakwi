"use client";

// 관리자 화면: 로그인 · 관리자 확인 → 촬영지 / 음식 / 맛집 탭. 관리자 이메일은 서버(ADMIN_EMAILS)가 확인합니다.
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAdminGate } from "@/hooks/useAdmin";
import { ADMIN_TABS, type AdminResource } from "@/lib/admin";
import { AdminAi } from "./AdminAi";
import { AdminTable } from "./AdminTable";

export function AdminScreen() {
  const auth = useAuth();
  const gate = useAdminGate(auth.token, auth.ready);
  const [resource, setResource] = useState<AdminResource | "ai">("places");

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">관리자 Admin</h1>
        {auth.email && (
          <p className="flex items-center gap-2 text-sm text-muted">
            {auth.email}
            <button type="button" onClick={auth.signOut} className="rounded-full border border-line px-3 py-1 hover:bg-line/40">
              로그아웃
            </button>
          </p>
        )}
      </header>

      {gate === "checking" && (
        <p role="status" className="flex items-center gap-2 py-10 text-muted">
          <Loader2 className="animate-spin" size={18} aria-hidden="true" /> 확인하는 중이에요...
        </p>
      )}
      {gate === "login" && <AdminLogin ready={auth.ready} send={(email) => auth.sendLoginLink(email, "/admin")} />}
      {gate === "forbidden" && <Notice text="이 계정은 관리자가 아니에요. 관리자 이메일로 로그인해 주세요. This account is not an admin." />}
      {gate === "error" && <Notice text="서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요. Could not reach the server." />}

      {gate === "ok" && auth.token && (
        <>
          <div role="tablist" className="flex flex-wrap gap-2">
            {ADMIN_TABS.map((t) => (
              <button
                key={t.resource}
                role="tab"
                aria-selected={resource === t.resource}
                type="button"
                onClick={() => setResource(t.resource)}
                className={`rounded-full px-4 py-1.5 text-sm font-bold ${resource === t.resource ? "bg-primary text-white" : "border border-line bg-surface hover:bg-line/40"}`}
              >
                {t.label}
              </button>
            ))}
            <button
              role="tab"
              aria-selected={resource === "ai"}
              type="button"
              onClick={() => setResource("ai")}
              className={`rounded-full px-4 py-1.5 text-sm font-bold ${resource === "ai" ? "bg-primary text-white" : "border border-line bg-surface hover:bg-line/40"}`}
            >
              ✨ AI 도우미
            </button>
          </div>
          {resource === "ai" ? <AdminAi token={auth.token} /> : <AdminTable key={resource} token={auth.token} resource={resource} />}
        </>
      )}
    </div>
  );
}

function Notice({ text }: { text: string }) {
  return (
    <p role="alert" className="rounded-xl border border-line bg-surface p-4 text-sm">
      {text}
    </p>
  );
}

function AdminLogin({ ready, send }: { ready: boolean; send: (email: string) => Promise<string | null> }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  if (!ready) return <Notice text="로그인 설정(web/.env.local 의 Supabase 값)이 없어요. Login is not configured." />;
  return (
    <form
      className="max-w-md space-y-3 rounded-xl border border-line bg-surface p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const error = await send(email);
        setMessage(error ? `보내지 못했어요: ${error}` : "메일로 로그인 링크를 보냈어요. 메일의 링크를 누르면 이 화면으로 돌아와요.");
      }}
    >
      <p className="text-sm">관리자 이메일로 로그인 링크를 받아요. Get a sign-in link by email.</p>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="admin@example.com"
        aria-label="이메일 Email"
        className="w-full rounded-lg border border-line px-3 py-2"
      />
      <button type="submit" className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primary-dark">
        로그인 링크 받기
      </button>
      {message && (
        <p role="status" className="text-sm text-muted">
          {message}
        </p>
      )}
    </form>
  );
}
