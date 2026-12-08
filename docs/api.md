# API 명세 — 제주 한 바퀴

웹(Next.js)과 앱(Flutter)이 함께 쓰는 약속입니다. 서버(FastAPI)는 이 문서대로 응답합니다.

- 로컬 주소: `http://localhost:8000` (안드로이드 에뮬레이터에서는 `http://10.0.2.2:8000`)
- 직접 눌러 보기: `http://localhost:8000/docs`
- 모든 응답은 JSON, 오류는 `{ "detail": "설명" }`
- 로그인이 필요한 주소는 `Authorization: Bearer <Supabase 액세스 토큰>` 헤더가 있어야 하고, 없거나 틀리면 `401`

## 자료 모양

### Spot (관광지)

```json
{
  "id": 1,
  "title": "성산일출봉",
  "category": "관광지",
  "area": "동부",
  "address": "제주특별자치도 서귀포시 성산읍 일출로 284-12",
  "lat": 33.4581,
  "lng": 126.9426,
  "image_url": null,
  "image_credit": null,
  "image_source_url": null,
  "overview": "긴 소개 글",
  "one_liner": "한 줄 소개",
  "theme_tags": ["오름", "바다", "사진"],
  "indoor": false
}
```

- `image_url` 은 `null` 일 수 있습니다(화면은 대체 그림을 보여 줍니다). 값이 있으면 항상 `http` 로 시작하는 완성된 주소입니다. 우리 서버에 있는 사진은 요청이 들어온 서버 주소가 앞에 붙어 옵니다(예: `http://localhost:8000/photos/S001.jpg`, 에뮬레이터에서는 `http://10.0.2.2:8000/photos/S001.jpg`).
- `image_credit` 은 사진의 저작자와 라이선스입니다(예: `"홍길동 · CC BY-SA 4.0"`). 값이 있으면 **상세 화면의 사진 아래에 반드시 보여 줍니다.** `image_source_url` 이 있으면 그 글자를 원본 쪽으로 가는 링크로 만듭니다. 둘 다 `null` 일 수 있습니다.
- `category`: 관광지 · 문화시설 · 축제 · 레포츠 · 쇼핑 · 음식점
- `area`: 제주시 · 서귀포시 · 동부 · 서부

### Itinerary (일정)

```json
[
  {
    "day": 1,
    "date": "2026-12-01",
    "weather": "비",
    "items": [
      { "time": "오전", "spot_id": 12, "title": "아쿠아플라넷 제주", "reason": "비가 와도 즐길 수 있는 실내 코스" }
    ]
  }
]
```

- `time`: 오전 · 점심 · 오후 · 저녁
- `date`, `weather` 는 `null` 일 수 있습니다.

## 주소 목록

