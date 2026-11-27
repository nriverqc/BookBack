from fastapi import APIRouter, HTTPException
from ..database import get_db_pool
from ..models import ReconcileBookingRequest
from ..services.travelpayouts_sync import reconcile_single_booking, sync_travelpayouts_bookings

router = APIRouter(prefix="/api/wallet", tags=["Wallet & 65/35 Finance"])


@router.get("/{user_id}")
async def get_wallet(user_id: str):
    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    async with pool.acquire() as conn:
        profile = await conn.fetchrow(
            """
            SELECT id, email, full_name, pending_balance_usd, available_balance_usd,
                   preferred_currency, preferred_locale, country_code
            FROM profiles WHERE id = $1::uuid
            """,
            user_id,
        )
        if not profile:
            raise HTTPException(status_code=404, detail="Profile not found")

        ledger = await conn.fetch(
            """
            SELECT id, transaction_type, reference_id, amount_usd, balance_after_usd, description_i18n, created_at
            FROM wallet_ledger
            WHERE user_id = $1::uuid
            ORDER BY created_at DESC
            LIMIT 30
            """,
            user_id,
        )
        bookings = await conn.fetch(
            """
            SELECT id, external_booking_ref, booking_amount_usd, gross_commission_usd,
                   user_reward_usd, cloud_fund_usd, net_profit_usd, status, checkout_date, synced_at
            FROM hotel_bookings
            WHERE user_id = $1::uuid
            ORDER BY synced_at DESC
            LIMIT 20
            """,
            user_id,
        )

    return {
        "profile": dict(profile),
        "ledger": [dict(r) for r in ledger],
        "bookings": [dict(b) for b in bookings],
    }


@router.post("/reconcile")
async def reconcile_booking(payload: ReconcileBookingRequest):
    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    async with pool.acquire() as conn:
        result = await reconcile_single_booking(
            conn=conn,
            user_id=payload.user_id,
            click_id=payload.click_id,
            external_booking_ref=payload.external_booking_ref,
            booking_amount_usd=payload.booking_amount_usd,
            gross_commission_usd=payload.gross_commission_usd,
            status=payload.status,
            checkout_date=payload.checkout_date,
        )
    return result


@router.post("/sync-travelpayouts")
async def trigger_travelpayouts_sync():
    return await sync_travelpayouts_bookings()
