"""내 주제의 "일": 음식별 식당 목록을 만듭니다. (주소 파일과 DB 사이)"""


def eateries_for(repo, dish_id: str) -> list[dict]:
    """확인된 곳을 먼저, 메뉴 확인이 필요한 곳을 뒤에. 두 목록에 다 있으면 확인된 곳으로 한 번만 넣습니다."""
    sure, maybe = repo.list_eateries_for(dish_id)
    seen = {e["source_id"] for e in sure}
    rows = [{**e, "check_menu": False} for e in sure]
    rows += [{**e, "check_menu": True} for e in maybe if e["source_id"] not in seen]
    return rows
