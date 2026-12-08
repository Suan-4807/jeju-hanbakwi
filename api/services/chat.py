"""하루 챗봇의 "일": DB 에 있는 촬영지 · 음식으로만 답합니다.

1. DB 의 음식 · 촬영지를 짧은 목록(카탈로그)으로 만들어 Gemini 에게 줍니다.
2. Gemini 는 답 글과 함께 고른 id 만 돌려줍니다(JSON).
3. 목록에 없는 id 는 버립니다. AI 가 지어낸 장소 · 음식은 화면에 나가지 않습니다.
4. 키가 없거나 Gemini 가 실패하면 낱말을 보고 고르는 규칙 답변으로 바꿉니다(서비스는 멈추지 않음).
"""

import json
import re

from services.gemini import AIError
from services.weather import fetch_jeju_weather

MAX_CARDS = 4

SYSTEM = """You are "Haru (하루)", a friendly Jeju dol hareubang (stone grandpa statue) mascot who helps foreign travelers prepare a trip to Jeju Island, Korea.
Answer in the same language the traveler writes in (English, Korean, Chinese, Japanese ...). Keep it short: at most 4 sentences.
You may ONLY recommend dishes and filming locations from the CATALOG below, by their "id". Never invent places, dishes or restaurants.
If nothing in the catalog fits, say so honestly and suggest a related item from the catalog if any.
Diet rules: "halal" means pork=false, other_meat=false, cooking_wine=false. "vegan" means vegan=true. Spicy is 0 (none) to 2.
For directions, mention that islands (ferry field) need a ferry, and that the Directions tab gives taxi cards and map links.
If a Korean sentence would help (to show to restaurant staff or a taxi driver), put it in "phrase".
Reply ONLY with JSON: {"reply": string, "dish_ids": [id...], "place_ids": [id...], "phrase": {"ko": string, "en": string} or null}

CATALOG
"""


def catalog(repo) -> dict:
    """AI 에게 줄 짧은 목록. 필요한 필드만 넣어 토큰을 아낍니다."""
    dishes = [
        {
            "id": d["source_id"], "ko": d["name_ko"], "en": d["name_en"],
            "pork": d.get("pork", False), "other_meat": d.get("other_meat", False),
            "cooking_wine": d.get("cooking_wine", False), "vegan": d.get("vegan", False),
            "spicy": d.get("spicy", 0), "allergens": d.get("allergens", []), "tastes": d.get("tastes", []),
        }
        for d in repo.list_dishes()
    ]
    places = [
        {
            "id": p["source_id"], "ko": p["title_ko"], "en": p["title_en"], "show": p["show_en"],
            "show_ko": p["show_ko"], "kind": p["show_kind"], "area": p.get("area_en", ""),
            "ferry": p.get("ferry_en") or None,
        }
        for p in repo.list_scene_places()
    ]
    return {"dishes": dishes, "places": places}


def _keep_known(ids, known: set[str]) -> list[str]:
    """AI 가 준 id 중 DB 에 있는 것만, 겹치지 않게, 최대 MAX_CARDS 개."""
    out: list[str] = []
    for i in ids if isinstance(ids, list) else []:
        if isinstance(i, str) and i in known and i not in out:
            out.append(i)
    return out[:MAX_CARDS]


def parse_ai_answer(text: str, dish_ids: set[str], place_ids: set[str]) -> dict:
    """Gemini 의 JSON 글을 화면에 줄 모양으로. 모양이 틀리면 AIError."""
    try:
        data = json.loads(text)
    except ValueError as e:
        raise AIError("JSON 이 아니에요") from e
    reply = data.get("reply") if isinstance(data, dict) else None
    if not isinstance(reply, str) or not reply.strip():
        raise AIError("답 글이 없어요")
    phrase = data.get("phrase")
    if not (isinstance(phrase, dict) and isinstance(phrase.get("ko"), str) and phrase["ko"].strip()):
        phrase = None
    else:
        phrase = {"ko": phrase["ko"].strip(), "en": str(phrase.get("en") or "").strip()}
    return {
        "reply": reply.strip(),
        "dish_ids": _keep_known(data.get("dish_ids"), dish_ids),
        "place_ids": _keep_known(data.get("place_ids"), place_ids),
        "phrase": phrase,
        "source": "ai",
    }


