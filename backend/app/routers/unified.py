from datetime import date, datetime, timedelta, timezone
import hashlib
import json
from typing import Any, Dict, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request
import httpx
from pydantic import BaseModel, EmailStr

from ..auth import AuthUser, get_current_user, get_optional_user, require_admin
from ..config import settings
from ..database import get_db_pool
from ..services.bitrefill_service import CATEGORY_ORDER, create_bitrefill_order
from ..services.exchange_rates_sync import DEFAULT_SYMBOLS, sync_exchange_rates
from ..services.finance_engine import calculate_65_35_split, estimate_user_reward_usd
from ..services.ota_adapter import build_klook_official_deeplink
from ..services.travelpayouts_sync import (
    TRAVELPAYOUTS_ACTIONS_URL,
    reconcile_single_booking,
)

router = APIRouter(prefix="/api", tags=["Unified Frontend API"])


class UnifiedClickPayload(BaseModel):
    userId: Optional[str] = None
    otaCode: str = "klook"
    hotelId: Optional[str] = None
    hotelName: str
    city: str = ""
    checkIn: date
    checkOut: date
    adults: int = 2
    children: int = 0
    rooms: int = 1
    quotedPriceUsd: float
    displayCurrency: str = "USD"


class UnifiedProfilePayload(BaseModel):
    id: Optional[str] = None
    email: EmailStr
    fullName: str
    countryCode: str = "US"
    preferredLocale: str = "en-US"
    preferredCurrency: str = "USD"
    termsAccepted: bool = True
    termsVersion: str = "v1.0"
    marketingOptIn: bool = False


class UnifiedReconcilePayload(BaseModel):
    mode: str = "simulate_pending"
    userId: Optional[str] = None
    clickId: Optional[str] = None
    bookingAmountUsd: float = 600.0
    grossCommissionUsd: float = 39.0


class UnifiedRedeemPayload(BaseModel):
    userId: str
    productId: str
    faceValueUsd: float
    recipientEmail: EmailStr
    userLocale: str = "en-US"


