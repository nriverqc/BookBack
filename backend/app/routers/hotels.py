from datetime import date, timedelta
import json
from fastapi import APIRouter, HTTPException, Query
from ..database import get_db_pool
from ..models import SearchHotelsRequest, TrackClickRequest
from ..services.finance_engine import estimate_user_reward_usd
from ..services.ota_adapter import (
    build_hotel_comparison_cards,
    build_klook_official_deeplink,
)

router = APIRouter(prefix="/api/hotels", tags=["Hotels & Multi-OTA"])


@router.get("/showcase")
async def get_home_showcase(
    destination: str = Query(default=""),
    check_in: date = Query(default_factory=lambda: date.today() + timedelta(days=14)),
    check_out: date = Query(default_factory=lambda: date.today() + timedelta(days=17)),
    adults: int = Query(default=2, ge=1, le=50),
    children: int = Query(default=0, ge=0, le=30),
    rooms: int = Query(default=1, ge=1, le=20),
):
    if check_out <= check_in:
        raise HTTPException(status_code=400, detail="check_out must be after check_in")

    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    async with pool.acquire() as conn:
        if destination.strip():
            hotels = await conn.fetch(
                """
                SELECT * FROM hotels_directory
                WHERE LOWER(city) LIKE LOWER($1) OR LOWER(name) LIKE LOWER($1) OR LOWER(country_code) = LOWER($2)
                ORDER BY is_featured DESC, rating DESC
                """,
                f"%{destination.strip()}%",
                destination.strip(),
            )
        else:
            hotels = await conn.fetch(
                "SELECT * FROM hotels_directory ORDER BY is_featured DESC, rating DESC"
            )

        ota_rows = await conn.fetch(
            "SELECT * FROM ota_providers WHERE is_active = TRUE AND code <> 'hotellook' ORDER BY id ASC"
        )

    cards = build_hotel_comparison_cards(
        hotels=[dict(h) for h in hotels],
        ota_rows=[dict(o) for o in ota_rows],
        check_in=check_in,
        check_out=check_out,
        adults=adults,
        children=children,
        rooms=rooms,
    )
    return {"count": len(cards), "hotels": [c.model_dump() for c in cards]}


@router.post("/search")
async def search_hotels(payload: SearchHotelsRequest):
    return await get_home_showcase(
        destination=payload.destination,
        check_in=payload.check_in,
        check_out=payload.check_out,
        adults=payload.adults,
        children=payload.children,
        rooms=payload.rooms,
    )


@router.post("/click")
async def register_affiliate_click(payload: TrackClickRequest):
    if payload.check_out <= payload.check_in:
        raise HTTPException(status_code=400, detail="Invalid stay dates")

    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    async with pool.acquire() as conn:
        ota = await conn.fetchrow(
            "SELECT id, code, name, base_commission_rate, deeplink_template FROM ota_providers WHERE code = $1",
            payload.ota_code,
        )
        if not ota:
            raise HTTPException(status_code=404, detail="OTA provider not found")

        est_reward = estimate_user_reward_usd(
            payload.quoted_price_usd, float(ota["base_commission_rate"])
        )
        row = await conn.fetchrow(
            """
            INSERT INTO affiliate_clicks (
                user_id, ota_id, hotel_id, hotel_name, check_in, check_out,
                adults_count, children_count, rooms_count, quoted_price_usd,
                display_currency, estimated_reward_usd
            ) VALUES ($1::uuid, $2, $3::uuid, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING id
            """,
            payload.user_id,
            ota["id"],
            payload.hotel_id,
            payload.hotel_name,
            payload.check_in,
            payload.check_out,
            payload.adults_count,
            payload.children_count,
            payload.rooms_count,
            payload.quoted_price_usd,
            payload.display_currency,
            est_reward,
        )

    click_id = str(row["id"])
    if payload.ota_code == "klook":
        redirect_url = build_klook_official_deeplink(
            city=payload.city,
            hotel_name=payload.hotel_name,
            check_in=payload.check_in,
            check_out=payload.check_out,
            adults=payload.adults_count,
            children=payload.children_count,
            rooms=payload.rooms_count,
            sub_id_suffix=click_id,
        )
    else:
        from urllib.parse import quote
        hotel_query = quote(f"{payload.hotel_name}, {payload.city}".strip())
        redirect_url = (
            ota["deeplink_template"]
            .replace("{hotel_query}", hotel_query)
            .replace("{city}", quote(payload.city or payload.hotel_name))
            .replace("{check_in}", payload.check_in.isoformat())
            .replace("{check_out}", payload.check_out.isoformat())
            .replace("{adults}", str(min(payload.adults_count, 30)))
            .replace("{children}", str(min(payload.children_count, 10)))
            .replace("{rooms}", str(min(payload.rooms_count, 10)))
        )

    return {
        "click_id": click_id,
        "estimated_reward_usd": est_reward,
        "redirect_url": redirect_url,
    }
