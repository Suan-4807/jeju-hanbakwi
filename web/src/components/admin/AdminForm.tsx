"use client";

// 추가 · 수정 폼. 칸 목록은 lib/admin.ts 의 ADMIN_FIELDS 표에서 만듭니다. 저장 실패는 서버가 준 안내를 그대로 보여 줍니다.
import { useState } from "react";
import { ADMIN_FIELDS, fromForm, missingFields, toForm, type AdminResource, type AdminRow, type Field } from "@/lib/admin";

type Props = {
  resource: AdminResource;
  row: AdminRow | null; // null 이면 새로 만들기
  onCancel: () => void;
  onSave: (body: Record<string, unknown>) => Promise<string | null>;
};

export function AdminForm({ resource, row, onCancel, onSave }: Props) {
  const [values, setValues] = useState(() => toForm(resource, row ?? undefined));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const editing = row !== null;

  const set = (key: string, v: string | boolean) => setValues((cur) => ({ ...cur, [key]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const missing = missingFields(resource, values);
    if (missing.length) {
      setError(`빠지거나 잘못된 칸: ${missing.join(" · ")}`);
      return;
    }
    setSaving(true);
    setError(await onSave(fromForm(resource, values)));
    setSaving(false);
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-line bg-surface p-4">
      <h2 className="text-lg font-extrabold">{editing ? "수정 Edit" : "추가 Add"}</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {ADMIN_FIELDS[resource].map((f) => (
          <FieldInput key={f.key} field={f} value={values[f.key]} locked={editing && f.key === "source_id"} onChange={(v) => set(f.key, v)} />
        ))}
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={saving} className="rounded-full bg-primary px-5 py-2 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-50">
          {saving ? "저장하는 중..." : "저장 Save"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-full border border-line px-5 py-2 text-sm font-bold hover:bg-line/40">
          취소 Cancel
        </button>
      </div>
    </form>
  );
}

function FieldInput({ field, value, locked, onChange }: { field: Field; value: string | boolean; locked: boolean; onChange: (v: string | boolean) => void }) {
  const id = `f-${field.key}`;
  const base = "w-full rounded-lg border border-line bg-white px-3 py-2 disabled:bg-line/40";
  if (field.type === "bool") {
    return (
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} /> {field.label}
      </label>
    );
  }
  return (
    <div className={field.type === "textarea" ? "md:col-span-2" : ""}>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {field.label}
        {field.required && <span className="text-primary"> *</span>}
      </label>
      {field.type === "textarea" ? (
        <textarea id={id} rows={2} value={String(value)} onChange={(e) => onChange(e.target.value)} className={base} />
      ) : field.type === "select" ? (
        <select id={id} value={String(value)} onChange={(e) => onChange(e.target.value)} className={base}>
          {field.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type="text"
          inputMode={field.type === "number" ? "decimal" : undefined}
          value={String(value)}
          disabled={locked}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.hint}
          className={base}
        />
      )}
    </div>
  );
}