@router.get("/bootstrap")
async def unified_bootstrap(
    request: Request,
    current_user: Optional[AuthUser] = Depends(get_optional_user),
):
    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    cf_country = (
        request.headers.get("CF-IPCountry")
        or request.headers.get("x-vercel-ip-country")
        or None
    )

    async with pool.acquire() as conn:
        rates_rows = await conn.fetch(
            "SELECT currency_code, rate_from_usd, symbol FROM exchange_rates"
        )

        hotels = await conn.fetch(
            "SELECT id, external_osm_id, name, city, country_code, stars, rating, base_nightly_usd, image_url, is_featured "
            "FROM hotels_directory ORDER BY is_featured DESC, rating DESC"
        )
        otas = await conn.fetch(
            "SELECT id, code, name, deeplink_template, base_commission_rate, is_active "
            "FROM ota_providers WHERE is_active = TRUE AND code <> 'hotellook' ORDER BY id ASC"
        )
        giftcards = await conn.fetch(
            "SELECT id, brand_name, category_group, country_code, currency, available_denominations, instructions_i18n, image_url, is_active "
            "FROM giftcard_catalog WHERE is_active = TRUE"
        )
        settings_rows = await conn.fetch("SELECT key, value FROM system_settings")

        social_proof_rows = []
        try:
            social_proof_rows = await conn.fetch("SELECT * FROM get_recent_delivered_redemptions(5)")
        except Exception:
            social_proof_rows = []

        profile_data = None
        ledger_data = []
        bookings_data = []
        orders_data = []

        if current_user:
            prof = await conn.fetchrow("SELECT * FROM profiles WHERE id = $1::uuid", current_user.id)

            if prof:
                is_admin = str(prof["role"]) == "admin"
                profile_data = {
                    "id": str(prof["id"]),
                    "email": prof["email"],
                    "full_name": prof["full_name"],
                    "role": str(prof["role"]),
                    "country_code": prof["country_code"],
                    "preferred_locale": prof["preferred_locale"],
                    "preferred_currency": prof["preferred_currency"],
                    "marketing_opt_in": bool(prof["marketing_opt_in"]),
                    "pending_balance_usd": float(prof["pending_balance_usd"]),
                    "available_balance_usd": float(prof["available_balance_usd"]),
                    "terms_version": prof["terms_version"],
                }
                l_rows = await conn.fetch(
                    "SELECT id, transaction_type, reference_id, amount_usd, balance_after_usd, description_i18n, created_at "
                    "FROM wallet_ledger WHERE user_id = $1::uuid ORDER BY created_at DESC LIMIT 25",
                    prof["id"],
                )
                for l in l_rows:
                    desc = l["description_i18n"]
                    if isinstance(desc, str):
                        desc = json.loads(desc)
                    ledger_data.append(
                        {
                            "id": str(l["id"]),
                            "transaction_type": str(l["transaction_type"]),
                            "reference_id": str(l["reference_id"]) if l["reference_id"] else None,
                            "amount_usd": float(l["amount_usd"]),
                            "balance_after_usd": float(l["balance_after_usd"]),
                            "description_i18n": desc,
                            "created_at": l["created_at"].isoformat(),
                        }
                    )

                b_rows = await conn.fetch(
                    "SELECT * FROM hotel_bookings WHERE user_id = $1::uuid ORDER BY synced_at DESC LIMIT 15",
                    prof["id"],
                )
                for b in b_rows:
                    booking_entry = {
                        "id": str(b["id"]),
                        "click_id": str(b["click_id"]) if b["click_id"] else None,
                        "user_id": str(b["user_id"]),
                        "external_booking_ref": b["external_booking_ref"],
                        "booking_amount_usd": float(b["booking_amount_usd"]),
                        "user_reward_usd": float(b["user_reward_usd"]),
                        "status": str(b["status"]),
                        "checkout_date": b["checkout_date"].isoformat() if b["checkout_date"] else None,
                        "synced_at": b["synced_at"].isoformat() if b["synced_at"] else None,
                    }
                    if is_admin:
                        booking_entry["gross_commission_usd"] = float(b["gross_commission_usd"])
                        booking_entry["cloud_fund_usd"] = float(b["cloud_fund_usd"])
                        booking_entry["net_profit_usd"] = float(b["net_profit_usd"])
                    bookings_data.append(booking_entry)

                o_rows = await conn.fetch(
                    """
                    SELECT o.*, c.brand_name, c.instructions_i18n
                    FROM giftcard_orders o
                    JOIN giftcard_catalog c ON c.id = o.product_id
                    WHERE o.user_id = $1::uuid
                    ORDER BY o.created_at DESC
                    LIMIT 15
                    """,
                    prof["id"],
                )
                for o in o_rows:
                    instr = o["instructions_i18n"]
                    if isinstance(instr, str):
                        instr = json.loads(instr)
                    orders_data.append(
                        {
                            "id": str(o["id"]),
                            "brand_name": o["brand_name"],
                            "face_value_usd": float(o["face_value_usd"]),
                            "redemption_code": o["redemption_code"],
                            "redemption_pin": o["redemption_pin"],
                            "redemption_url": o["redemption_url"],
                            "status": str(o["status"]),
                            "instructions_i18n": instr,
                            "created_at": o["created_at"].isoformat(),
                        }
                    )

    rates_map: Dict[str, Dict[str, Any]] = {
        code: {"rate_from_usd": 1.0 if code == "USD" else 0.0, "symbol": sym}
        for code, sym in DEFAULT_SYMBOLS.items()
    }
    for r in rates_rows:
        rates_map[r["currency_code"]] = {
            "rate_from_usd": float(r["rate_from_usd"]),
            "symbol": r["symbol"],
        }

    giftcards_list = []
    for g in giftcards:
        denoms = g["available_denominations"]
        if isinstance(denoms, str):
            denoms = json.loads(denoms)
        instr = g["instructions_i18n"]
        if isinstance(instr, str):
            instr = json.loads(instr)
        giftcards_list.append(
            {
                "id": g["id"],
                "brand_name": g["brand_name"],
                "category_group": g["category_group"],
                "country_code": g["country_code"],
                "currency": g["currency"],
                "available_denominations": denoms,
                "instructions_i18n": instr,
                "image_url": g["image_url"],
                "is_active": g["is_active"],
            }
        )

    giftcards_list.sort(
        key=lambda item: CATEGORY_ORDER.index(item["category_group"])
        if item["category_group"] in CATEGORY_ORDER
        else 99
    )

    return {
        "detectedCountry": cf_country,
        "sandboxMode": settings.bitrefill_env.lower() != "production",
        "hotels": [
            {
                "id": str(h["id"]),
                "external_osm_id": h["external_osm_id"],
                "name": h["name"],
                "city": h["city"],
                "country_code": h["country_code"],
                "stars": h["stars"],
                "rating": float(h["rating"] or 8.8),
                "base_nightly_usd": float(h["base_nightly_usd"]),
                "image_url": h["image_url"],
                "is_featured": bool(h["is_featured"]),
            }
            for h in hotels
        ],
        "otas": [
            {
                **dict(o),
                "base_commission_rate": float(o["base_commission_rate"]),
            }
            for o in otas
        ],
        "rates": rates_map,
        "giftcards": giftcards_list,
        "categoryOrder": CATEGORY_ORDER,
        "socialProof": [
            {
                "order_id": str(sp["order_id"]),
                "masked_name": sp["masked_name"],
                "brand_name": sp["brand_name"],
                "face_value_usd": float(sp["face_value_usd"]),
                "created_at": sp["created_at"].isoformat(),
            }
            for sp in social_proof_rows
        ],
        "profile": profile_data,
        "ledger": ledger_data,
        "bookings": bookings_data,
        "orders": orders_data,
    }