# ---------- 규칙 답변 (키가 없거나 AI 가 실패했을 때) ----------

def _has(text: str, words: list[str]) -> bool:
    return any(w in text for w in words)


# 자주 묻는 상황별 답. 로그인 전(AI 없이)에도 "잘 모르겠어요" 대신 쓸모 있는 답을 주려고 둡니다.
# 카드 id 는 DB 에 있는 것만 남기므로(_keep_known) 여기 적은 id 가 DB 에서 빠져도 안전합니다.
# 상황을 더하려면 이 표에 한 덩어리를 더하면 됩니다.
TOPICS = [
    {
        "words": ["비오", "비 오", "비가", "비올", "비 올", "rain", "下雨", "雨"],
        "reply": "비 오는 날엔 실내 명소와 따뜻한 국물을 추천해요. 해녀박물관에서 해녀 이야기를 보고, "
                 "카페 서연의집에서 바다를 보며 쉬어 가세요. 몸은 고기국수 · 전복죽으로 녹이면 좋아요. "
                 "· On rainy days, try indoor spots and warm soups: the Haenyeo Museum, a sea-view café, "
                 "then gogi-guksu or abalone porridge.",
        "places": ["haenyeo-museum", "seoyeon-house", "mokgwana"],
        "dishes": ["gogi-guksu", "jeonbok-juk", "bomal-kalguksu", "momguk"],
    },
    {
        "words": ["아이", "아기", "가족", "kid", "child", "family", "孩子", "家庭", "子ども", "子供", "家族"],
        "reply": "아이와 함께라면 물이 얕은 함덕해수욕장, 옛집을 볼 수 있는 제주민속촌 · 돌문화공원이 좋아요. "
                 "음식은 안 매운 전복죽 · 갈치구이, 간식은 감귤 · 빙떡을 추천해요. "
                 "· With kids: shallow Hamdeok Beach, the folk village and stone park; "
                 "mild abalone porridge, grilled hairtail, tangerines and bingtteok.",
        "places": ["hamdeok", "folk-village", "stone-park", "haenyeo-museum"],
        "dishes": ["jeonbok-juk", "galchi-gui", "gamgyul", "bingtteok"],
    },
    {
        "words": ["야경", "노을", "일몰", "저녁", "밤", "night", "sunset", "evening", "夜景", "日落", "晚上", "夕日", "夜"],
        "reply": "노을과 저녁엔 공항 옆 도두봉, 풍차가 늘어선 신창풍차해안도로, 송악산이 좋아요. "
                 "저녁 식사는 흑돼지구이나 돔베고기를 드셔 보세요. "
                 "· For sunset and evening: Dodubong, the Sinchang windmill coast road and Songaksan; "
                 "then Jeju black pork or dombe-gogi for dinner.",
        "places": ["dodubong", "sinchang-windmill", "songaksan", "woljeongri"],
        "dishes": ["heukdwaeji", "dombe-gogi"],
    },
    {
        "words": ["부모님", "어르신", "걷기 쉬", "산책", "parents", "elderly", "easy walk", "父母", "老人", "両親", "散歩"],
        "reply": "부모님과 함께라면 평평한 길이 많은 비밀의숲, 섭지코지 산책로, 월정리 바닷가 카페 거리가 편해요. "
                 "음식은 부드러운 전복죽 · 옥돔구이를 추천해요. "
                 "· With parents: the flat Secret Forest path, Seopjikoji walk and Woljeongri café street; "
                 "soft abalone porridge and grilled tilefish.",
        "places": ["secret-forest", "seopjikoji", "woljeongri", "folk-village"],
        "dishes": ["jeonbok-juk", "okdom-gui", "galchi-gui"],
    },
]

