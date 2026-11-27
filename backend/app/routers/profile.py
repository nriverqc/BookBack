import hashlib
from fastapi import APIRouter, HTTPException
from ..database import get_db_pool
from ..models import ProfileUpsertRequest

router = APIRouter(prefix="/api/profile", tags=["Profile, Clickwrap & RBAC"])


@router.post("/upsert")
async def upsert_profile(payload: ProfileUpsertRequest):
    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    ip_hash = None
    if payload.client_ip:
        ip_hash = hashlib.sha256(payload.client_ip.encode("utf-8")).hexdigest()

    async with pool.acquire() as conn:
        row = await conn.fetchrow(
            """
            INSERT INTO profiles (
                email, full_name, country_code, preferred_locale, preferred_currency,
                terms_accepted_at, terms_version, registration_ip_hash,
                marketing_opt_in, marketing_opt_in_at
            ) VALUES (
                LOWER($1), $2, UPPER($3), $4, UPPER($5),
                NOW(), $6, $7, $8, CASE WHEN $8 THEN NOW() ELSE NULL END
            )
            ON CONFLICT (email) DO UPDATE SET
                full_name = EXCLUDED.full_name,
                country_code = EXCLUDED.country_code,
                preferred_locale = EXCLUDED.preferred_locale,
                preferred_currency = EXCLUDED.preferred_currency,
                marketing_opt_in = EXCLUDED.marketing_opt_in,
                marketing_opt_in_at = CASE
                    WHEN EXCLUDED.marketing_opt_in AND profiles.marketing_opt_in = FALSE THEN NOW()
                    ELSE profiles.marketing_opt_in_at
                END
            RETURNING id, email, full_name, role, country_code, preferred_locale, preferred_currency,
                      marketing_opt_in, pending_balance_usd, available_balance_usd, terms_accepted_at, terms_version
            """,
            payload.email,
            payload.full_name,
            payload.country_code,
            payload.preferred_locale,
            payload.preferred_currency,
            payload.terms_version,
            ip_hash,
            payload.marketing_opt_in,
        )

    return {"profile": dict(row)}
