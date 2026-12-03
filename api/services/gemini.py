"""Gemini(구글 AI) 를 부르는 작은 통로. 새 패키지 없이 httpx 로 REST 주소를 직접 부릅니다.

키는 api/.env 의 GEMINI_API_KEY 에만 둡니다. 화면(웹 · 앱)은 Gemini 를 직접 부르지 않고 이 서버를 거칩니다.
테스트에서는 deps.get_ai 를 가짜로 바꿔 끼워 진짜 Gemini 를 부르지 않습니다.
"""

import httpx

from config import settings

API_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"


class AIError(Exception):
    """Gemini 를 쓸 수 없을 때(키 없음 · 시간 초과 · 응답 이상). 챗봇은 이때 규칙 답변으로 바꿉니다."""


class GeminiClient:
    def __init__(self, api_key: str, model: str, timeout: float = 20.0):
        self.api_key = api_key
        self.model = model
        self.timeout = timeout

    def generate_json(self, system: str, turns: list[dict]) -> str:
        """turns: [{"role": "user"|"model", "text": "..."}]. JSON 글자를 돌려줍니다."""
        body = {
            "system_instruction": {"parts": [{"text": system}]},
            "contents": [{"role": t["role"], "parts": [{"text": t["text"]}]} for t in turns],
            # JSON 으로만 답하게 하면 화면이 카드로 바꾸기 쉽습니다.
            "generationConfig": {"responseMimeType": "application/json", "temperature": 0.4},
        }
        try:
            r = httpx.post(
                API_URL.format(model=self.model),
                headers={"x-goog-api-key": self.api_key},  # 키는 주소(URL)가 아니라 머리글에 넣습니다
                json=body,
                timeout=self.timeout,
            )
        except httpx.HTTPError as e:
            raise AIError(f"Gemini 에 연결하지 못했습니다: {type(e).__name__}") from e
        if r.status_code != 200:
            raise AIError(f"Gemini 오류 {r.status_code}")
        try:
            return r.json()["candidates"][0]["content"]["parts"][0]["text"]
        except (KeyError, IndexError, ValueError) as e:
            raise AIError("Gemini 응답 모양이 예상과 달라요") from e


def get_ai() -> GeminiClient | None:
    """서버 키로 만든 AI. 키가 없으면 None. (챗봇은 규칙 답변만 합니다)"""
    if not settings.gemini_api_key:
        return None
    return GeminiClient(settings.gemini_api_key, settings.gemini_model)


def get_user_ai_factory():
    """사용자가 보낸 "내 키"로 AI 를 만드는 함수. 키는 이번 요청에만 쓰고 저장하지 않습니다."""
    return lambda key: GeminiClient(key, settings.gemini_model)
