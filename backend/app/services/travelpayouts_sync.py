from datetime import date
import json
from typing import Any, Dict, List
import httpx

from ..config import settings
from ..database import get_db_pool
from .finance_engine import calculate_65_35_split

TRAVELPAYOUTS_ACTIONS_URL = "https://api.travelpayouts.com/finance/v2/get_user_actions_affecting_balance"


async def fetch_travelpayouts_actions() -> List[Dict[str, Any]]:
    if not settings.travelpayouts_api_token:
        return []

    headers = {"X-Access-Token": settings.travelpayouts_api_token}
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(TRAVELPAYOUTS_ACTIONS_URL, headers=headers)
        if resp.status_code != 200:
            return []
        payload = resp.json()
        if isinstance(payload, dict):
            return payload.get("data", payload.get("actions", [])) or []
        if isinstance(payload, list):
            return payload
        return []


async def sync_travelpayouts_bookings() -> Dict[str, Any]:
    """
    Runs every 6 hours via APScheduler to reconcile real affiliate actions from Travelpayouts
    by matching `sub_id` (`BookBack_<click_id>`) and applying the 65/35 financial split.
    """
    actions = await fetch_travelpayouts_actions()
    pool = get_db_pool()
    synced = 0

    if pool is None or not actions:
        return {"fetched_actions": len(actions), "synced": synced}

    async with pool.acquire() as conn:
        for action in actions:
            sub_id = str(action.get("sub_id") or "")
            if not sub_id.startswith("BookBack_"):
                continue
            click_id = sub_id.replace("BookBack_", "", 1)
            ext_ref = str(action.get("action_id") or action.get("id") or "")
            if not ext_ref:
                continue

            click_row = await conn.fetchrow(
                "SELECT id, user_id, check_out FROM affiliate_clicks WHERE id::text = $1",
                click_id,
            )
            if not click_row:
                continue

            booking_amount = float(action.get("price_usd") or action.get("amount") or 0)
            gross_commission = float(action.get("profit_usd") or action.get("profit") or 0)
            raw_state = str(action.get("state") or "pending").lower()
            mapped_status = "paid" if raw_state in ("paid", "approved") else (
                "cancelled" if raw_state in ("cancelled", "declined") else "pending"
            )
            if gross_commission <= 0:
                continue

            split = calculate_65_35_split(gross_commission)
            await reconcile_single_booking(
                conn=conn,
                user_id=str(click_row["user_id"]),
                click_id=str(click_row["id"]),
                external_booking_ref=ext_ref,
                booking_amount_usd=booking_amount,
                gross_commission_usd=split["gross_commission_usd"],
                status=mapped_status,
                checkout_date=click_row["check_out"],
            )
            synced += 1

    return {"fetched_actions": len(actions), "synced": synced}