@router.post("/clicks")
async def unified_clicks(
    payload: UnifiedClickPayload,
    current_user: Optional[AuthUser] = Depends(get_optional_user),
):
    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    async with pool.acquire() as conn:
        ota = await conn.fetchrow(
            "SELECT id, code, name, base_commission_rate, deeplink_template FROM ota_providers WHERE code = $1 AND is_active = TRUE",
            payload.otaCode,
        )
        if not ota:
            raise HTTPException(status_code=404, detail="OTA provider unavailable")

        est_reward = estimate_user_reward_usd(
            payload.quotedPriceUsd, float(ota["base_commission_rate"])
        )
        click_id = str(uuid.uuid4())
        persisted = False

        if current_user:
            exists = await conn.fetchval(
                "SELECT id FROM profiles WHERE id = $1::uuid",
                current_user.id,
            )
            if exists:
                row = await conn.fetchrow(
                    """
                    INSERT INTO affiliate_clicks (
                        user_id, ota_id, hotel_id, hotel_name, check_in, check_out,
                        adults_count, children_count, rooms_count, quoted_price_usd,
                        display_currency, estimated_reward_usd
                    ) VALUES ($1::uuid, $2, $3::uuid, $4, $5, $6, $7, $8, $9, $10, $11, $12)
                    RETURNING id
                    """,
                    current_user.id,
                    ota["id"],
                    payload.hotelId,
                    payload.hotelName,
                    payload.checkIn,
                    payload.checkOut,
                    payload.adults,
                    payload.children,
                    payload.rooms,
                    payload.quotedPriceUsd,
                    payload.displayCurrency.upper()[:3],
                    est_reward,
                )
                click_id = str(row["id"])
                persisted = True

    if payload.otaCode == "klook":
        redirect_url = build_klook_official_deeplink(
            city=payload.city,
            hotel_name=payload.hotelName,
            check_in=payload.checkIn,
            check_out=payload.checkOut,
            adults=payload.adults,
            children=payload.children,
            rooms=payload.rooms,
            sub_id_suffix=click_id,
        )
    else:
        from urllib.parse import quote
        hotel_query = quote(f"{payload.hotelName}, {payload.city}".strip())
        redirect_url = (
            ota["deeplink_template"]
            .replace("{hotel_query}", hotel_query)
            .replace("{city}", quote(payload.city or payload.hotelName))
            .replace("{check_in}", payload.checkIn.isoformat())
            .replace("{check_out}", payload.checkOut.isoformat())
            .replace("{adults}", str(min(max(payload.adults, 1), 30)))
            .replace("{children}", str(min(max(payload.children, 0), 10)))
            .replace("{rooms}", str(min(max(payload.rooms, 1), 10)))
        )

    return {
        "clickId": click_id,
        "persisted": persisted,
        "estimatedRewardUsd": est_reward,
        "redirectUrl": redirect_url,
    }


