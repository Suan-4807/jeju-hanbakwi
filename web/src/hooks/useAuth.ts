"use client";

// 이메일 로그인 상태. 메일로 받은 링크를 누르면 이 화면(/visitors)으로 돌아와 로그인됩니다.
// 토큰은 Supabase 라이브러리가 브라우저에 보관하고, 서버에 물을 때 Authorization 머리글로 보냅니다.
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  /** 로그인 링크를 메일로 보냅니다. 실패하면 오류 글을 돌려줍니다. */
  async function sendLoginLink(email: string, backTo = "/visitors"): Promise<string | null> {
    if (!supabase) return "login-not-ready";
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}${backTo}` },
    });
    return error ? error.message : null;
  }

  async function signOut() {
    await supabase?.auth.signOut();
  }

  return {
    ready: supabase !== null, // 로그인 설정(.env.local)이 있는지
    session,
    email: session?.user.email ?? null,
    token: session?.access_token ?? null,
    sendLoginLink,
    signOut,
  };
}