# 더 많은 상황(계절 · 시간대 · 누구와 · 예산). 위 표 뒤에 이어 붙여서, 앞의 상황이 먼저 걸립니다.
TOPICS += [
    {
        "words": ["더운", "더워", "덥", "여름", "summer", "炎热", "夏天", "暑い", "夏"],
        "reply": "더운 날엔 시원한 물회와 바닷가가 좋아요. 자리물회 · 한치물회로 열을 식히고, 함덕 · 김녕 바다에서 발을 담가 보세요. "
                 "· On hot days, cool down with chilled raw-fish soup (mulhoe) and a dip at Hamdeok or Gimnyeong Beach.",
        "places": ["hamdeok", "gimnyeong-beach", "gapado", "woljeongri"],
        "dishes": ["jari-mulhoe", "hanchi-mulhoe", "hoedeopbap", "gamgyul"],
    },
    {
        "words": ["추운", "추워", "춥", "겨울", "cold", "winter", "寒", "冬天", "冷", "寒い"],
        "reply": "추운 날엔 뜨끈한 국물이 최고예요. 몸국 · 고기국수 · 갈치국으로 몸을 녹이고, 실내인 해녀박물관을 구경해 보세요. "
                 "· On cold days, warm up with hot soups — momguk, gogi-guksu, hairtail soup — and visit the indoor Haenyeo Museum.",
        "places": ["haenyeo-museum", "seoyeon-house", "mokgwana"],
        "dishes": ["momguk", "gogi-guksu", "galchi-guk", "obunjagi-ttukbaegi"],
    },
    {
        "words": ["아침", "브런치", "breakfast", "morning", "brunch", "早餐", "早上", "朝食", "朝ごはん"],
        "reply": "아침엔 속이 편한 전복죽이나 성게국, 가볍게는 오메기떡 · 빙떡이 좋아요. 식사 뒤엔 가까운 바닷가를 산책해 보세요. "
                 "· For breakfast: gentle abalone porridge or sea urchin soup, or a light bingtteok/omegi tteok, then a morning beach walk.",
        "places": ["gimnyeong-beach", "hamdeok", "seaes-bench"],
        "dishes": ["jeonbok-juk", "seongge-guk", "bingtteok", "omegi-tteok"],
    },
    {
        "words": ["연인", "커플", "데이트", "신혼", "couple", "honeymoon", "romantic", "date night", "情侣", "蜜月", "デート", "カップル"],
        "reply": "둘이라면 노을이 예쁜 섭지코지 · 월정리 카페 거리가 좋아요. 저녁엔 흑돼지구이나 고등어회로 분위기를 내 보세요. "
                 "· For couples: Seopjikoji and the Woljeongri café street at sunset, then Jeju black pork or mackerel sashimi for dinner.",
        "places": ["seopjikoji", "woljeongri", "seaes-bench", "sinchang-windmill"],
        "dishes": ["heukdwaeji", "godeungeo-hoe", "galchi-gui"],
    },
    {
        "words": ["혼자", "혼밥", "solo", "alone", "by myself", "一个人", "独自", "一人"],
        "reply": "혼자라면 혼밥하기 편한 고기국수 · 회덮밥 · 전복죽이 좋아요. 걷기 좋은 비밀의숲이나 송악산 둘레길도 추천해요. "
                 "· Travelling solo: easy one-bowl meals like gogi-guksu, hoedeopbap or abalone porridge, plus a quiet walk in the Secret Forest or Songaksan.",
        "places": ["secret-forest", "songaksan", "seaes-bench"],
        "dishes": ["gogi-guksu", "hoedeopbap", "jeonbok-juk", "bomal-kalguksu"],
    },
    {
        "words": ["저렴", "가성비", "cheap", "budget", "affordable", "便宜", "实惠", "安い", "節約"],
        "reply": "알뜰하게 다니려면 한 그릇으로 든든한 고기국수 · 회덮밥, 입장료 없는 바닷가를 추천해요. "
                 "· On a budget: filling one-bowl meals (gogi-guksu, hoedeopbap) and free beaches like Hamdeok and Gimnyeong.",
        "places": ["hamdeok", "gimnyeong-beach", "woljeongri", "dodubong"],
        "dishes": ["gogi-guksu", "hoedeopbap", "bingtteok"],
    },
]