@router.post("/profile")
async def unified_profile(
    request: Request,
    payload: UnifiedProfilePayload,
    current_user: AuthUser = Depends(get_current_user),
):
    if not payload.termsAccepted:
        raise HTTPException(status_code=400, detail="Clickwrap terms acceptance is required")

    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    forwarded = (
        request.headers.get("cf-connecting-ip")
        or request.headers.get("x-forwarded-for")
        or "127.0.0.1"
    )
    ip_hash = hashlib.sha256(forwarded.split(",")[0].strip().encode("utf-8")).hexdigest()

    async with pool.acquire() as conn:
        existing_by_id = await conn.fetchrow(
            "SELECT id FROM profiles WHERE id = $1::uuid",
            current_user.id,
        )
        if existing_by_id:
            row = await conn.fetchrow(
                """
                UPDATE profiles SET
                    full_name = $2,
                    country_code = UPPER($3),
                    preferred_locale = $4,
                    preferred_currency = UPPER($5),
                    marketing_opt_in = $6,
                    marketing_opt_in_at = CASE
                        WHEN $6 AND profiles.marketing_opt_in = FALSE THEN NOW()
                        ELSE profiles.marketing_opt_in_at
                    END
                WHERE id = $1::uuid
                RETURNING *
                """,
                current_user.id,
                payload.fullName.strip()[:150],
                payload.countryCode[:2],
                payload.preferredLocale,
                payload.preferredCurrency[:3],
                payload.marketingOptIn,
            )
        else:
            row = await conn.fetchrow(
                """
                INSERT INTO profiles (
                    id, email, full_name, country_code, preferred_locale, preferred_currency,
                    terms_accepted_at, terms_version, registration_ip_hash,
                    marketing_opt_in, marketing_opt_in_at
                ) VALUES (
                    $1::uuid,
                    LOWER($2), $3, UPPER($4), $5, UPPER($6),
                    NOW(), $7, $8, $9, CASE WHEN $9 THEN NOW() ELSE NULL END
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
                RETURNING *
                """,
                current_user.id,
                current_user.email,
                payload.fullName.strip()[:150],
                payload.countryCode[:2],
                payload.preferredLocale,
                payload.preferredCurrency[:3],
                payload.termsVersion,
                ip_hash,
                payload.marketingOptIn,
            )

    return {
        "profile": {
            "id": str(row["id"]),
            "email": row["email"],
            "full_name": row["full_name"],
            "role": str(row["role"]),
            "country_code": row["country_code"],
            "preferred_locale": row["preferred_locale"],
            "preferred_currency": row["preferred_currency"],
            "marketing_opt_in": bool(row["marketing_opt_in"]),
            "pending_balance_usd": float(row["pending_balance_usd"]),
            "available_balance_usd": float(row["available_balance_usd"]),
            "terms_version": row["terms_version"],
        }
    }


