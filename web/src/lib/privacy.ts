// 개인정보 처리방침 · 동의 문구. docs/privacy.md 와 같은 내용입니다. 고칠 때는 둘을 함께 고치고 POLICY_VERSION 을 바꿉니다.
export const POLICY_VERSION = "2026-12-04";

export const CONSENT = {
  "label": {
    "ko": "개인정보 수집·이용에 동의합니다 (필수)",
    "en": "I agree to the collection and use of my personal data (required)"
  },
  "brief": {
    "ko": "수집 항목: 닉네임 · 별점 · 코멘트(리뷰) / 이메일(로그인). 목적: 리뷰 표시 · 로그인 확인. 보관: 삭제 요청 또는 서비스 종료 때까지. 동의를 거부할 수 있으며, 거부하면 리뷰 쓰기와 로그인 기능을 쓸 수 없어요.",
    "en": "Collected: nickname, rating, comment (reviews) / email (login). Purpose: show reviews, verify login. Kept until you ask to delete or the service ends. You may refuse; then you cannot post reviews or log in."
  }
} as const;

export type PolicySection = { title: { ko: string; en: string }; ko: string[]; en: string[] };

export const POLICY: PolicySection[] = [
  {
    "title": {
      "ko": "1. 수집하는 항목 · 목적 · 보관 기간",
      "en": "1. What we collect, why, and how long"
    },
    "ko": [
      "리뷰 남기기(로그인 없음): 닉네임(선택), 별점, 코멘트 → 여행자 리뷰를 화면에 보여 주기 위해 → 삭제를 요청하거나 서비스가 끝날 때까지. 접속 IP 는 그대로 저장하지 않고 해시값만 남기며, 도배 막기(10분에 3개)에만 씁니다.",
      "이메일 로그인(하루 챗봇): 이메일 주소 → 로그인 확인과 하루 AI 답의 무료 횟수(하루 3번) 세기 → 삭제를 요청하거나 서비스가 끝날 때까지. 사용 기록은 '누가 · 언제 · 누구 키로'만 남기고, 질문 글과 답은 저장하지 않습니다.",
      "구글 로그인(찜 · 내 여행): 구글 계정의 이메일(과 이름) → 로그인 확인, 찜과 저장한 일정을 내 계정에 묶기 → 삭제를 요청하거나 서비스가 끝날 때까지.",
      "내 Gemini 키(선택): 내 기기(웹: 브라우저, 앱: 보안 저장소)에만 두고, 하루에게 물을 때만 서버로 보냅니다. 서버는 저장하지도 로그에 남기지도 않습니다."
    ],
    "en": [
      "Reviews (no login): nickname (optional), star rating, comment → to show traveler reviews → until you ask us to delete it or the service ends. We never store your raw IP, only a hash used to stop spam (3 reviews per 10 minutes).",
      "Email login (Haru chatbot): email address → to verify login and count the free AI answers (3 per day) → until you ask us to delete it or the service ends. Usage records hold only who, when and whose key; your questions and answers are not stored.",
      "Google login (favorites, My Trips): Google account email (and name) → to verify login and tie favorites and saved plans to your account → until you ask us to delete it or the service ends.",
      "Your own Gemini key (optional): kept only on your device (web: browser, app: secure storage) and sent to the server only when you ask Haru. The server neither stores nor logs it."
    ]
  },
  {
    "title": {
      "ko": "2. 제3자에게 맡기는 일 (처리 위탁)",
      "en": "2. Services that process data for us"
    },
    "ko": [
      "Supabase: 데이터베이스 보관, 로그인 처리",
      "Vercel: 웹과 서버 운영(호스팅)",
      "Google: 하루의 AI 답(Gemini) 만들기, 구글 로그인. 질문 글이 AI 에 전달됩니다. 이름이나 연락처 같은 개인정보는 질문에 적지 마세요."
    ],
    "en": [
      "Supabase: database storage and login",
      "Vercel: hosting of the web app and server",
      "Google: Haru's AI answers (Gemini) and Google login. Your question text is sent to the AI, so please do not write names or contact details in it."
    ]
  },
  {
    "title": {
      "ko": "3. 동의하지 않을 때",
      "en": "3. If you do not agree"
    },
    "ko": [
      "동의는 거부할 수 있습니다. 동의하지 않으면 리뷰 쓰기와 로그인이 필요한 기능(하루의 AI 답 · 찜 · 내 여행)만 쓸 수 없고, 촬영지 · 맛집 지도 보기, 하루의 간단 답은 그대로 쓸 수 있습니다."
    ],
    "en": [
      "You may refuse. If you do, you cannot post reviews or use login features (Haru's AI answers, favorites, My Trips). Browsing film locations, the food map and Haru's simple answers still work."
    ]
  },
  {
    "title": {
      "ko": "4. 내 권리와 삭제 방법",
      "en": "4. Your rights and how to delete"
    },
    "ko": [
      "언제든 내 정보를 보여 달라, 고쳐 달라, 지워 달라고 요청할 수 있습니다. 아래 연락처로 닉네임과 리뷰 내용(또는 로그인 이메일)을 알려 주세요. 확인한 뒤 지웁니다.",
      "지운 정보는 복구할 수 없는 방법으로 파기하며, DB 백업은 정해진 기간이 지나면 함께 사라집니다."
    ],
    "en": [
      "You can ask to see, correct or delete your data at any time. Email the contact below with your nickname and review text (or your login email); we delete it after checking.",
      "Deleted data is destroyed so that it cannot be recovered; database backups expire on their own schedule."
    ]
  },
  {
    "title": {
      "ko": "5. 안전하게 지키기",
      "en": "5. How we protect it"
    },
    "ko": [
      "비밀 키는 서버에만 두고, 화면은 서버를 거쳐서만 DB 에 닿습니다. 연결은 암호화(HTTPS)됩니다. 리뷰 쓴 사람의 IP 는 해시로만 보관합니다."
    ],
    "en": [
      "Secret keys stay on the server and screens reach the database only through it. Connections use HTTPS. Reviewers' IPs are kept only as hashes."
    ]
  },
  {
    "title": {
      "ko": "6. 어린이",
      "en": "6. Children"
    },
    "ko": [
      "만 14세 미만은 이 서비스에 로그인하거나 리뷰를 남길 수 없습니다. (보호자의 동의 절차가 아직 없습니다.)"
    ],
    "en": [
      "Children under 14 may not log in or post reviews. (There is no guardian-consent process yet.)"
    ]
  },
  {
    "title": {
      "ko": "7. 문의 · 개인정보 보호 책임자",
      "en": "7. Contact"
    },
    "ko": [
      "[개인정보 보호 책임자 연락처 이메일 — 운영자가 채웁니다]"
    ],
    "en": [
      "[Privacy contact email — to be filled in by the operator]"
    ]
  },
  {
    "title": {
      "ko": "8. 바뀔 때",
      "en": "8. Changes"
    },
    "ko": [
      "이 방침이 바뀌면 이 화면에 먼저 알립니다. 시행일: 2026-12-04"
    ],
    "en": [
      "If this policy changes, we will post it here first. Effective: 2026-12-04"
    ]
  }
];