# 교통 · 길찾기 질문은 카드 대신 길찾기 탭으로 안내합니다(택시 · 버스 · 지도 앱 연결은 그 탭이 해 줍니다).
TOPICS.append({
    "words": ["택시", "버스", "공항", "교통", "길찾기", "가는 법", "가는법", "어떻게 가", "어떻게 타",
              "taxi", "bus", "airport", "transport", "how do i get", "how to get", "出租车", "公交", "机场", "怎么去", "タクシー", "バス", "空港", "行き方"],
    "reply": "이동은 위쪽 '길찾기' 탭이 도와줘요. 가고 싶은 촬영지를 고르면 택시 · 버스 · 걷기 안내와 네이버 · 카카오 · 구글 지도 연결이 나와요. "
             "택시는 공항 · 항구 · 터미널 승강장에서 맨 앞 차를 타고, 한글 장소 이름을 보여 주세요. "
             "· For getting around, open the 'Directions' tab: pick a filming spot to see taxi, bus and walking guides plus Naver, Kakao and Google Maps links. "
             "Taxis wait at stands at the airport, ports and terminals — take the first car and show the driver the Korean place name.",
    "places": [],
    "dishes": [],
})

# 인사: 무엇을 물어볼 수 있는지 알려 줍니다(맨 앞 낱말이 인사일 때만).
GREETING_RE = re.compile(r"\s*((hello|hi|hey)\b|안녕|하이|你好|こんにちは)")  # 영어는 낱말 단위로(history 는 제외)
GREETING = {
    "reply": "안녕하세요! 저는 하루예요. 음식 · 촬영지 · 날씨에 맞는 추천을 도와드려요. '오늘 날씨', '비 오는 날', '아이와 함께', '할랄 메뉴'처럼 물어보세요. "
             "· Hi, I'm Haru! Ask me about food, filming spots or what suits today's weather — try 'today's weather', 'rainy day', 'with kids' or 'halal food'.",
    "places": [],
    "dishes": [],
}

# "어디서 먹어요?" 처럼 음식 이름과 함께 식당을 묻는 낱말
WHERE_TO_EAT = ["어디서 먹", "어디에서 먹", "어디 가서 먹", "어디서 팔", "식당", "맛집", "where to eat", "where can i eat", "where can i find",
                "where to find", "restaurant", "哪里吃", "在哪吃", "食堂", "どこで食べ", "レストラン"]

# 식단 질문 뒤에 붙이는 설명(왜 이 카드를 골랐는지). 확인은 꼭 직원에게 하라고 안내합니다.
FILTER_NOTES = {
    "halal": "돼지고기 · 다른 고기 · 요리술이 든 음식은 뺐어요. 그래도 주문할 때 직원에게 꼭 확인하세요. "
             "· I left out dishes with pork, other meat or cooking wine. Still, please confirm with the staff when you order.",
    "vegan": "채식 음식만 골랐어요. 육수에 해산물이 들었는지는 직원에게 확인하세요. "
             "· These are vegan-friendly dishes. Please ask the staff whether any broth contains seafood.",
    "mild": "맵지 않은 음식만 골랐어요. · These dishes are not spicy.",
}

