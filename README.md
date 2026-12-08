# 제주 한 바퀴 — 외국인 여행 준비 Plan Your Jeju Trip

**제주를 처음 찾는 외국인 여행자**를 위한 웹 · 앱 서비스입니다.
드라마 · 영화 속 제주 촬영지를 찾고, 맛집 지도에서 제주 음식을 고르고, 돌하르방 챗봇 **하루**에게 묻고, 직접 다녀온 뒤 **찐리뷰**를 남길 수 있습니다.
화면은 고른 언어(English · 中文 · 日本語)가 먼저, 한국어가 아래에 함께 나옵니다.

> 강사 원본([lsy3709/jeju-hanbakwi](https://github.com/lsy3709/jeju-hanbakwi))의 "제주 한 바퀴 AI 여행 플래너" 위에 **내 주제(외국인 여행 준비)** 를 더한 프로젝트입니다. 작업 브랜치는 `my-jeju` 입니다.

## 목차

1. [제출물 — 영상 · 포트폴리오 · 배포 주소 · QR](#제출물--영상--포트폴리오--배포-주소--qr)
2. [주요 기능](#주요-기능)
3. [구조](#구조)
4. [지키는 규칙](#지키는-규칙)
5. [다시 실행하기 — 튜토리얼](#다시-실행하기--튜토리얼)
6. [배포 다시 하기](#배포-다시-하기)
7. [막힐 때](#막힐-때)
8. [문서](#문서)

## 제출물 — 영상 · 포트폴리오 · 배포 주소 · QR

파일은 [portfolio/](portfolio) 폴더에 둡니다.

| 번호 | 무엇 | 어디 |
|---|---|---|
| 1 | 기능 구현 · 소개 영상 | [portfolio/jeju_intro.mp4](portfolio/jeju_intro.mp4) (1분 53초, 한국어 합성 음성 나레이션 · 웹/앱 실제 화면 캡처) |
| 2 | 포트폴리오 (PDF 19쪽) | [portfolio/jeju_portfolio.pdf](portfolio/jeju_portfolio.pdf) |
| 3 | Vercel 배포 주소와 QR 코드 | 웹 <https://jeju-hanbakwi-git-my-jeju-suan-han.vercel.app/visitors> · 서버 <https://jeju-hanbakwi-api-topaz.vercel.app/docs> · [QR 그림](portfolio/qr_web.png) |
| 4 | 포트폴리오 pptx (16:9, 33장) | [portfolio/jeju_portfolio.pptx](portfolio/jeju_portfolio.pptx) |
| 5 | GitHub 코드 | <https://github.com/Suan-4807/jeju-hanbakwi> (브랜치 `my-jeju`) |

<img src="portfolio/qr_web.png" alt="배포한 웹(외국인 여행 준비 화면)으로 가는 QR 코드" width="180">

QR 을 휴대폰 카메라로 찍으면 웹이 열립니다.

- 웹 주소는 `my-jeju` 브랜치의 배포 주소입니다. 이 브랜치에 푸시하면 Vercel 이 자동으로 다시 배포합니다.
- 서버 주소의 리뷰 기능은 Supabase 에 `005_reviews.sql` 을 실행한 뒤부터 동작합니다.

## 주요 기능

| 기능 | 설명 | 웹 | 앱 |
|---|---|---|---|
| 언어 고르기 | English · 中文 · 日本語 — 고른 언어가 먼저, 한국어는 아래에 작게 | ✅ | ✅ |
| 드라마 · 영화 속 제주 | 촬영지 25곳(넷플릭스 · 디즈니+ · 드라마 · 영화)을 지도와 카드로. 누르면 상세(사진 · 작품 · 주소 · 근처 식당) | ✅ | ✅ |
| 맛집 지도 Food Map | 제주 음식 22가지와 식당 41곳. 음식을 누르면 파는 식당이 지도에 | ✅ | ✅ |
| 챗봇 하루 🗿 | 돌하르방 하루에게 질문. 비 오는 날 · 아이와 · 노을 · 부모님 같은 주제는 규칙으로 바로 답하고, 키가 있으면 AI(Gemini)가 답함 | ✅ | ✅ |
| 찐리뷰 | 촬영지 · 음식 상세 아래에 별점 1~5 · 닉네임(선택) · 코멘트. 로그인 없이 쓰고, 링크는 지우고, 같은 곳에서 10분에 3개까지 | ✅ | ✅ |
| AI 여행 플래너 | 날씨와 취향에 맞춰 일정 짜기 (강사 원본 기능) | ✅ | ✅ |
| 구글 로그인 · 찜 · 내 여행 | 로그인한 사람만 (강사 원본 기능) | ✅ | ✅ |

## 구조

웹과 앱이 **같은 서버, 같은 DB** 를 씁니다.

```
[web  Next.js] ─┐                     ┌─ Supabase (PostgreSQL · 구글 로그인)
                ├─→ [api  FastAPI] ───┼─ Gemini (하루 · AI 일정)
[app  Flutter] ─┘                     └─ Open-Meteo (날씨)
```

| 폴더 | 내용 |
|---|---|
| `web/` | 웹 화면 (Next.js 16, Tailwind). 내 주제 화면은 `web/src/app/visitors/` |
| `app/` | 앱 화면 (Flutter). 내 주제 화면은 `app/lib/screens/visitor/` |
| `api/` | 서버 (FastAPI) · 테스트. 내 주제 주소는 `api/routers/visitor.py` (`/visitor/...`) |
| `supabase/` | DB 테이블 정의(`migrations/001~005`)와 내 주제 데이터(`seed_visitor.sql`) |
| `dev/` | Docker 로 띄우는 로컬 DB (Supabase 없이 연습할 때) |
| `docs/` | 문서 (아래 "문서" 표) |
| `portfolio/` | 제출물 (PPT · 영상 · QR) |

## 지키는 규칙

1. 화면(web, app)은 DB · AI · 외부 API 를 직접 부르지 않고 **반드시 서버(api)를 거칩니다.** 로그인만 예외(Supabase 구글 로그인).
2. **비밀 키는 `api/.env` 에만** 둡니다. `.env`, `.env.local`, `env.json` 은 git 에 올리지 않고, 새 변수는 `*.example` 파일에 **이름만** 적습니다.
3. 리뷰의 도배 막기(링크 지우기 · 10분 3개)는 서버가 합니다. 접속 IP 는 그대로 저장하지 않고 해시만 남깁니다.
4. 자세한 규칙은 [AGENTS.md](AGENTS.md).

## 다시 실행하기 — 튜토리얼

다음에 이 프로젝트를 다시 열었을 때 이 순서대로 하면 됩니다.

### 0. 준비물 (한 번만)

| 도구 | 버전 | 확인 명령 |
|---|---|---|
| Git | 아무거나 | `git --version` |
| Node.js | 22 이상 | `node -v` |
| Python | 3.12 이상 | `python --version` |
| Flutter | 3.35 이상 (앱을 켤 때만) | `flutter --version` |
| Docker Desktop | 로컬 DB 를 쓸 때만 | `docker --version` |
| Android Studio | 에뮬레이터를 쓸 때만 | Device Manager 에 에뮬레이터 하나 |

폴더는 `C:\work\jeju\jeju-hanbakwi` 처럼 **영문 경로**에 둡니다.

```powershell
git clone https://github.com/Suan-4807/jeju-hanbakwi.git
cd jeju-hanbakwi
git checkout my-jeju
```

### 1. 비밀 값 파일 만들기 (한 번만)

예시 파일을 복사한 뒤, **값은 직접** 채웁니다. 키는 채팅 · 문서 · 커밋에 적지 않습니다.

| 파일 | 만드는 방법 | 들어가는 이름 |
|---|---|---|
| `api/.env` | `copy api\.env.example api\.env` | `SUPABASE_URL` · `SUPABASE_SERVICE_ROLE_KEY` · `GEMINI_API_KEY`(없어도 됨) · `GEMINI_MODEL` · `ALLOWED_ORIGINS` |
| `web/.env.local` | `copy web\.env.local.example web\.env.local` | `NEXT_PUBLIC_API_URL` · `NEXT_PUBLIC_SUPABASE_URL` · `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| `app/env.json` | `copy app\env.example.json app\env.json` | `API_URL` · `WEB_URL` · `SUPABASE_URL` · `SUPABASE_ANON_KEY` |

- `GEMINI_API_KEY` 가 없으면 하루는 규칙 답(비 오는 날 · 아이와 · 노을 · 부모님 등)만 합니다.
- 로컬 Docker DB 를 쓸 때는 `api/.env` 의 `SUPABASE_URL` 을 `http://localhost:54321` 로 둡니다(`dev/docker-compose.yml` 의 게이트웨이 주소).

### 2. DB 준비 — 둘 중 하나

**A. Supabase (배포와 같은 DB)** — Supabase 대시보드 > SQL Editor 에서 아래를 **순서대로** 한 번씩 실행합니다.

1. `supabase/migrations/001_init.sql`
2. `supabase/migrations/002_image_credit.sql`
3. `supabase/migrations/003_visitor_topic.sql`
4. `supabase/migrations/004_chat_usage.sql`
5. `supabase/migrations/005_reviews.sql`
6. `supabase/seed_visitor.sql` (촬영지 25곳 · 음식 22가지 · 식당 41곳 — 여러 번 실행해도 안전)

**B. 로컬 Docker DB (연습용)** — Docker Desktop 을 켠 뒤:

```powershell
docker compose -f dev/docker-compose.yml up -d
```

- 처음 켤 때 `001~005` 가 자동으로 실행됩니다(빈 DB 일 때만). 주소는 `http://localhost:54321`.
- 내 주제 데이터 넣기:

```powershell
Get-Content supabase/seed_visitor.sql | docker compose -f dev/docker-compose.yml exec -T db psql -U postgres -q
```

- 이미 쓰던 DB 에 새 마이그레이션(예: `005`)만 더할 때도 같은 방법으로 그 파일을 넣습니다.

### 3. 서버 (api) — `http://localhost:8000`

```powershell
cd api
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn main:app --reload
```

- `http://localhost:8000/docs` 에서 주소를 직접 눌러 볼 수 있습니다.
- 테스트: `pytest` (모두 통과해야 합니다).
- 두 번째부터는 `cd api` → `.venv\Scripts\activate` → `uvicorn main:app --reload` 만.

### 4. 웹 (web) — `http://localhost:3000`

**서버(3번)를 먼저 켜 둡니다.** 새 터미널에서:

```powershell
cd web
npm install
npm run dev
```

- 내 주제 화면: `http://localhost:3000/visitors`
- 검사: `npm run lint` · `npx tsc --noEmit` · `npm test` · `npm run build`
- `npm run build` 뒤에 `npm run dev` 화면 색이 이상하면 `web/.next` 폴더를 지우고 다시 켭니다.

### 5. 앱 (app)

**서버(3번)를 먼저 켜 둡니다.** 앱은 서버가 없으면 "서버에 연결할 수 없어요"만 보여 줍니다.

```powershell
cd app
flutter pub get
flutter emulators                       # 만들어 둔 에뮬레이터 이름 보기
flutter emulators --launch <이름>       # 켜기
flutter devices                         # emulator-5554 가 보이면 켜진 것
flutter run -d emulator-5554 --dart-define-from-file=env.json
```

- 크롬으로 빠르게 보기: `flutter run -d chrome --dart-define-from-file=env.json`
- `API_URL` 이 `http://10.0.2.2:8000` 이면 에뮬레이터 안에서 내 PC 의 서버를 부릅니다. 배포 서버를 쓰려면 `https://jeju-hanbakwi-api-topaz.vercel.app` 로 바꿉니다.
- 실행 중에 코드를 고치면 터미널에서 `r`(다시 그리기) 또는 `R`(처음부터).
- 검사: `flutter analyze` · `flutter test`

### 6. VS Code 로 한 번에

VS Code 에서 저장소 폴더를 열고 `Ctrl+Shift+P` → `Tasks: Run Task`:

| 작업 | 하는 일 |
|---|---|
| 서버 + 웹 함께 실행 | 서버(8000)와 웹(3000)을 터미널 두 개에 띄움 |
| 검사: 서버 테스트 (pytest) | 서버 테스트 |
| 검사: 웹 (lint · 타입 · 테스트) | 웹 검사 |

### 한 줄로 켜고 끄기 (Windows)

설치(0~5번 중 1·2·3·4번)를 한 번 끝냈다면, 저장소 폴더에서 PowerShell 로:

```powershell
.\start.cmd
```

```powershell
.\stop.cmd
```

- `start.cmd`: Docker Desktop → 로컬 DB → 서버(8000) → 웹(3000) 순서로 켜고, 뜰 때까지 기다린 뒤 주소를 알려 줍니다. 이미 켜진 것은 건너뜁니다. 로그는 `.run/` 폴더에 쌓입니다.
- `stop.cmd`: 웹 · 서버를 끄고 DB 를 멈춥니다(데이터는 남음). DB 는 두고 싶으면 `.\stop.cmd -KeepDb`.
- 폴더에서 `start.cmd` 를 더블클릭해도 됩니다. 앱(Flutter)은 아래 5번대로 따로 켭니다.

### 매일 다시 켜는 순서 (요약)

1. (로컬 DB 를 쓰면) Docker Desktop 켜기 → `docker compose -f dev/docker-compose.yml up -d`
2. 서버: `cd api` → `.venv\Scripts\activate` → `uvicorn main:app --reload`
3. 웹: `cd web` → `npm run dev` → `http://localhost:3000/visitors`
4. 앱: 에뮬레이터 켜기 → `cd app` → `flutter run --dart-define-from-file=env.json`

## 배포 다시 하기

| 무엇 | 방법 |
|---|---|
| 웹 | `my-jeju` 브랜치에 푸시하면 Vercel 프로젝트 `jeju-hanbakwi` 가 자동 배포. 환경 변수는 `NEXT_PUBLIC_API_URL` 하나 |
| 서버 | `cd api` → `vercel --prod --yes` (Vercel 프로젝트 `jeju-hanbakwi-api`). `.vercelignore` 가 `.env` · `.venv` · 테스트를 빼 줍니다. 환경 변수는 Vercel 대시보드에서 이름별로 넣음 |
| DB | 새 마이그레이션 SQL 을 Supabase SQL Editor 에서 실행 |
| 앱 | `cd app` → `flutter build apk` → `app/build/app/outputs/flutter-apk/` 의 apk |

자세한 순서는 [배포 안내](docs/deploy.md).

## 막힐 때

| 증상 | 원인과 해결 |
|---|---|
| 화면에 "서버에 연결할 수 없어요" | 서버(3번)가 꺼져 있음. 로컬 DB 를 쓰면 Docker 도 켜져 있어야 함 |
| 서버 오류 500 | DB 에 테이블이 없음 → 마이그레이션 `001~005` 실행 확인 |
| 하루가 "잘 모르겠어요"만 답함 | `GEMINI_API_KEY` 가 없음. 규칙 주제(비 오는 날 · 아이와 · 노을 · 부모님)로 물어보거나 키를 `api/.env`(배포는 Vercel 환경 변수)에 넣음 |
| 리뷰를 못 남김 | 10분에 3개까지. 링크만 적으면 지워져서 빈 글이 됨 |
| 새로 만든 서버 주소가 404 | `uvicorn --reload` 가 못 따라감 → 서버를 껐다 켬 |
| 에뮬레이터가 바로 꺼짐 | `emulator -avd <이름> -no-snapshot -gpu swiftshader_indirect` 로 새로 부팅 |

## 문서

| 문서 | 내용 |
|---|---|
| [구조와 설계](docs/architecture.md) | 층 나누기, 자료가 흐르는 길, 테스트 전략 |
| [API 명세](docs/api.md) | 서버 주소와 응답 모양 (`/visitor/...` 포함) |
| [화면 · 디자인 기준](docs/design.md) | 디자인 토큰, 화면 구성 |
| [배포 안내](docs/deploy.md) | Supabase + Vercel 무료 등급에 올리는 순서 |
| [운영과 수정](docs/operations.md) | "이걸 바꾸려면 어디를", 사고 대응 |
| [개인정보 처리방침 · 동의서](docs/privacy.md) | 수집 항목 · 목적 · 보관 · 위탁 · 권리와 동의 받는 곳 (웹 `/privacy`, 앱 설정에도 있음) |
| [스토어 올리기](docs/store-release.md) | 구글 플레이 · 앱 스토어 가입 조건 · 비용 · 업로드 조건과 단계별 튜토리얼 |
| [체크리스트](docs/CHECKLIST.md) | 무엇을 확인했고 무엇이 남았는지 |
| [일차별 브랜치](docs/steps.md) | 강사 원본의 `step-1` ~ `step-6` |
| [사진 출처](docs/photo-credits.md) | 사진의 저작자와 라이선스 |

## 쓰는 외부 서비스 (모두 무료 등급)

Supabase · Vercel · Google Gemini · Open-Meteo · OpenStreetMap · 한국관광공사 TourAPI · 위키미디어 공용(사진)
