// "내 Gemini 키" 다루기. 키는 이 브라우저(localStorage)에만 두고, 물을 때 머리글로 서버에 보냅니다.
// 서버는 키를 저장하지 않습니다. 공용 PC 에서는 다 쓴 뒤 "키 지우기"를 누르세요.
const STORAGE = "gyuli-ai-key";

/** 앞뒤 공백을 지운 키 */
export function normalizeKey(raw: string) {
  return raw.trim();
}

/** AI Studio 키처럼 보이는지(AIza 로 시작, 30자 이상, 공백 없음). 진짜 되는지는 서버의 key-check 로 확인합니다. */
export function looksLikeKey(raw: string) {
  const k = normalizeKey(raw);
  return k.startsWith("AIza") && k.length >= 30 && k.length <= 200 && !/\s/.test(k);
}

/** 화면에 보여 줄 때는 가립니다: "AIza…abcd" */
export function maskKey(key: string) {
  return key.length <= 8 ? "••••" : `${key.slice(0, 4)}…${key.slice(-4)}`;
}

// 사생활 보호 모드 등에서는 저장소가 막힐 수 있어 try 로 감쌉니다.
export function loadKey(): string | null {
  try {
    return localStorage.getItem(STORAGE);
  } catch {
    return null;
  }
}

export function saveKey(key: string) {
  try {
    localStorage.setItem(STORAGE, normalizeKey(key));
  } catch {
    /* 저장 못 해도 이번 화면에서는 씁니다 */
  }
}

export function clearKey() {
  try {
    localStorage.removeItem(STORAGE);
  } catch {
    /* 무시 */
  }
}
