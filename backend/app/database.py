from typing import Optional
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse
import asyncpg
from .config import settings

_pool: Optional[asyncpg.Pool] = None


def _sanitize_dsn(raw_dsn: str) -> str:
    """Strip Prisma-specific query parameters such as ?pgbouncer=true for asyncpg."""
    if not raw_dsn:
        return ""
    parsed = urlparse(raw_dsn)
    filtered_qs = [
        (k, v)
        for k, v in parse_qsl(parsed.query, keep_blank_values=True)
        if k.lower() not in {"pgbouncer", "connection_limit", "pool_timeout"}
    ]
    return urlunparse(parsed._replace(query=urlencode(filtered_qs)))


async def init_db_pool() -> Optional[asyncpg.Pool]:
    global _pool
    raw_dsn = settings.direct_url or settings.database_url
    dsn = _sanitize_dsn(raw_dsn)
    if not dsn:
        return None
    if _pool is None:
        _pool = await asyncpg.create_pool(
            dsn=dsn,
            min_size=1,
            max_size=5,
            ssl="require",
            statement_cache_size=0,  # Compatible with PgBouncer transaction pooler
        )
    return _pool


async def close_db_pool() -> None:
    global _pool
    if _pool is not None:
        await _pool.close()
        _pool = None


def get_db_pool() -> Optional[asyncpg.Pool]:
    return _pool