# "오늘 날씨" 질문(날씨를 알아야 답할 수 있는 질문). 위 상황 낱말이 없을 때만 오늘 제주 날씨를 받아 답합니다.
WEATHER_WORDS = ["날씨", "weather", "天气", "天氣", "天気"]
# 날씨 종류별 답 · 카드. {temp} 자리에는 섭씨 온도가 들어갑니다.
WEATHER_REPLIES = {
    "rain": {
        "reply": "오늘 제주는 비가 와요({temp}°C). 실내 명소 해녀박물관과 따뜻한 국물을 추천해요. "
                 "· It's rainy in Jeju today ({temp}°C). Try the indoor Haenyeo Museum and warm soups.",
        "places": ["haenyeo-museum", "seoyeon-house", "mokgwana"],
        "dishes": ["gogi-guksu", "jeonbok-juk", "bomal-kalguksu", "momguk"],
    },
    "snow": {
        "reply": "오늘 제주는 눈이 와요({temp}°C). 따뜻한 실내와 뜨끈한 국물이 좋아요. "
                 "· It's snowing in Jeju today ({temp}°C). Stay cosy indoors with hot soups.",
        "places": ["haenyeo-museum", "seoyeon-house", "mokgwana"],
        "dishes": ["momguk", "gogi-guksu", "galchi-guk", "obunjagi-ttukbaegi"],
    },
    "hot": {
        "reply": "오늘 제주는 더워요({temp}°C). 시원한 물회와 바닷가가 좋아요. "
                 "· It's hot in Jeju today ({temp}°C). Cool down with chilled raw-fish soup (mulhoe) and a beach.",
        "places": ["hamdeok", "gimnyeong-beach", "gapado", "woljeongri"],
        "dishes": ["jari-mulhoe", "hanchi-mulhoe", "hoedeopbap", "gamgyul"],
    },
    "cold": {
        "reply": "오늘 제주는 쌀쌀해요({temp}°C). 몸을 녹이는 뜨끈한 국물과 실내 명소를 추천해요. "
                 "· It's chilly in Jeju today ({temp}°C). Warm up with hot soups and indoor spots.",
        "places": ["haenyeo-museum", "seoyeon-house", "mokgwana"],
        "dishes": ["momguk", "gogi-guksu", "galchi-guk", "obunjagi-ttukbaegi"],
    },
    "mild": {
        "reply": "오늘 제주는 지내기 좋은 날씨예요({temp}°C). 바깥 촬영지를 걷고, 구이나 흑돼지로 든든하게 드세요. "
                 "· Jeju has pleasant weather today ({temp}°C). Great for outdoor filming spots, then grilled fish or black pork.",
        "places": ["seopjikoji", "woljeongri", "secret-forest", "gimnyeong-beach"],
        "dishes": ["godeungeo-gui", "galchi-gui", "heukdwaeji", "bomal-kalguksu"],
    },
}
WEATHER_FAILED = (
    "오늘 날씨를 지금은 확인할 수 없어요. 대신 많이 찾는 곳을 보여 드려요. "
    "· I can't check today's weather right now, so here are popular picks instead. "
)

# "추천해 줘" 처럼 상황을 안 밝힌 일반 추천 질문. 위의 어떤 낱말에도 안 걸렸을 때만 씁니다(구체적인 질문이 먼저).
RECOMMEND = {
    "words": ["recommend", "suggest", "what to eat", "where to go", "what should i", "best place", "must-see", "must see",
              "places", "food", "추천", "뭐 먹", "뭐먹", "어디 가", "어디가", "가볼", "먹을", "推荐", "推薦", "哪里", "吃什么", "おすすめ", "オススメ", "どこ"],
    "reply": "For a first visit, try Gimnyeong Beach and Seopjikoji (filming spots with sea views), Hamdeok Beach and Gapado Island, "
             "and eat gogi-guksu (pork noodle soup), abalone porridge or Jeju black pork. Tap a card for details. "
             "(처음이라면 김녕해수욕장 · 섭지코지 · 함덕해수욕장 · 가파도, 음식은 고기국수 · 전복죽 · 흑돼지를 추천해요. 카드를 눌러 보세요.) "
             "I can't tailor this to your situation yet — try 'today's weather', 'rainy day', 'with kids', 'sunset', 'couple' or 'budget'. "
             "(상황에 딱 맞춘 추천은 아직 어려워요. '오늘 날씨', '비 오는 날', '아이와', '노을', '커플', '가성비'처럼 물어봐 주세요.)",
    "places": ["gimnyeong-beach", "seopjikoji", "hamdeok", "gapado"],
    "dishes": ["gogi-guksu", "jeonbok-juk", "heukdwaeji", "momguk"],
}

