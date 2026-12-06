from typing import Optional
from urllib.parse import unquote, urlparse
import asyncpg
from .config import settings

_pool: Optional[asyncpg.Pool] = None


async def init_db_pool() -> Optional[asyncpg.Pool]:
    global _pool
    raw_dsn = (settings.direct_url or settings.database_url or "").strip().strip('"').strip("'")
    if not raw_dsn:
        return None

    parsed = urlparse(raw_dsn)
    if not parsed.hostname or not parsed.username:
        return None

    if _pool is None:
        _pool = await asyncpg.create_pool(
            host=parsed.hostname,
            port=parsed.port or 5432,
            user=unquote(parsed.username),
            password=unquote(parsed.password or ""),
            database=(parsed.path or "/postgres").lstrip("/") or "postgres",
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
