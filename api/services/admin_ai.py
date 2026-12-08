"""관리자 AI 도우미: "이 식당 추가하고 음식 이름 정리해 줘" 같은 말을 Gemini 가 "할 일 목록"으로 바꿉니다.

두 걸음으로 나눠 사람이 확인한 것만 저장합니다.
1. plan  — AI 가 할 일(등록 · 수정 · 삭제)을 제안 → 서버가 사람이 직접 고칠 때와 같은 검사로 하나씩 점검해
           "되는 것 / 안 되는 것(이유)" 을 돌려줍니다. DB 에는 아무것도 쓰지 않습니다.
2. apply — 사람이 고른 할 일만 다시 검사하면서 차례로 저장합니다. (화면이 보낸 값을 믿지 않고 한 번 더 검사)
AI 가 지어낸 id · 칸 이름 · 틀린 값은 이 검사에서 걸러지고, 지우기는 사람이 직접 눌러야 합니다.
"""

import json

from fastapi import HTTPException

from services import admin
from services.gemini import AIError

MAX_ACTIONS = 20
OPS = {"create", "update", "delete"}

SYSTEM = """You are the data assistant for a Jeju Island (Korea) travel site about K-drama / Netflix / film filming places and local food.
The admin gives an instruction in Korean or English. Turn it into a list of database actions. Reply ONLY with JSON:
{{"reply": string, "actions": [{{"op": "create"|"update"|"delete", "resource": "places"|"dishes"|"eateries", "id": string, "data": object}}]}}

Rules:
- "reply" is 1-3 short Korean sentences: what you will do, what you are unsure about, or a question if the instruction is unclear.
- "id" is the stable key: lowercase English letters, digits and hyphens only (2-60 chars), e.g. "gimnyeong-beach". For update/delete use the id from the CATALOG exactly.
- create: give every required field. Give Korean and English names. Never invent URLs, YouTube ids, photo credits or sources: leave source_label, source_url, image_* and video_youtube_id empty/null unless the admin gave them.
  Give lat/lng only if the admin gave them or you are highly sure (a famous landmark); otherwise null, and say so in "reply". Give lat and lng together or neither.
- update: "data" has ONLY the fields that change. Do not touch anything the admin did not ask about.
- delete: only if the admin clearly asks to remove something. Never delete to "tidy up" unless asked.
- Before creating, check the CATALOG: if the item already exists, update it instead of creating a duplicate.
- Eateries refer to dishes by dish id (dish_ids = confirmed to serve it, check_menu = unsure). Use only dish ids in the CATALOG or dishes you create in the same list.
- Tidy-up requests (typos, missing English names, wrong kind, duplicates) are done with update (and delete for true duplicates when asked).
- At most {max_actions} actions. If you cannot do it, return an empty "actions" and explain in "reply".

FIELDS (name: type; required ones have no default)
{fields}

Allowed values: places.show_kind = netflix|disney|drama|film; eateries.kind = restaurant|street|market|shop|stall; dishes.tastes items = soup|noodle|meat|seafood|snack; dishes.spicy = 0|1|2.

CATALOG (existing rows)
{catalog}
"""


def _fields_text() -> str:
    lines = []
    for name, res in admin.RESOURCES.items():
        parts = []
        for field_name, field in res["model"].model_fields.items():
            kind = str(field.annotation).replace("typing.", "").replace("<class '", "").replace("'>", "")
            parts.append(f"{field_name}: {kind}{' (required)' if field.is_required() else ''}")
        lines.append(f"{name}: " + "; ".join(parts))
    return "\n".join(lines)


def _catalog_text(repo) -> str:
    cat = {
        "places": [
            {"id": p["source_id"], "title_ko": p["title_ko"], "title_en": p["title_en"], "show_ko": p["show_ko"], "kind": p["show_kind"], "area": p.get("area", "")}
            for p in repo.list_scene_places()
        ],
        "dishes": [{"id": d["source_id"], "name_ko": d["name_ko"], "name_en": d["name_en"]} for d in repo.list_dishes()],
        "eateries": [
            {"id": e["source_id"], "name_ko": e["name_ko"], "name_en": e["name_en"], "area": e.get("area", ""), "kind": e["kind"],
             "dish_ids": e["dish_ids"], "has_coords": e.get("lat") is not None}
            for e in repo.list_eateries()
        ],
    }
    return json.dumps(cat, ensure_ascii=False)


def _label(resource: str, row: dict | None, data: dict, fallback: str) -> str:
    """사람이 알아볼 이름: 새로 넣는 이름 → 지금 이름 → id"""
    keys = ("title_ko", "name_ko", "title_en", "name_en")
    for source in (data, row or {}):
        for k in keys:
            if isinstance(source.get(k), str) and source[k].strip():
                return source[k].strip()
    return fallback