@router.post("/reconcile")
async def unified_reconcile(
    payload: UnifiedReconcilePayload,
    admin_user: AuthUser = Depends(require_admin),
):
    target_user_id = payload.userId or admin_user.id

    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    if payload.mode == "travelpayouts_sync":
        if not settings.travelpayouts_api_token:
            raise HTTPException(status_code=400, detail="TRAVELPAYOUTS_API_TOKEN is not configured")
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(
                f"{TRAVELPAYOUTS_ACTIONS_URL}?limit=50",
                headers={"X-Access-Token": settings.travelpayouts_api_token},
            )
            if resp.status_code != 200:
                return {
                    "synced": 0,
                    "apiStatus": resp.status_code,
                    "message": "Travelpayouts API responded with non-200 status",
                    "detail": resp.text[:250],
                }
            data = resp.json()
            actions = data.get("actions") or data.get("data") or []
            return {
                "synced": 0,
                "apiStatus": 200,
                "fetchedActions": len(actions) if isinstance(actions, list) else 0,
                "message": f"Connected to Travelpayouts Finance API v2 ({len(actions) if isinstance(actions, list) else 0} actions returned).",
            }

    async with pool.acquire() as conn:
        if payload.mode == "simulate_pending":
            ext_ref = f"TP-KLOOK-SANDBOX-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
            checkout = date.today() + timedelta(days=7)
            res = await reconcile_single_booking(
                conn=conn,
                user_id=target_user_id,
                click_id=payload.clickId,
                external_booking_ref=ext_ref,
                booking_amount_usd=payload.bookingAmountUsd,
                gross_commission_usd=payload.grossCommissionUsd,
                status="pending",
                checkout_date=checkout,
                is_sandbox=True,
            )
            split = calculate_65_35_split(payload.grossCommissionUsd)
            return {
                "split": {
                    "grossCommissionUsd": split["gross_commission_usd"],
                    "userRewardUsd": split["user_reward_usd"],
                    "cloudFundUsd": split["cloud_fund_usd"],
                    "netProfitUsd": split["net_profit_usd"],
                },
                "pendingBalanceUsd": res["pending_balance_usd"],
                "message": f"Sandbox booking simulated (+${split['user_reward_usd']:.2f} USD pending).",
            }

        if payload.mode == "confirm_checkout":
            async with conn.transaction():
                pending_rows = await conn.fetch(
                    "SELECT id, external_booking_ref, user_reward_usd, is_sandbox FROM hotel_bookings WHERE user_id = $1::uuid AND status = 'pending'",
                    target_user_id,
                )
                if not pending_rows:
                    return {"releasedCount": 0, "releasedAmountUsd": 0, "message": "No pending bookings to release."}

                prof = await conn.fetchrow(
                    "SELECT pending_balance_usd, available_balance_usd FROM profiles WHERE id = $1::uuid FOR UPDATE",
                    target_user_id,
                )
                if not prof:
                    raise HTTPException(status_code=404, detail="Profile not found")

                total_release = round(sum(float(r["user_reward_usd"]) for r in pending_rows), 2)
                new_pending = max(0.0, round(float(prof["pending_balance_usd"]) - total_release, 2))
                new_available = round(float(prof["available_balance_usd"]) + total_release, 2)

                for b in pending_rows:
                    await conn.execute(
                        "UPDATE hotel_bookings SET status = 'approved', synced_at = NOW() WHERE id = $1",
                        b["id"],
                    )
                    await conn.execute(
                        """
                        INSERT INTO wallet_ledger (user_id, transaction_type, reference_id, amount_usd, balance_after_usd, description_i18n, is_sandbox)
                        VALUES ($1::uuid, 'booking_confirmed', $2, $3, $4, $5::jsonb, $6)
                        """,
                        target_user_id,
                        b["id"],
                        float(b["user_reward_usd"]),
                        new_available,
                        json.dumps(
                            {
                                "en": f"Released after check-out verification ({b['external_booking_ref']})",
                                "es": f"Saldo liberado tras check-in/check-out verificado ({b['external_booking_ref']})",
                            }
                        ),
                        bool(b["is_sandbox"]),
                    )

                await conn.execute(
                    "UPDATE profiles SET pending_balance_usd = $1, available_balance_usd = $2 WHERE id = $3::uuid",
                    new_pending,
                    new_available,
                    target_user_id,
                )

                return {
                    "releasedCount": len(pending_rows),
                    "releasedAmountUsd": total_release,
                    "pendingBalanceUsd": new_pending,
                    "availableBalanceUsd": new_available,
                    "message": f"Released ${total_release:.2f} USD to available balance.",
                }

        if payload.mode == "reset_sandbox":
            async with conn.transaction():
                await conn.fetchrow(
                    "SELECT id FROM profiles WHERE id = $1::uuid FOR UPDATE",
                    target_user_id,
                )
                await conn.execute(
                    "DELETE FROM wallet_ledger WHERE user_id = $1::uuid AND is_sandbox = TRUE",
                    target_user_id,
                )
                await conn.execute(
                    "DELETE FROM giftcard_orders WHERE user_id = $1::uuid AND is_sandbox = TRUE",
                    target_user_id,
                )
                await conn.execute(
                    "DELETE FROM hotel_bookings WHERE user_id = $1::uuid AND is_sandbox = TRUE",
                    target_user_id,
                )
                await conn.execute(
                    "DELETE FROM affiliate_clicks WHERE user_id = $1::uuid AND is_sandbox = TRUE",
                    target_user_id,
                )

                real_pending = await conn.fetchval(
                    "SELECT COALESCE(SUM(user_reward_usd), 0) FROM hotel_bookings WHERE user_id = $1::uuid AND status = 'pending' AND is_sandbox = FALSE",
                    target_user_id,
                )
                real_credits = await conn.fetchval(
                    "SELECT COALESCE(SUM(user_reward_usd), 0) FROM hotel_bookings WHERE user_id = $1::uuid AND status IN ('approved', 'paid') AND is_sandbox = FALSE",
                    target_user_id,
                )
                real_spent = await conn.fetchval(
                    "SELECT COALESCE(SUM(face_value_usd), 0) FROM giftcard_orders WHERE user_id = $1::uuid AND status <> 'failed' AND is_sandbox = FALSE",
                    target_user_id,
                )
                clean_pending = max(0.0, round(float(real_pending or 0), 2))
                clean_available = max(0.0, round(float(real_credits or 0) - float(real_spent or 0), 2))

                await conn.execute(
                    "UPDATE profiles SET pending_balance_usd = $1, available_balance_usd = $2 WHERE id = $3::uuid",
                    clean_pending,
                    clean_available,
                    target_user_id,
                )

                return {
                    "pendingBalanceUsd": clean_pending,
                    "availableBalanceUsd": clean_available,
                    "message": "Sandbox test data cleared. Account balances restored to production state.",
                }

    raise HTTPException(status_code=400, detail="Unsupported reconcile mode")


