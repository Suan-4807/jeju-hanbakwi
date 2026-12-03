// Supabase 는 화면에서 "로그인"에만 씁니다(AGENTS.md). 데이터는 항상 서버(api)에서 받습니다.
// 주소와 공개 키(anon)는 web/.env.local 에 넣습니다. 비어 있으면 null → 화면은 로그인 없이 규칙 답만.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null;
