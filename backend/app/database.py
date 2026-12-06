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
        print(f"[DB] Invalid DSN format (missing host or username)")
        return None

    db_user = unquote(parsed.username)
    db_pass = unquote(parsed.password or "")
    db_name = (parsed.path or "/postgres").lstrip("/") or "postgres"
    dsn_source = "DIRECT_URL" if settings.direct_url.strip() else "DATABASE_URL"
    print(
        f"[DB] Connecting via {dsn_source} -> host={parsed.hostname} port={parsed.port or 5432} "
        f"user={db_user} db={db_name} pass_len={len(db_pass)}"
    )

    if _pool is None:
        _pool = await asyncpg.create_pool(
            host=parsed.hostname,
            port=parsed.port or 5432,
            user=db_user,
            password=db_pass,
            database=db_name,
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
