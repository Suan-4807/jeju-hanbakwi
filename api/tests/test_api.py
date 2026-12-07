"""주소별 동작. docs/api.md 의 약속을 지키는지 확인합니다."""


def test_health_and_meta(client):
    assert client.get("/health").json() == {"status": "ok"}
    meta = client.get("/meta").json()
    assert "바다" in meta["themes"]
    assert meta["areas"] == ["제주시", "서귀포시", "동부", "서부"]
    assert "쇼핑" in meta["categories"]


# ---------------------------------------------------------------- 관광지

def test_spots_default_page(client):
    body = client.get("/spots").json()
    assert body["page"] == 1 and body["size"] == 20
    assert len(body["items"]) == 12
    assert body["total"] == 12
    first = body["items"][0]
    assert set(first) == {"id", "title", "category", "area", "address", "lat", "lng", "image_url", "image_credit", "image_source_url", "overview", "one_liner", "theme_tags", "indoor"}


def test_spots_paging(client):
    last = client.get("/spots", params={"page": 3, "size": 5}).json()
    assert [s["id"] for s in last["items"]] == [11, 12]
    assert last["total"] == 12
    assert client.get("/spots", params={"page": 4, "size": 5}).json()["items"] == []


def test_spots_bad_query_is_rejected(client):
    assert client.get("/spots", params={"size": 0}).status_code == 422
    assert client.get("/spots", params={"size": 51}).status_code == 422
    assert client.get("/spots", params={"page": 0}).status_code == 422


def test_spot_detail_and_404(client):
    assert client.get("/spots/1").json()["title"] == "성산일출봉"
    missing = client.get("/spots/9999")
    assert missing.status_code == 404
    assert "detail" in missing.json()


def test_spots_cursor_walks_every_spot_once(client):
    seen, cursor = [], None
    for _ in range(10):  # 무한 반복 방지
        params = {"size": 5, **({"cursor": cursor} if cursor is not None else {})}
        body = client.get("/spots", params=params).json()
        seen += [s["id"] for s in body["items"]]
        cursor = body["next_cursor"]
        if cursor is None:
            break
    assert seen == list(range(1, 13))  # 12건이 빠짐 · 겹침 없이 id 순서대로
    assert body["total"] == 12


def test_spots_cursor_first_page_and_end(client):
    first = client.get("/spots", params={"size": 5}).json()
    assert [s["id"] for s in first["items"]] == [1, 2, 3, 4, 5] and first["next_cursor"] == 5
    # 정확히 size 개가 남았을 때는 다음 커서가 없음(빈 쪽을 한 번 더 받지 않게)
    tail = client.get("/spots", params={"size": 5, "cursor": 7}).json()
    assert [s["id"] for s in tail["items"]] == [8, 9, 10, 11, 12] and tail["next_cursor"] is None
    assert client.get("/spots", params={"cursor": 12}).json()["items"] == []
    assert client.get("/spots", params={"cursor": -1}).status_code == 422
