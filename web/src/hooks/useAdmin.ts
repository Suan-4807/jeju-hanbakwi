"use client";

// 관리자 화면의 데이터: 관리자 확인, 종류별 목록 · 검색 · 쪽, 저장 · 삭제. 서버 주소는 lib/api.ts 만 부릅니다.
import { useCallback, useEffect, useState } from "react";
import type { AdminResource } from "@/lib/admin";
import { adminCreate, adminDelete, adminList, adminMe, adminUpdate, ApiError, type AdminList } from "@/lib/api";

export const PAGE_SIZE = 20;

export type AdminGate = "checking" | "ok" | "login" | "forbidden" | "error";

/** 토큰이 관리자 것인지 서버에 묻습니다. 401 → 로그인 필요, 403 → 관리자 아님. */
export function useAdminGate(token: string | null, authReady: boolean): AdminGate {
  const [result, setResult] = useState<{ token: string; gate: AdminGate } | null>(null);
  useEffect(() => {
    if (!authReady || !token) return;
    let alive = true;
    adminMe(token)
      .then(() => alive && setResult({ token, gate: "ok" }))
      .catch((e) => {
        if (!alive) return;
        const status = e instanceof ApiError ? e.status : 0;
        setResult({ token, gate: status === 403 ? "forbidden" : status === 401 ? "login" : "error" });
      });
    return () => {
      alive = false;
    };
  }, [token, authReady]);
  if (!token) return "login";
  return result?.token === token ? result.gate : "checking";
}

export function useAdminList(token: string, resource: AdminResource) {
  const [q, setQ] = useState("");
  // 지나온 커서들. 맨 앞(null)은 "처음부터". 다음 = 쌓기, 이전 = 빼기라서 몇 번째 묶음인지도 길이로 압니다.
  const [cursors, setCursors] = useState<(number | null)[]>([null]);
  const cursor = cursors[cursors.length - 1];
  const [data, setData] = useState<AdminList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0); // 올리면 다시 받음(저장 · 삭제 뒤)

  useEffect(() => {
    let alive = true;
    adminList(token, resource, q, cursor, PAGE_SIZE)
      .then((d) => {
        if (!alive) return;
        setData(d);
        setError(null);
      })
      .catch((e) => alive && setError(e instanceof Error ? e.message : "error"));
    return () => {
      alive = false;
    };
  }, [token, resource, q, cursor, version]);

  const search = useCallback((text: string) => {
    setQ(text);
    setCursors([null]);
  }, []);
  const next = useCallback((nextCursor: number) => setCursors((c) => [...c, nextCursor]), []);
  const prev = useCallback(() => setCursors((c) => (c.length > 1 ? c.slice(0, -1) : c)), []);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  /** 저장(새로 만들기 or 고치기). 실패하면 서버가 준 안내 글을 돌려주고, 성공하면 null. */
  const save = useCallback(
    async (editingId: string | null, body: Record<string, unknown>): Promise<string | null> => {
      try {
        if (editingId) await adminUpdate(token, resource, editingId, body);
        else await adminCreate(token, resource, body);
        reload();
        return null;
      } catch (e) {
        return e instanceof Error ? e.message : "error";
      }
    },
    [token, resource, reload],
  );

  const remove = useCallback(
    async (id: string): Promise<string | null> => {
      try {
        await adminDelete(token, resource, id);
        reload();
        return null;
      } catch (e) {
        return e instanceof Error ? e.message : "error";
      }
    },
    [token, resource, reload],
  );

  return { q, group: cursors.length, next, prev, data, error, loading: data === null && error === null, search, save, remove };
}