@router.post("/redeem")
async def unified_redeem(
    payload: UnifiedRedeemPayload,
    current_user: AuthUser = Depends(get_current_user),
):
    if payload.faceValueUsd < 10:
        raise HTTPException(status_code=400, detail="Minimum Gift Card redemption is $10.00 USD")

    pool = get_db_pool()
    if pool is None:
        raise HTTPException(status_code=503, detail="Database pool unavailable")

    reservation_invoice_id = f"brf_res_{uuid.uuid4().hex[:16]}"
    recipient_email = current_user.email
    is_sandbox = settings.bitrefill_env.lower() != "production"

    # Phase 1 (Atomic Reserve): Lock row & deduct balance BEFORE calling external Bitrefill API
    async with pool.acquire() as conn:
        try:
            reserved = await conn.fetchrow(
                """
                SELECT * FROM public.redeem_giftcard(
                    $1::uuid, $2::varchar, $3::numeric, $4::varchar, $5::varchar,
                    $6::varchar, NULL, NULL, NULL, 'processing'::order_status, $7::boolean
                )
                """,
                current_user.id,
                payload.productId,
                payload.faceValueUsd,
                recipient_email,
                payload.userLocale,
                reservation_invoice_id,
                is_sandbox,
            )
        except Exception as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    order_id = reserved["order_id"]

    # Phase 2 (External Fulfillment): Call Bitrefill after DB balance is safely reserved
    try:
        fulfillment = await create_bitrefill_order(
            product_id=payload.productId,
            face_value_usd=payload.faceValueUsd,
            recipient_email=recipient_email,
            user_locale=payload.userLocale,
        )
    except Exception as exc:
        # Phase 2 Compensating Rollback: Refund reserved balance if Bitrefill fails
        async with pool.acquire() as conn:
            async with conn.transaction():
                prof = await conn.fetchrow(
                    "SELECT available_balance_usd FROM profiles WHERE id = $1::uuid FOR UPDATE",
                    current_user.id,
                )
                refunded_bal = round(
                    float(prof["available_balance_usd"] if prof else 0.0) + float(payload.faceValueUsd),
                    2,
                )
                await conn.execute(
                    "UPDATE profiles SET available_balance_usd = $1 WHERE id = $2::uuid",
                    refunded_bal,
                    current_user.id,
                )
                await conn.execute(
                    "UPDATE giftcard_orders SET status = 'failed'::order_status WHERE id = $1",
                    order_id,
                )
                await conn.execute(
                    """
                    INSERT INTO wallet_ledger (user_id, transaction_type, reference_id, amount_usd, balance_after_usd, description_i18n, is_sandbox)
                    VALUES ($1::uuid, 'admin_adjustment', $2, $3, $4, $5::jsonb, $6)
                    """,
                    current_user.id,
                    order_id,
                    float(payload.faceValueUsd),
                    refunded_bal,
                    json.dumps(
                        {
                            "en": "Automatic refund: Gift Card provider temporarily unavailable",
                            "es": "Reembolso automático: proveedor de Gift Card no disponible temporalmente",
                        }
                    ),
                    is_sandbox,
                )
        raise HTTPException(
            status_code=502,
            detail="Gift card fulfillment provider failed. Your balance has been refunded.",
        ) from exc

    # Phase 3 (Finalize Order): Persist delivered code/pin/url
    async with pool.acquire() as conn:
        await conn.execute(
            """
            UPDATE giftcard_orders
            SET bitrefill_invoice_id = COALESCE($2, bitrefill_invoice_id),
                redemption_code = $3,
                redemption_pin = $4,
                redemption_url = $5,
                status = $6::order_status
            WHERE id = $1
            """,
            order_id,
            fulfillment.get("bitrefill_invoice_id"),
            fulfillment.get("redemption_code"),
            fulfillment.get("redemption_pin"),
            fulfillment.get("redemption_url"),
            fulfillment.get("status", "processing"),
        )

    return {
        "orderId": str(order_id),
        "newAvailableBalanceUsd": float(reserved["new_available_balance_usd"]),
        "wholesaleCostUsd": float(reserved["wholesale_cost_usd"]),
        "status": str(fulfillment.get("status", "processing")),
        "redemptionCode": fulfillment.get("redemption_code"),
        "redemptionPin": fulfillment.get("redemption_pin"),
        "redemptionUrl": fulfillment.get("redemption_url"),
    }