async def reconcile_single_booking(
    conn: Any,
    user_id: str,
    click_id: str | None,
    external_booking_ref: str,
    booking_amount_usd: float,
    gross_commission_usd: float,
    status: str,
    checkout_date: date,
    is_sandbox: bool = False,
) -> Dict[str, Any]:
    split = calculate_65_35_split(gross_commission_usd)
    user_reward = split["user_reward_usd"]
    cloud_fund = split["cloud_fund_usd"]
    net_profit = split["net_profit_usd"]

    async with conn.transaction():
        existing = await conn.fetchrow(
            "SELECT id, status, user_reward_usd FROM hotel_bookings WHERE external_booking_ref = $1 FOR UPDATE",
            external_booking_ref,
        )
        profile = await conn.fetchrow(
            "SELECT pending_balance_usd, available_balance_usd FROM profiles WHERE id = $1::uuid FOR UPDATE",
            user_id,
        )
        if not profile:
            raise ValueError("PROFILE_NOT_FOUND")

        pending_bal = float(profile["pending_balance_usd"])
        available_bal = float(profile["available_balance_usd"])

        if not existing:
            booking_row = await conn.fetchrow(
                """
                INSERT INTO hotel_bookings (
                    click_id, user_id, external_booking_ref, booking_amount_usd,
                    gross_commission_usd, user_reward_usd, cloud_fund_usd, net_profit_usd,
                    status, checkout_date, is_sandbox
                ) VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7, $8, $9::booking_status, $10, $11)
                RETURNING id
                """,
                click_id,
                user_id,
                external_booking_ref,
                booking_amount_usd,
                gross_commission_usd,
                user_reward,
                cloud_fund,
                net_profit,
                status,
                checkout_date,
                is_sandbox,
            )
            booking_id = booking_row["id"]

            if status == "pending":
                pending_bal = round(pending_bal + user_reward, 2)
                tx_type = "booking_pending"
                desc = {
                    "en": f"Pending travel credit from booking {external_booking_ref} (35% of real profit)",
                    "es": f"Crédito de viaje pendiente de reserva {external_booking_ref} (35% ganancia real)",
                }
                bal_after = pending_bal
            elif status in ("approved", "paid"):
                available_bal = round(available_bal + user_reward, 2)
                tx_type = "booking_confirmed"
                desc = {
                    "en": f"Released travel credit from verified stay {external_booking_ref}",
                    "es": f"Crédito de viaje liberado tras check-out verificado {external_booking_ref}",
                }
                bal_after = available_bal
            else:
                tx_type = "booking_cancelled"
                desc = {
                    "en": f"Cancelled booking {external_booking_ref}",
                    "es": f"Reserva cancelada {external_booking_ref}",
                }
                bal_after = available_bal

            await conn.execute(
                "UPDATE profiles SET pending_balance_usd = $1, available_balance_usd = $2 WHERE id = $3::uuid",
                pending_bal,
                available_bal,
                user_id,
            )
            await conn.execute(
                """
                INSERT INTO wallet_ledger (user_id, transaction_type, reference_id, amount_usd, balance_after_usd, description_i18n, is_sandbox)
                VALUES ($1::uuid, $2::ledger_tx_type, $3, $4, $5, $6::jsonb, $7)
                """,
                user_id,
                tx_type,
                booking_id,
                user_reward if status != "cancelled" else 0.0,
                bal_after,
                json.dumps(desc),
                is_sandbox,
            )
        else:
            prev_status = str(existing["status"])
            prev_reward = float(existing["user_reward_usd"])
            if prev_status == "pending" and status in ("approved", "paid"):
                pending_bal = max(0.0, round(pending_bal - prev_reward, 2))
                available_bal = round(available_bal + prev_reward, 2)
                await conn.execute(
                    "UPDATE hotel_bookings SET status = $1::booking_status, synced_at = NOW() WHERE id = $2",
                    status,
                    existing["id"],
                )
                await conn.execute(
                    "UPDATE profiles SET pending_balance_usd = $1, available_balance_usd = $2 WHERE id = $3::uuid",
                    pending_bal,
                    available_bal,
                    user_id,
                )
                await conn.execute(
                    """
                    INSERT INTO wallet_ledger (user_id, transaction_type, reference_id, amount_usd, balance_after_usd, description_i18n)
                    VALUES ($1::uuid, 'booking_confirmed', $2, $3, $4, $5::jsonb)
                    """,
                    user_id,
                    existing["id"],
                    prev_reward,
                    available_bal,
                    json.dumps(
                        {
                            "en": f"Booking {external_booking_ref} confirmed after check-out",
                            "es": f"Reserva {external_booking_ref} liberada tras check-out",
                        }
                    ),
                )
            elif prev_status == "pending" and status == "cancelled":
                pending_bal = max(0.0, round(pending_bal - prev_reward, 2))
                await conn.execute(
                    "UPDATE hotel_bookings SET status = 'cancelled'::booking_status, synced_at = NOW() WHERE id = $1",
                    existing["id"],
                )
                await conn.execute(
                    "UPDATE profiles SET pending_balance_usd = $1 WHERE id = $2::uuid",
                    pending_bal,
                    user_id,
                )
                await conn.execute(
                    """
                    INSERT INTO wallet_ledger (user_id, transaction_type, reference_id, amount_usd, balance_after_usd, description_i18n)
                    VALUES ($1::uuid, 'booking_cancelled', $2, $3, $4, $5::jsonb)
                    """,
                    user_id,
                    existing["id"],
                    -prev_reward,
                    available_bal,
                    json.dumps(
                        {
                            "en": f"Cancelled booking {external_booking_ref} removed from pending balance",
                            "es": f"Reserva cancelada {external_booking_ref} descontada del saldo pendiente",
                        }
                    ),
                )

    return {
        "external_booking_ref": external_booking_ref,
        "status": status,
        "split": split,
        "pending_balance_usd": pending_bal,
        "available_balance_usd": available_bal,
    }
