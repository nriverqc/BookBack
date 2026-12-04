from fastapi import APIRouter, HTTPException, Query
from ..database import get_db_pool
from ..models import RedeemGiftcardRequest
from ..services.bitrefill_service import CATEGORY_ORDER, create_bitrefill_order

router = APIRouter(prefix="/api/giftcards", tags=["Gift Cards & Bitrefill"])


@router.get("/catalog")
async def get_catalog(country_code: str = Query(default="ALL")):
    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    async with pool.acquire() as conn:
        if country_code.upper() == "ALL":
            rows = await conn.fetch(
                "SELECT id, brand_name, category_group, country_code, currency, available_denominations, instructions_i18n, image_url, is_active "
                "FROM giftcard_catalog WHERE is_active = TRUE"
            )
        else:
            rows = await conn.fetch(
                """
                SELECT id, brand_name, category_group, country_code, currency, available_denominations, instructions_i18n, image_url, is_active
                FROM giftcard_catalog
                WHERE is_active = TRUE AND (country_code = $1 OR country_code = 'US')
                """,
                country_code.upper(),
            )

    items = [dict(r) for r in rows]
    items.sort(
        key=lambda item: CATEGORY_ORDER.index(item["category_group"])
        if item["category_group"] in CATEGORY_ORDER
        else 99
    )
    return {"categories_order": CATEGORY_ORDER, "products": items}


@router.get("/social-proof")
async def get_real_social_proof():
    """Returns ONLY real delivered giftcard_orders (never fabricated data)."""
    pool = get_db_pool()
    if pool is None:
        return {"events": []}

    async with pool.acquire() as conn:
        rows = await conn.fetch("SELECT * FROM get_recent_delivered_redemptions(5)")
    return {"events": [dict(r) for r in rows]}


@router.post("/redeem")
async def redeem_giftcard(payload: RedeemGiftcardRequest):
    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    fulfillment = await create_bitrefill_order(
        product_id=payload.product_id,
        face_value_usd=payload.face_value_usd,
        recipient_email=payload.recipient_email,
        user_locale=payload.user_locale,
    )

    async with pool.acquire() as conn:
        try:
            row = await conn.fetchrow(
                """
                SELECT * FROM redeem_giftcard(
                    $1::uuid, $2::varchar, $3::numeric, $4::varchar, $5::varchar,
                    $6::varchar, $7::text, $8::varchar, $9::text, $10::order_status
                )
                """,
                payload.user_id,
                payload.product_id,
                payload.face_value_usd,
                payload.recipient_email,
                payload.user_locale,
                fulfillment["bitrefill_invoice_id"],
                fulfillment["redemption_code"],
                fulfillment["redemption_pin"],
                fulfillment["redemption_url"],
                fulfillment["status"],
            )
        except Exception as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    return {
        "order_id": str(row["order_id"]),
        "new_available_balance_usd": float(row["new_available_balance_usd"]),
        "status": row["order_status_out"],
        "redemption_code": fulfillment["redemption_code"],
        "redemption_pin": fulfillment["redemption_pin"],
        "redemption_url": fulfillment["redemption_url"],
    }
