"""로그인 확인.

화면(웹 · 앱)이 이메일 로그인으로 받은 토큰을 `Authorization: Bearer <토큰>` 으로 보내면,
서버가 Supabase 에 "이 토큰 주인이 누구냐"고 물어 사용자를 확인합니다.
화면이 보낸 사용자 ID 를 그대로 믿지 않는 것이 핵심입니다.
"""

import httpx
from fastapi import Depends, Header, HTTPException

from config import settings
from schemas import User

# 연결은 한 번만 만들어 계속 씁니다. 부를 때마다 새로 만들면 매번 0.2초쯤 더 걸립니다.
_http = httpx.Client(timeout=5)


def verify_token(token: str) -> User | None:
    """Supabase 에 토큰을 확인받습니다. 틀리거나 만료됐으면 None."""
    if not settings.supabase_url or not token:
        return None
    try:
        response = _http.get(
            f"{settings.supabase_url}/auth/v1/user",
            headers={"apikey": settings.supabase_service_role_key, "Authorization": f"Bearer {token}"},
        )
    except httpx.HTTPError:
        return None
    if response.status_code != 200:
        return None
    data = response.json()
    if not data.get("id"):
        return None
    return User(id=data["id"], email=data.get("email"))


def get_optional_user(authorization: str | None = Header(default=None)) -> User | None:
    """로그인이 "선택"인 주소에 붙입니다. 로그인했으면 그 사용자, 아니면 None (401 을 내지 않음).

    토큰이 틀렸거나 만료돼도 None 입니다. 로그인 없이도 되는 일(규칙 답)을 토큰 때문에 막지 않으려는 것입니다.
    """
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    return verify_token(authorization[7:].strip())


def require_admin(user: User | None = Depends(get_optional_user)) -> User:
    """관리자 주소에 붙입니다. 로그인 안 했으면 401, 관리자 이메일(ADMIN_EMAILS)이 아니면 403.

    이메일은 화면이 보낸 값이 아니라 Supabase 가 토큰으로 확인해 준 값만 믿습니다.
    """
    if user is None:
        raise HTTPException(status_code=401, detail="로그인이 필요해요. Please sign in.")
    if not user.email or user.email.lower() not in settings.admin_emails:
        raise HTTPException(status_code=403, detail="관리자만 할 수 있어요. Admins only.")
    return user