FALLBACK = (
    "Hmm, I don't know that one yet. Try: 'today's weather', 'rainy day', 'with kids', 'sunset spots', "
    "'walk with parents', 'halal food', 'recommend places and food' or 'Netflix filming spots'. "
    "(음… 그 질문은 아직 잘 몰라요. '오늘 날씨', '비 오는 날', '아이와 함께', '노을 보기 좋은 곳', '부모님과 산책', '할랄 메뉴', "
    "'넷플릭스 촬영지', '추천해 줘'처럼 물어봐 주세요.)"
)


def _where_to_eat(dish: dict, repo) -> str | None:
    """그 음식을 파는 식당 이름 몇 곳을 글로 알려 줍니다(자세한 위치 · 메뉴 확인은 카드 상세 창). 없으면 None."""
    sure, _maybe = repo.list_eateries_for(dish["source_id"])
    if not sure:
        return None
    names_ko = " · ".join(e["name_ko"] for e in sure[:3])
    names_en = ", ".join(e["name_en"] for e in sure[:3])
    last = dish["name_ko"][-1]
    topic_particle = "은" if "가" <= last <= "힣" and (ord(last) - 0xAC00) % 28 else "는"  # 받침이 있으면 은, 없으면 는
    return (f"{dish['name_ko']}{topic_particle} {names_ko} 등에서 먹을 수 있어요. 카드를 눌러 식당 위치와 지도를 보세요. "
            f"· You can eat {dish['name_en']} at {names_en} and more. Tap the card to see restaurants and maps.")


# ---------- 이전 대화 기억 (규칙 답) ----------
# AI 답은 history 를 통째로 Gemini 에게 주니 이미 기억합니다. 규칙 답은 낱말만 보므로, 바로 앞 질문의 카드를 이어받아야 하는
# 짧은 후속 질문("더 보여 줘", "거기 어떻게 가요?", "식당은 어디?")만 따로 처리합니다.

MORE_WORDS = ["더 보여", "더 추천", "다른", "또 추천", "more", "another", "something else", "更多", "其他", "もっと", "他の"]
FOLLOW_UP_MAX_CHARS = 40  # 후속 질문은 짧다: 긴 글은 새 질문으로 봅니다


def _cards_of(answer_: dict) -> bool:
    return bool(answer_["dish_ids"] or answer_["place_ids"])


def _with_memory(message: str, core: dict, repo, history: list[dict]) -> dict:
    """core: 이 질문만 보고 만든 답. history 는 이 질문 앞의 대화. 이 질문이 짧은 후속 질문이면 앞 질문의 카드를 이어받아 바꿉니다."""
    text = message.lower()
    users = [h["text"] for h in history if h["role"] == "user"]
    # 앞에서 이미 "더 보여 줘"를 몇 번 했는지(같은 추천이 되풀이되지 않게 다음 묶음을 고릅니다). 그 말들은 건너뛰고 원래 질문을 찾습니다.
    more_before = 0
    while users and _has(users[-1].lower(), MORE_WORDS):
        users.pop()
        more_before += 1
    if not users or len(message) > FOLLOW_UP_MAX_CHARS:
        return core
    prev = _rule_core(users[-1], repo)  # 원래 질문의 답(같은 규칙이라 같은 카드가 나옵니다)
    if not _cards_of(prev):
        return core

    # 1) "더 보여 줘 / 다른 거": 앞에 보여 준 것을 빼고 다음 묶음
    if _has(text, MORE_WORDS) and not _cards_of(core):
        dishes_, places_ = _more_batch(prev, repo, more_before)
        out = {**core, "dish_ids": dishes_, "place_ids": places_}
        out["reply"] = (
            "다른 추천이에요! 카드를 눌러 자세히 보세요. · Here are some more picks! Tap a card for details."
            if _cards_of(out)
            else "더 보여 드릴 게 없어요. 다른 상황으로 물어봐 주세요. · That's all I have for this — try asking about a different situation."
        )
        return out

    # 방금 화면에 보인 카드: 처음 답, 또는 "더 보여 줘"로 본 마지막 묶음
    shown_dishes, shown_places = (prev["dish_ids"], prev["place_ids"]) if more_before == 0 else _more_batch(prev, repo, more_before - 1)

    # 2) "그 식당은?": 방금 본 음식을 파는 식당 이름
    if not core["dish_ids"] and shown_dishes and _has(text, WHERE_TO_EAT):
        dish = next((d for d in repo.list_dishes() if d["source_id"] == shown_dishes[0]), None)
        reply = _where_to_eat(dish, repo) if dish else None
        if reply:
            return {**core, "reply": reply, "dish_ids": [shown_dishes[0]]}

    # 3) "거기 어떻게 가요?": 길찾기 안내에 방금 본 장소 카드를 붙임
    if not core["place_ids"] and shown_places and core["reply"] == _transport_reply():
        return {**core, "place_ids": shown_places[:1]}
    return core