| 방법 | 주소 | 로그인 | 설명 |
|---|---|---|---|
| GET | `/health` | - | `{ "status": "ok" }` |
| GET | `/status` | - | 무엇이 연결됐는지 (운영 확인용) |
| GET | `/meta` | - | 화면에서 쓰는 선택지 |
| GET | `/spots` | - | 관광지 목록 |
| GET | `/spots/{id}` | - | 관광지 한 곳 (없으면 404) |
| GET | `/weather` | - | 제주시·서귀포시 오늘부터 4일 날씨 |
| POST | `/agent/plan` | - | AI 일정 짜기 |
| GET | `/me` | 필요 | 로그인한 사용자 |
| GET | `/me/favorites` | 필요 | 찜한 관광지 목록 |
| POST | `/me/favorites` | 필요 | 찜 추가 |
| DELETE | `/me/favorites/{spot_id}` | 필요 | 찜 삭제 |
| GET | `/me/trips` | 필요 | 저장한 일정 목록 |
| POST | `/me/trips` | 필요 | 일정 저장 |
| DELETE | `/me/trips/{id}` | 필요 | 일정 삭제 |
| GET | `/visitor/places` | - | 드라마·영화 촬영지 목록 (`?kind=netflix|disney|drama|film`\|drama\|film`) |
| GET | `/visitor/dishes` | - | 제주 음식 목록 |
| GET | `/visitor/dishes/{dish_id}/eateries` | - | 그 음식을 먹을 수 있는 곳 (음식이 없으면 404) |
| GET | `/visitor/eateries` | - | 식당 전체 (화면이 음식마다 겹치지 않게 나눌 때 씀) |
| POST | `/visitor/chat` | 선택 | 하루 챗봇 — 로그인 전 규칙 답, 로그인하면 하루 3번 무료 AI 답, 그다음은 내 키 |
| POST | `/visitor/plan` | 선택 | 촬영지 여행 플래너 — 촬영지 · 제주 음식으로 1~3일 일정 (무료 횟수는 하루와 함께 셈) |
| GET | `/visitor/chat/quota` | 선택 | 오늘 남은 무료 횟수 |
| POST | `/visitor/chat/key-check` | 필요 | 내 Gemini 키가 쓸 수 있는 키인지 확인 |
| GET | `/visitor/reviews` | - | 촬영지 · 음식의 리뷰와 평균 별점 (`?kind=place\|dish&target=<id>`) |
| POST | `/visitor/reviews` | - | 리뷰 남기기 — 로그인 없이 닉네임 · 별점 1~5 · 코멘트 |

### GET /status

배포한 뒤 문제가 생기면 가장 먼저 여는 주소입니다. 키 값은 나오지 않고 "있다/없다"만 나옵니다.

```json
{ "database": "ok", "spots": 68, "ai": "ai", "login": "on", "photos": 55 }
```

- `database`: `ok` 또는 `error`(DB 주소·키가 틀렸거나 테이블이 없음). `error` 면 `spots` 는 `null`.
- `spots`: 관광지 수. `0` 이면 데이터를 아직 넣지 않은 것.
- `ai`: `ai`(AI 키가 있어 AI 로 일정을 짬) 또는 `rule`(키가 없어 규칙으로만 짬).
- `login`: `on` 또는 `off`(Supabase 설정이 비어 있음).
- `photos`: 서버에 들어 있는 사진 수.

### GET /meta

```json
{
  "themes": ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"],
  "areas": ["제주시", "서귀포시", "동부", "서부"],
  "categories": ["관광지", "문화시설", "축제", "레포츠", "쇼핑", "음식점"]
}
```

### GET /spots

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `q` | `폭포` | 이름·한 줄 소개에서 찾기 |
| `theme` | `바다` | 테마 태그 하나 |
| `area` | `동부` | 지역 |
| `category` | `관광지` | 분류 |
| `indoor` | `true` / `false` | 실내 / 실외 |
| `cursor` | `5` | 커서 방식: 앞 응답의 `next_cursor` 를 그대로 보내면 그 다음 묶음. 처음에는 비움. 주면 `page` 는 무시 |
| `page` | `1` | 쪽 번호(1부터). 옛 방식, `cursor` 가 없을 때만 |
| `size` | `20` | 한 번에 받을 개수(1~50, 기본 20) |

응답:

```json
{ "items": [ Spot, ... ], "total": 42, "page": 1, "size": 20, "next_cursor": 20 }
```

**커서 페이징**: 목록은 `id` 순서입니다. `next_cursor` 는 이번 묶음 마지막 항목의 `id` 이고, 더 받을 것이 없으면 `null` 입니다(딱 맞게 끝나면 빈 묶음을 한 번 더 받지 않습니다). 뜻을 풀지 말고 그대로 돌려보내세요. 쪽 번호 방식과 달리 중간에 항목이 지워지거나 더해져도 빠지거나 겹치지 않습니다. 서버는 `size + 1` 개를 받아 더 있는지 알아냅니다.

### GET /weather

```json
{
  "rainy_today": true,
  "message": "오늘 제주는 비 소식이 있어요. 실내 코스를 추천해요.",
  "areas": [
    {
      "area": "제주시",
      "days": [
        { "date": "2026-12-01", "label": "비", "icon": "rain", "temp_min": 8.1, "temp_max": 12.4, "rain_prob": 80 }
      ]
    },
    { "area": "서귀포시", "days": [ ... ] }
  ]
}
```

- `icon`: `sun` · `cloud` · `rain` · `snow` · `fog`
- `days` 는 오늘부터 4일. 날씨 서비스가 응답하지 않으면 `503`.

### POST /agent/plan

요청:

```json
{ "message": "부모님과 2박 3일, 많이 걷지 않는 코스", "days": 2, "companions": "부모님", "start_date": "2026-12-01" }
```

- `message` 필수(1~500자). `days` 1~3(기본 2). `companions`, `start_date` 는 선택.

응답:

```json
{
  "mode": "ai",
  "answer": "짧은 설명 글",
  "itinerary": [ ... Itinerary ... ],
  "sources": [ Spot, ... ]
}
```

- `mode`: `ai`(AI 가 짠 일정) 또는 `rule`(AI 를 쓸 수 없을 때 규칙으로 짠 일정). 화면은 `rule` 일 때 "간단 추천" 표시를 붙입니다.
- `sources` 는 일정에 나온 관광지입니다. 일정의 `spot_id` 는 항상 `sources` 안에 있습니다.
- 하루 안의 항목은 오전 → 점심 → 오후 → 저녁 순으로 옵니다.
- 글에서 말한 관광지는 먼저 넣습니다(규칙 방식은 하루 3곳까지). 다 넣지 못하면 `answer` 에 넣지 못한 곳을 적어 줍니다.

### GET /me

```json
{ "id": "사용자 UUID", "email": "user@example.com" }
```

### 찜

- `GET /me/favorites` → `[ Spot, ... ]` (최근에 찜한 순)
- `POST /me/favorites` 요청 `{ "spot_id": 12 }` → `201` `{ "spot_id": 12 }` (이미 찜했어도 201, 없는 관광지면 404)
- `DELETE /me/favorites/12` → `204` (본문 없음)

### 저장한 일정

- `GET /me/trips` → `[ { "id": 3, "title": "부모님과 제주", "itinerary": [ ... ], "created_at": "2026-12-01T03:00:00+00:00" } ]`
- `POST /me/trips` 요청 `{ "title": "부모님과 제주", "itinerary": [ ... ] }` → `201` 저장된 일정
- `DELETE /me/trips/3` → `204` (내 일정이 아니면 404)

### 관리자 (`/admin/...`)

모든 주소가 로그인(`Authorization: Bearer <토큰>`)이 필요하고, 토큰의 이메일이 `api/.env` 의 `ADMIN_EMAILS` 에 있어야 합니다. 로그인 안 함 `401`, 관리자 아님 `403`. 이메일은 Supabase 가 토큰으로 확인한 값만 믿습니다.
`{resource}` 는 `places`(촬영지) · `dishes`(음식) · `eateries`(식당). 몸(body) 모양은 `/visitor/places` · `/visitor/dishes` · `/visitor/eateries` 의 항목과 같습니다(식당은 `lat` · `lng` 가 더 있음. 둘 다 넣거나 둘 다 비움).

- `GET /admin/me` → `{ "admin": true, "email": "..." }` — 화면이 관리자인지 확인
- `GET /admin/{resource}?q=검색어&cursor=20&size=20` → `{ "items": [...], "next_cursor": 20|null, "total": 17 }` — 이름 · id · 지역 등에서 대소문자 무시 검색. **커서 페이징**(`/spots` 설명 참고): `next_cursor` 를 다음 요청의 `cursor` 로 보내면 이어서 받고 `null` 이면 끝. 검색과 함께 써도 되고 `total` 은 검색에 맞는 전체 개수. `size` 1~100
- `GET /admin/{resource}/{source_id}` → 항목 하나 (`404`)
- `POST /admin/{resource}` → `201` 만든 항목. id 는 영문 소문자 · 숫자 · `-` 2~60자. 이미 있으면 `409`, 입력이 틀리면 `422`
- `PUT /admin/{resource}/{source_id}` → 고친 항목. id 는 바꿀 수 없음(주소의 id 를 씀)
- `DELETE /admin/{resource}/{source_id}` → `204`. 식당이 쓰는 음식은 `409` 로 막음
- 검사: 작품 종류 `netflix|disney|drama|film`, 식당 종류 `restaurant|street|market|shop|stall`, 위도 ±90 · 경도 ±180, 식당의 음식 id 는 DB 에 있는 것만, 음식 맛 분류 `soup|noodle|meat|seafood|snack`
- **AI 도우미** (말로 부탁하면 AI 가 할 일을 만들고, 사람이 확인한 것만 저장). 서버의 `GEMINI_API_KEY` 를 씁니다(머리글 `X-Gemini-Key` 로 내 키를 보내면 그 키로, 저장 안 함). 1분 10번 제한은 하루 챗봇과 같은 문지기를 씁니다.
  - `POST /admin/ai/plan` 요청 `{ "instruction": "고기국수 식당 추가해 줘"(1~1500자) }` → `{ "reply": "...", "proposals": [Proposal] }`. **DB 에는 아무것도 쓰지 않습니다.**
    - Proposal: `{ "op": "create"|"update"|"delete", "resource": "places"|"dishes"|"eateries", "id": "...", "data": {...}, "ok": true, "error": null, "label": "화면에 보일 이름", "changes": [{ "field", "before", "after" }] }` — `ok: false` 면 `error` 에 이유(이미 있는 id · 없는 음식 id · 바뀔 내용 없음 · 식당이 쓰는 음식 삭제 …). 사람이 직접 고칠 때와 같은 검사입니다. 수정의 `data` 는 바뀌는 칸만, `changes` 는 이전 → 이후.
    - 같은 목록에서 먼저 만든 음식은 뒤의 식당이 쓸 수 있습니다(순서가 중요). AI 가 지어낸 칸 이름 · 모양이 틀린 제안은 버립니다. 한 번에 최대 20개.
    - AI 키가 없으면 `503`, AI 호출 · 답 읽기 실패는 `502`.
  - `POST /admin/ai/apply` 요청 `{ "actions": [{ "op", "resource", "id", "data" }](1~20개) }` → `{ "results": [{ "ok", "error", "op", "resource", "id" }] }` — 사람이 고른 것만 보냅니다. 서버가 하나씩 **다시 검사**하며 차례로 저장하고, 하나가 실패해도 나머지는 계속합니다. 지우기는 화면이 처음에 체크해 두지 않습니다.
- `GET /visitor/eateries` · `GET /visitor/dishes/{id}/eateries` 응답의 식당에도 `lat` · `lng`(없으면 null)가 생겼습니다.

### 내 주제: 외국인 여행 준비 (`/visitor/...`)

DB 표는 `supabase/migrations/003_visitor_topic.sql`, 데이터는 `supabase/seed_visitor.sql` 입니다.
모든 글은 한국어와 영어를 함께 줍니다(`..._en`). id 는 화면 데이터와 같은 글자 id(`source_id`)를 씁니다.

- `GET /visitor/places` → `{ "items": [ScenePlace], "total": 17 }`
  - ScenePlace: `source_id, show_ko, show_en, show_kind, title_ko, title_en, title_zh, area, area_en, lat, lng, scene, scene_en, video_youtube_id, image_url, image_credit, image_source_url, image_caption, ferry_ko, ferry_en, ferry_lat, ferry_lng(섬이면 배 타는 곳), source_label, source_url`
- `GET /visitor/dishes` → `{ "items": [Dish], "total": 22 }`
  - Dish: `source_id, name_ko, name_en, name_zh, wrong_translation, roman, about, about_en, pork, other_meat, cooking_wine, vegan, spicy(0~2), allergens[], tastes[], official7, image_url, image_credit, image_source_url, image_note`
- `GET /visitor/dishes/{dish_id}/eateries` → `{ "dish_id": "momguk", "items": [Eatery] }`
  - Eatery: `source_id, name_ko, name_en, kind, area, area_en, note, note_en, source_label, source_url, check_menu(bool — 메뉴 확인 필요)`
  - 판다고 확인된 곳(`dish_ids`)이 먼저, 메뉴 확인이 필요한 곳(`check_menu`)이 뒤에 옵니다.
- `GET /visitor/eateries` → `{ "items": [EateryRow], "total": 41 }` — EateryRow 는 Eatery 에서 `check_menu` 가 음식 id 목록(`[]`)이고 `dish_ids[]` 가 더 있습니다. 웹 지도는 `lat`·`lng` 가 있으면 그 좌표로 식당을 찍습니다.
- `POST /visitor/chat` — 하루 챗봇
  - 요청: `{ "message": "할랄 메뉴 있어?"(1~500자), "history": [{ "role": "user"|"bot", "text": "..." }](최대 10개) }`
  - 응답: `{ "reply": "...", "dish_ids": ["..."], "place_ids": ["..."], "phrase": { "ko": "...", "en": "..." } | null, "source": "ai"|"rule" }`
  - `dish_ids` · `place_ids` 는 DB 에 있는 id 만 최대 4개. 화면은 이미 받은 `/visitor/dishes` · `/places` 데이터로 카드를 그립니다.
  - 서버의 `GEMINI_API_KEY` 가 없거나 Gemini 가 실패하면 낱말로 고르는 규칙 답(`source: "rule"`)을 줍니다. 화면은 Gemini 를 직접 부르지 않습니다.
  - 규칙 답은 상황 낱말(비 · 더위 · 추위 · 아침 · 아이 · 부모님 · 커플 · 혼자 · 가성비 · 노을)을 먼저 보고, "오늘 날씨" 질문이면 서버가 Open-Meteo(무료, 키 없음)에서 제주 날씨를 받아 날씨(비 · 눈 · 더움 · 추움 · 보통)에 맞는 음식 · 장소를 고릅니다(`services/weather.py`, 15분 재사용). 날씨를 못 받으면 "확인할 수 없어요"라고 알리고 대표 추천을 줍니다. 응답 모양은 그대로입니다. 그 밖에 교통 · 택시 질문은 길찾기 탭으로 안내하고, 인사에는 물어볼 수 있는 예를 알려 주며, 음식 이름과 "어디서 먹어요?"를 함께 물으면 그 음식을 파는 식당 이름을 글로 알려 주고, 할랄 · 비건 · 안 매운 음식은 고른 기준을 한 줄로 설명합니다. 규칙 답도 `history` 로 짧은 후속 질문을 이어받습니다: "더 보여 줘 / another"는 앞에 보여 준 카드를 뺀 다음 묶음(같은 묶음이 되풀이되지 않음), "그 식당은?"은 방금 본 음식의 식당 이름, "거기 어떻게 가요?"는 길찾기 안내에 방금 본 장소 카드를 붙입니다. 새 상황 낱말이 있거나 40자가 넘으면 새 질문으로 봅니다. (AI 답은 `history` 를 Gemini 에게 그대로 주므로 원래 기억합니다.)
  - **사용량 제한** (`supabase/migrations/004_chat_usage.sql` 의 `chat_usage` 표에 "누가 · 언제 · 누구 키로"만 적음)
    - 로그인 전(`Authorization` 없음 · 틀린 토큰): AI 를 부르지 않고 규칙 답만.
    - 로그인(`Authorization: Bearer <Supabase 액세스 토큰>`): 하루(한국 시간 자정 기준) 3번까지 서버 키로 AI 답. AI 답을 받았을 때만 셉니다.
    - 무료를 다 쓰면 규칙 답 + `quota.need_key: true`. 머리글 `X-Gemini-Key: <내 키>` 를 보내면 그 키로 AI 답(로그인한 사람만, 키는 저장하지 않음).
    - 같은 IP 가 1분에 10번을 넘게 부르면 `429`.
  - 응답의 `quota`: `{ "logged_in": true, "free_limit": 3, "free_left": 2|null, "own_key": false, "need_key": false, "key_error": false }`
    - `free_left` 는 로그인 전 `null`. `key_error` 는 보낸 내 키로 AI 를 부르지 못했을 때 `true`(키가 틀렸거나 한도 초과).
- `POST /visitor/plan` — 촬영지 여행 플래너 (웹 `/planner`, 앱 'AI 여행 플래너' 탭)
  - 요청: `{ "days": 2(1~3), "message": "부모님과, 많이 안 걷게"(선택, 0~300자) }`
  - 응답: `{ "source": "ai"|"rule", "summary_ko": "...", "summary_en": "...", "days": [PlanDay], "quota": quota }`
  - PlanDay: `{ "day": 1, "items": [{ "time": "morning"|"lunch"|"afternoon"|"dinner", "kind": "place"|"dish", "id": "gapado", "note_ko": "...", "note_en": "..." }] }`
  - `id` 는 DB 의 촬영지(`/visitor/places`) · 음식(`/visitor/dishes`) id 만 옵니다. 화면은 이미 받은 데이터로 카드를 그립니다.
  - 한 촬영지는 일정 전체에서 한 번만 나옵니다. 하루는 가까운 곳끼리 묶습니다(규칙 방식은 섬을 한 바퀴 도는 순서).
  - 사용량 제한 · `X-Gemini-Key` · `Authorization` · 1분 10번 제한은 `/visitor/chat` 과 같고, 하루 무료 3번을 하루와 **함께** 셉니다.
  - 로그인 전 · 무료를 다 씀 · AI 실패 때는 규칙 일정(`source: "rule"`)을 줍니다.
- `GET /visitor/chat/quota` → `quota` 와 같은 모양. 채팅 창을 열 때 남은 횟수를 보여 주는 데 씁니다.
- `POST /visitor/chat/key-check` (로그인 필요, 머리글 `X-Gemini-Key`) → `{ "ok": true|false }`. 내 키를 저장하기 전에 확인합니다. 로그인 안 했으면 `401`, 키가 없으면 `400`. 1분 10번 제한을 함께 셉니다.
- `GET /visitor/reviews?kind=place|dish&target=gapado` → `{ "count": 3, "average": 4.3|null, "items": [Review] }`
  - Review: `{ "id": 12, "nickname": "Mina", "rating": 5, "comment": "...", "created_at": "2026-12-04T..." }` — 새것이 먼저, 최대 20개. `count` · `average` 는 전체 기준.
  - `target` 이 DB 의 촬영지 · 음식 id 가 아니면 `404`.
- `POST /visitor/reviews` — 리뷰 남기기 (로그인 없음, `supabase/migrations/005_reviews.sql` 의 `reviews` 표)
  - 요청: `{ "kind": "place"|"dish", "target": "gapado", "nickname": "Mina"(선택, 0~20자, 비우면 "Traveler"), "rating": 1~5, "comment": "..."(1~500자), "agreed": true }`
  - `agreed` 는 개인정보 수집 · 이용 동의(화면의 체크 칸). `true` 가 아니면 `422`. 동의 내용은 [docs/privacy.md](privacy.md).
  - 응답 `201`: 만든 Review 하나.
  - 서버가 코멘트 · 닉네임의 링크(`http…`, `www.…`)를 지우고 앞뒤 빈칸을 다듬습니다. 다듬은 코멘트가 비면 `422`.
  - 같은 IP 가 10분에 3개를 넘게 쓰면 `429`. IP 는 그대로 적지 않고 해시값만 적습니다(이 제한에만 씀, 응답에 안 나옴).
  - 쓴 사람이 고치거나 지우는 기능은 없습니다(로그인이 없어서). 지울 리뷰는 관리자가 Supabase 대시보드에서 지웁니다.
