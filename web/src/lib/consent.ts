// 개인정보 수집·이용 동의를 이 브라우저에 기억합니다(방침 시행일이 바뀌면 다시 받음).
// 화면 없이 테스트할 수 있게 저장소를 인자로 받는 순수 함수로 둡니다.
import { POLICY_VERSION } from "./privacy";

export const CONSENT_KEY = "jeju-privacy-consent";

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function hasConsent(store: Store | null): boolean {
  try {
    return store?.getItem(CONSENT_KEY) === POLICY_VERSION;
  } catch {
    return false; // 저장소를 못 쓰는 브라우저(사생활 보호 모드 등)에서는 매번 묻습니다
  }
}

export function saveConsent(store: Store | null, agreed: boolean): void {
  try {
    if (agreed) store?.setItem(CONSENT_KEY, POLICY_VERSION);
    else store?.removeItem(CONSENT_KEY);
  } catch {
    /* 못 적어도 이번 화면에서는 체크 상태로 동작합니다 */
  }
}