def _more_batch(prev: dict, repo, k: int) -> tuple[list[str], list[str]]:
    """첫 답(prev)에 나온 것을 뺀 나머지에서 k 번째 묶음(MAX_CARDS 개씩). 음식 · 장소는 첫 답에 있던 종류만 줍니다."""
    skip = k * MAX_CARDS
    dishes_: list[str] = []
    places_: list[str] = []
    if prev["dish_ids"]:
        pool = [d["source_id"] for d in repo.list_dishes() if d["source_id"] not in prev["dish_ids"]]
        dishes_ = pool[skip : skip + MAX_CARDS]
    if prev["place_ids"]:
        pool = [p["source_id"] for p in repo.list_scene_places() if p["source_id"] not in prev["place_ids"]]
        places_ = pool[skip : skip + MAX_CARDS]
    return dishes_, places_


def _transport_reply() -> str:
    return next(t for t in TOPICS if "택시" in t["words"])["reply"]


def rule_answer(message: str, repo, history: list[dict] | None = None) -> dict:
    """낱말을 보고 고릅니다. history 가 있으면 짧은 후속 질문은 바로 앞 질문의 카드를 이어받습니다."""
    core = _rule_core(message, repo)
    return _with_memory(message, core, repo, history) if history else core


def _rule_core(message: str, repo) -> dict:
    """이 질문 하나만 보고 고릅니다. 화면이 멈추지 않게 하는 최소한의 답입니다."""
    text = message.lower()
    dishes = repo.list_dishes()
    places = repo.list_scene_places()

    picked_dishes = [d for d in dishes if d["name_ko"] in message or d["name_en"].lower() in text]
    named_dishes = list(picked_dishes)  # 이름을 직접 말한 음식(식당을 물을 때 씁니다)
    filter_note = None
    if _has(text, ["halal", "할랄", "清真", "ハラール"]):
        picked_dishes += [d for d in dishes if not (d.get("pork") or d.get("other_meat") or d.get("cooking_wine"))]
        filter_note = FILTER_NOTES["halal"]
    if _has(text, ["vegan", "비건", "채식", "素食", "ヴィーガン"]):
        picked_dishes += [d for d in dishes if d.get("vegan")]
        filter_note = FILTER_NOTES["vegan"]
    if _has(text, ["not spicy", "안 매운", "안매운", "不辣", "辛くない"]):
        picked_dishes += [d for d in dishes if d.get("spicy", 0) == 0]
        filter_note = filter_note or FILTER_NOTES["mild"]

    picked_places = [
        p for p in places
        if p["title_ko"] in message or p["title_en"].lower() in text or p["show_ko"] in message or p["show_en"].lower() in text
    ]
    for kind, words in {
        "netflix": ["netflix", "넷플릭스", "网飞", "ネットフリックス"],
        "disney": ["disney", "디즈니", "迪士尼", "ディズニー"],
        "drama": ["drama", "드라마", "电视剧", "ドラマ"],
        "film": ["film", "movie", "영화", "电影", "映画"],
    }.items():
        if _has(text, words):
            picked_places += [p for p in places if p["show_kind"] == kind]

    # 상황별 답: 맞는 상황이 있으면 그 설명과 카드를 앞에 둡니다(첫 번째 상황의 글을 씁니다).
    topic = next((t for t in TOPICS if _has(text, t["words"])), None)
    if not topic and GREETING_RE.match(text) and len(text) <= 25:
        topic = GREETING
    if topic:
        by_id = {d["source_id"]: d for d in dishes}
        picked_dishes = [by_id[i] for i in topic["dishes"] if i in by_id] + picked_dishes
        place_by_id = {p["source_id"]: p for p in places}
        picked_places = [place_by_id[i] for i in topic["places"] if i in place_by_id] + picked_places

    # "오늘 날씨" 질문: 위 상황 낱말이 없으면 오늘 제주 날씨를 받아 그에 맞는 답을 고릅니다. 못 받으면 솔직히 알리고 일반 추천.
    weather_failed = False
    if not topic and _has(text, WEATHER_WORDS):
        weather = fetch_jeju_weather()
        if weather:
            topic = {**WEATHER_REPLIES[weather["kind"]]}
            topic["reply"] = topic["reply"].replace("{temp}", str(weather["temp"]))
            by_id = {d["source_id"]: d for d in dishes}
            picked_dishes = [by_id[i] for i in topic["dishes"] if i in by_id] + picked_dishes
            place_by_id = {p["source_id"]: p for p in places}
            picked_places = [place_by_id[i] for i in topic["places"] if i in place_by_id] + picked_places
        else:
            weather_failed = True

    # 상황도 이름도 못 찾았는데 "추천해 줘" 류 낱말이 있으면 대표 장소 · 음식 카드를 줍니다.
    general = None
    if not topic and not picked_dishes and not picked_places and (weather_failed or _has(text, RECOMMEND["words"])):
        general = RECOMMEND
        by_id = {d["source_id"]: d for d in dishes}
        picked_dishes = [by_id[i] for i in RECOMMEND["dishes"] if i in by_id]
        place_by_id = {p["source_id"]: p for p in places}
        picked_places = [place_by_id[i] for i in RECOMMEND["places"] if i in place_by_id]

    dish_ids = _keep_known([d["source_id"] for d in picked_dishes], {d["source_id"] for d in dishes})
    place_ids = _keep_known([p["source_id"] for p in picked_places], {p["source_id"] for p in places})
    where_reply = None
    if not topic and named_dishes and _has(text, WHERE_TO_EAT):
        where_reply = _where_to_eat(named_dishes[0], repo)
        dish_ids = [named_dishes[0]["source_id"]] + [i for i in dish_ids if i != named_dishes[0]["source_id"]]
    if topic:
        reply = topic["reply"]
    elif where_reply:
        reply = where_reply
    elif general:
        reply = (WEATHER_FAILED if weather_failed else "") + general["reply"]
    elif filter_note and dish_ids:
        reply = filter_note + " 카드를 눌러 자세히 보세요. · Tap a card for details."
    elif dish_ids or place_ids:
        reply = "이런 걸 찾았어요! 카드를 눌러 자세히 보세요. · Here's what I found! Tap a card for details."
    else:
        reply = FALLBACK
    return {"reply": reply, "dish_ids": dish_ids, "place_ids": place_ids, "phrase": None, "source": "rule"}


# ---------- 바깥에서 부르는 함수 ----------

def answer(message: str, history: list[dict], repo, ai) -> dict:
    """history: [{"role": "user"|"bot", "text": "..."}] (최근 몇 개만). ai 가 None 이면 규칙 답변."""
    if ai is None:
        return rule_answer(message, repo, history)
    cat = catalog(repo)
    turns = [{"role": "user" if h["role"] == "user" else "model", "text": h["text"]} for h in history]
    while turns and turns[0]["role"] == "model":  # Gemini 대화는 사용자 말로 시작해야 합니다(첫 인사 빼기)
        turns.pop(0)
    turns.append({"role": "user", "text": message})
    try:
        text = ai.generate_json(SYSTEM + json.dumps(cat, ensure_ascii=False), turns)
        return parse_ai_answer(
            text, {d["id"] for d in cat["dishes"]}, {p["id"] for p in cat["places"]}
        )
    except AIError:
        return rule_answer(message, repo, history)