def _clean_action(raw) -> dict | None:
    """AI 가 준 한 칸을 {op, resource, id, data} 로 다듬습니다. 모양이 아예 틀리면 None(버림)."""
    if not isinstance(raw, dict):
        return None
    op, resource, rid = raw.get("op"), raw.get("resource"), raw.get("id")
    if op not in OPS or resource not in admin.RESOURCES or not isinstance(rid, str) or not rid.strip():
        return None
    data = raw.get("data") if isinstance(raw.get("data"), dict) else {}
    known = admin.RESOURCES[resource]["model"].model_fields
    # 모르는 칸 이름은 버립니다. id 는 data 가 아니라 위의 id 를 씁니다.
    data = {k: v for k, v in data.items() if k in known and k != "source_id"}
    return {"op": op, "resource": resource, "id": rid.strip(), "data": data}


def _changes(existing: dict, data: dict) -> list[dict]:
    """고칠 칸 중 값이 실제로 달라지는 것만 {field, before, after}."""
    return [{"field": k, "before": existing.get(k), "after": v} for k, v in data.items() if existing.get(k) != v]


def check_action(repo, action: dict, planned_dishes: frozenset[str] = frozenset()) -> dict:
    """한 할 일을 쓰지 않고 검사합니다. → {ok, error, label, changes(수정일 때)}"""
    op, resource, rid, data = action["op"], action["resource"], action["id"], action["data"]
    table = admin.RESOURCES[resource]["table"]
    existing = repo.admin_get(table, rid)
    out = {**action, "ok": True, "error": None, "label": _label(resource, existing, data, rid), "changes": []}
    try:
        if op == "create":
            admin.prepare_create(repo, resource, {**data, "source_id": rid}, planned_dishes)
        elif op == "update":
            if existing is None:
                raise HTTPException(status_code=404, detail="고칠 항목을 찾을 수 없어요. Not found.")
            out["changes"] = _changes(existing, data)
            if not out["changes"]:
                raise HTTPException(status_code=422, detail="바꿀 내용이 없어요(이미 같은 값). Nothing to change.")
            admin.prepare_update(repo, resource, rid, {**existing, **data}, planned_dishes)
        else:
            admin.check_delete(repo, resource, rid)
    except HTTPException as e:
        out["ok"], out["error"] = False, str(e.detail)
    return out


def plan(repo, ai, instruction: str) -> dict:
    """AI 에게 할 일을 받아 검사해서 돌려줍니다(저장 안 함)."""
    if ai is None:
        raise HTTPException(status_code=503, detail="AI 키(GEMINI_API_KEY)가 서버에 없어요. api/.env 에 넣어 주세요. No AI key on the server.")
    system = SYSTEM.format(max_actions=MAX_ACTIONS, fields=_fields_text(), catalog=_catalog_text(repo))
    try:
        parsed = json.loads(ai.generate_json(system, [{"role": "user", "text": instruction}]))
    except AIError as e:
        raise HTTPException(status_code=502, detail=f"AI 를 부르지 못했어요: {e}") from e
    except (ValueError, TypeError):
        raise HTTPException(status_code=502, detail="AI 답을 읽지 못했어요. 다시 시도해 주세요. Bad AI reply.") from None
    if not isinstance(parsed, dict):
        raise HTTPException(status_code=502, detail="AI 답을 읽지 못했어요. 다시 시도해 주세요. Bad AI reply.")

    raw_actions = parsed.get("actions") if isinstance(parsed.get("actions"), list) else []
    actions = [a for a in (_clean_action(r) for r in raw_actions[:MAX_ACTIONS]) if a is not None]
    planned: set[str] = set()
    proposals = []
    for a in actions:
        proposals.append(check_action(repo, a, frozenset(planned)))
        if a["op"] == "create" and a["resource"] == "dishes" and proposals[-1]["ok"]:
            planned.add(a["id"])  # 뒤에 나오는 식당이 이 새 음식을 쓸 수 있게
    reply = parsed.get("reply") if isinstance(parsed.get("reply"), str) else ""
    dropped = len(raw_actions[:MAX_ACTIONS]) - len(actions)
    if dropped:
        reply += f" (모양이 틀린 제안 {dropped}개는 뺐어요.)"
    return {"reply": reply.strip(), "proposals": proposals}


def apply(repo, actions: list[dict]) -> list[dict]:
    """사람이 고른 할 일을 차례로 저장합니다. 하나가 실패해도 나머지는 계속하고, 각각의 결과를 돌려줍니다."""
    results = []
    for raw in actions[:MAX_ACTIONS]:
        a = _clean_action(raw)
        if a is None:
            results.append({"ok": False, "error": "할 일 모양이 틀렸어요. Bad action.", "op": raw.get("op"), "id": raw.get("id")})
            continue
        try:
            if a["op"] == "create":
                admin.create_item(repo, a["resource"], {**a["data"], "source_id": a["id"]})
            elif a["op"] == "update":
                existing = repo.admin_get(admin.RESOURCES[a["resource"]]["table"], a["id"])
                if existing is None:
                    raise HTTPException(status_code=404, detail="고칠 항목을 찾을 수 없어요. Not found.")
                admin.update_item(repo, a["resource"], a["id"], {**existing, **a["data"]})
            else:
                admin.delete_item(repo, a["resource"], a["id"])
            results.append({"ok": True, "error": None, "op": a["op"], "resource": a["resource"], "id": a["id"]})
        except HTTPException as e:
            results.append({"ok": False, "error": str(e.detail), "op": a["op"], "resource": a["resource"], "id": a["id"]})
    return results
