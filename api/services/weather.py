"""오늘 제주 날씨(Open-Meteo, 키 · 가입 없이 무료). 하루 챗봇이 "오늘 날씨에 어울리는 음식" 같은 질문에 답할 때만 씁니다.

실패해도(인터넷 · 서비스 문제) 챗봇이 멈추면 안 되므로 None 을 돌려주고, 부르는 쪽이 "날씨를 못 봤어요" 안내를 합니다.
같은 질문이 몰려도 서비스를 두드리지 않게 15분 동안은 받은 값을 다시 씁니다.
"""

import time

import httpx

URL = "https://api.open-meteo.com/v1/forecast"
JEJU = {"latitude": 33.4996, "longitude": 126.5312}  # 제주시
CACHE_SECONDS = 15 * 60
TIMEOUT_SECONDS = 3.0

_cache: dict = {"at": 0.0, "value": None}


def classify(temp: float, precipitation: float, code: int) -> str:
    """'rain' · 'snow' · 'hot' · 'cold' · 'mild' 중 하나. 날씨 코드는 WMO 표(Open-Meteo 가 씀)입니다."""
    if code in (71, 73, 75, 77, 85, 86):
        return "snow"
    if code in (51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99) or precipitation >= 0.3:
        return "rain"
    if temp >= 27:
        return "hot"
    if temp <= 8:
        return "cold"
    return "mild"


def fetch_jeju_weather() -> dict | None:
    """{"temp": 섭씨, "kind": classify 결과} 또는 못 받으면 None."""
    now = time.time()
    if _cache["value"] is not None and now - _cache["at"] < CACHE_SECONDS:
        return _cache["value"]
    try:
        res = httpx.get(
            URL,
            params={**JEJU, "current": "temperature_2m,precipitation,weather_code", "timezone": "Asia/Seoul"},
            timeout=TIMEOUT_SECONDS,
        )
        res.raise_for_status()
        cur = res.json()["current"]
        temp = float(cur["temperature_2m"])
        value = {"temp": round(temp), "kind": classify(temp, float(cur["precipitation"]), int(cur["weather_code"]))}
    except (httpx.HTTPError, KeyError, ValueError, TypeError):
        return None
    _cache.update(at=now, value=value)
    return value
