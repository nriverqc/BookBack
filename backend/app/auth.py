from dataclasses import dataclass
import time
from typing import Dict, Optional, Tuple

from fastapi import Depends, Header, HTTPException
import httpx

from .config import settings
from .database import get_db_pool


@dataclass(frozen=True)
class AuthUser:
    id: str
    email: str


# Short-lived in-memory cache (token -> (AuthUser, expires_at_monotonic))
_TOKEN_CACHE: Dict[str, Tuple[AuthUser, float]] = {}
_CACHE_TTL_SECONDS = 60.0
_MAX_CACHE_SIZE = 512


def _extract_bearer_token(authorization: Optional[str]) -> Optional[str]:
    if not authorization:
        return None
    parts = authorization.strip().split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    token = parts[1].strip()
    return token or None


async def _verify_supabase_jwt(token: str) -> Optional[AuthUser]:
    now = time.monotonic()
    cached = _TOKEN_CACHE.get(token)
    if cached and cached[1] > now:
        return cached[0]

    if not settings.supabase_url or not settings.supabase_anon_key:
        return None

    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            resp = await client.get(
                f"{settings.supabase_url.rstrip('/')}/auth/v1/user",
                headers={
                    "apikey": settings.supabase_anon_key,
                    "Authorization": f"Bearer {token}",
                },
            )
        if resp.status_code != 200:
            _TOKEN_CACHE.pop(token, None)
            return None

        data = resp.json()
        user_id = str(data.get("id") or "").strip()
        email = str(data.get("email") or "").strip().lower()
        if not user_id or not email:
            return None

        auth_user = AuthUser(id=user_id, email=email)
        if len(_TOKEN_CACHE) >= _MAX_CACHE_SIZE:
            _TOKEN_CACHE.clear()
        _TOKEN_CACHE[token] = (auth_user, now + _CACHE_TTL_SECONDS)
        return auth_user
    except Exception:
        return None


async def get_optional_user(
    authorization: Optional[str] = Header(default=None),
) -> Optional[AuthUser]:
    token = _extract_bearer_token(authorization)
    if not token:
        return None
    return await _verify_supabase_jwt(token)


async def get_current_user(
    authorization: Optional[str] = Header(default=None),
) -> AuthUser:
    token = _extract_bearer_token(authorization)
    if not token:
        raise HTTPException(status_code=401, detail="Authentication required")
    user = await _verify_supabase_jwt(token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    return user


async def require_admin(
    current_user: AuthUser = Depends(get_current_user),
) -> AuthUser:
    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    async with pool.acquire() as conn:
        role = await conn.fetchval(
            "SELECT role FROM profiles WHERE id = $1::uuid",
            current_user.id,
        )

    if str(role) != "admin":
        raise HTTPException(status_code=403, detail="Admin privileges required")
    return current_user
