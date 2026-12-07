"use client";

// 한 종류(촬영지 · 음식 · 맛집)의 목록 · 검색 · 쪽 넘기기 · 추가 · 수정 · 삭제.
import { useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { PAGE_SIZE, useAdminList } from "@/hooks/useAdmin";
import { ADMIN_TABS, type AdminResource, type AdminRow } from "@/lib/admin";
import { AdminForm } from "./AdminForm";

export function AdminTable({ token, resource }: { token: string; resource: AdminResource }) {
  const list = useAdminList(token, resource);
  const tab = ADMIN_TABS.find((t) => t.resource === resource)!;
  const [text, setText] = useState("");
  const [editing, setEditing] = useState<AdminRow | "new" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const total = list.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  async function onDelete(row: AdminRow) {
    if (!window.confirm(`"${String(row[tab.primary])}" 을(를) 지울까요? 되돌릴 수 없어요. Delete this item? This cannot be undone.`)) return;
    setNotice((await list.remove(row.source_id)) ?? "지웠어요. Deleted.");
  }

  if (editing) {
    return (
      <AdminForm
        resource={resource}
        row={editing === "new" ? null : editing}
        onCancel={() => setEditing(null)}
        onSave={async (body) => {
          const error = await list.save(editing === "new" ? null : editing.source_id, body);
          if (!error) {
            setEditing(null);
            setNotice("저장했어요. Saved.");
          }
          return error;
        }}
      />
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <form
          role="search"
          className="flex flex-1 items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            list.search(text);
          }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`검색: ${tab.searchHint}`}
            aria-label="검색 Search"
            className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2"
          />
          <button type="submit" className="flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-2 text-sm font-bold hover:bg-line/40">
            <Search size={14} aria-hidden="true" /> 검색
          </button>
        </form>
        <button
          type="button"
          onClick={() => {
            setNotice(null);
            setEditing("new");
          }}
          className="flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primary-dark"
        >
          <Plus size={14} aria-hidden="true" /> 추가
        </button>
      </div>

      {notice && (
        <p role="status" className="rounded-lg bg-line/40 px-3 py-2 text-sm">
          {notice}
        </p>
      )}
      {list.error && (
        <p role="alert" className="rounded-lg border border-line bg-surface p-3 text-sm">
          불러오지 못했어요: {list.error}
        </p>
      )}
      {list.loading && (
        <p role="status" className="py-6 text-muted">
          불러오는 중이에요...
        </p>
      )}
      {list.data && list.data.items.length === 0 && <p className="py-6 text-muted">{list.q ? "검색 결과가 없어요." : "아직 없어요. 추가해 보세요."}</p>}

      {list.data && list.data.items.length > 0 && (
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
          {list.data.items.map((row) => (
            <li key={row.source_id} className="flex items-center gap-3 px-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{String(row[tab.primary] ?? "")}</p>
                <p className="truncate text-sm text-muted">
                  {String(row[tab.secondary] ?? "")} · {row.source_id}
                  {resource === "eateries" && (row.lat === null || row.lat === undefined) ? " · 좌표 없음" : ""}
                </p>
              </div>
              <button
                type="button"
                aria-label={`${String(row[tab.primary])} 수정 Edit`}
                onClick={() => {
                  setNotice(null);
                  setEditing(row);
                }}
                className="rounded-full p-2 hover:bg-line/40"
              >
                <Pencil size={16} aria-hidden="true" />
              </button>
              <button type="button" aria-label={`${String(row[tab.primary])} 삭제 Delete`} onClick={() => onDelete(row)} className="rounded-full p-2 text-red-600 hover:bg-red-50">
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between text-sm text-muted">
        <span>전체 {total}개</span>
        <span className="flex items-center gap-2">
          <button type="button" disabled={list.page <= 1} onClick={() => list.setPage(list.page - 1)} className="rounded-full border border-line px-3 py-1 disabled:opacity-40">
            이전
          </button>
          {list.page} / {pages}
          <button type="button" disabled={list.page >= pages} onClick={() => list.setPage(list.page + 1)} className="rounded-full border border-line px-3 py-1 disabled:opacity-40">
            다음
          </button>
        </span>
      </div>
    </section>
  );
}
