from typing import Dict
import httpx
from ..database import get_db_pool

FRANKFURTER_URL = "https://api.frankfurter.app/latest?from=USD"

DEFAULT_SYMBOLS: Dict[str, str] = {
    "USD": "$",
    "CNY": "¥",
    "JPY": "¥",
    "GBP": "£",
    "BRL": "R$",
    "COP": "$",
}


async def sync_exchange_rates() -> Dict[str, float]:
    """
    Runs every 12h via APScheduler. Fetches live rates from Frankfurter API
    and caches them in PostgreSQL `exchange_rates`. Falls back gracefully if offline.
    """
    rates: Dict[str, float] = {"USD": 1.0}
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(FRANKFURTER_URL)
            if resp.status_code == 200:
                data = resp.json()
                for code, rate in (data.get("rates") or {}).items():
                    if code in DEFAULT_SYMBOLS:
                        rates[code] = float(rate)
    except Exception:
        return rates

    pool = get_db_pool()
    if pool is not None:
        async with pool.acquire() as conn:
            for code, rate in rates.items():
                await conn.execute(
                    """
                    INSERT INTO exchange_rates (currency_code, rate_from_usd, symbol, updated_at)
                    VALUES ($1, $2, $3, NOW())
                    ON CONFLICT (currency_code) DO UPDATE
                    SET rate_from_usd = EXCLUDED.rate_from_usd, updated_at = NOW()
                    """,
                    code,
                    rate,
                    DEFAULT_SYMBOLS.get(code, "$"),
                )
    return rates
