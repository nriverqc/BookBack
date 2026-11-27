from typing import Any, Dict, List
import uuid
import httpx

from ..config import settings

CATEGORY_ORDER = ["hotels_travel", "mobility", "shopping", "entertainment", "prepaid"]


def _infer_category(raw_categories: List[str]) -> str:
    joined = " ".join(c.lower() for c in raw_categories)
    if any(k in joined for k in ("travel", "hotel", "flight", "airline", "airbnb")):
        return "hotels_travel"
    if any(k in joined for k in ("transport", "ride", "taxi", "uber", "mobility")):
        return "mobility"
    if any(k in joined for k in ("game", "entertainment", "music", "stream", "video")):
        return "entertainment"
    if any(k in joined for k in ("prepaid", "visa", "mastercard", "payment")):
        return "prepaid"
    return "shopping"


async def fetch_bitrefill_products(country_code: str = "US") -> List[Dict[str, Any]]:
    if not settings.bitrefill_api_token:
        return []

    headers = {"Authorization": f"Bearer {settings.bitrefill_api_token}"}
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(
            f"{settings.bitrefill_api_base_url}/products",
            headers=headers,
            params={"country": country_code.upper()},
        )
        if resp.status_code != 200:
            return []
        data = resp.json()
        products = data.get("data", []) if isinstance(data, dict) else []
        normalized = []
        for item in products:
            normalized.append(
                {
                    "id": item.get("id"),
                    "brand_name": item.get("name"),
                    "category_group": _infer_category(item.get("categories") or []),
                    "country_code": country_code.upper(),
                    "currency": item.get("currency", "USD"),
                    "available_denominations": [
                        p.get("value") for p in (item.get("packages") or []) if p.get("value")
                    ]
                    or [10, 25, 50],
                }
            )
        normalized.sort(
            key=lambda p: CATEGORY_ORDER.index(p["category_group"])
            if p["category_group"] in CATEGORY_ORDER
            else 99
        )
        return normalized


async def create_bitrefill_order(
    product_id: str,
    face_value_usd: float,
    recipient_email: str,
    user_locale: str,
) -> Dict[str, Any]:
    """
    Calls Bitrefill Personal API v2 (`POST /v2/orders`) when `BITREFILL_API_TOKEN` is set
    and `BITREFILL_ENV=production`. Otherwise runs in safe sandbox mode without external spend.
    """
    if settings.bitrefill_api_token and settings.bitrefill_env == "production":
        headers = {
            "Authorization": f"Bearer {settings.bitrefill_api_token}",
            "Content-Type": "application/json",
        }
        payload = {
            "products": [{"product_id": product_id, "value": face_value_usd, "quantity": 1}],
            "paymentMethod": "balance",
            "recipient_email": recipient_email,
            "user_locale": user_locale,
        }
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(
                f"{settings.bitrefill_api_base_url}/orders",
                headers=headers,
                json=payload,
            )
            resp.raise_for_status()
            data = resp.json().get("data", {})
            return {
                "bitrefill_invoice_id": data.get("id"),
                "redemption_code": data.get("redemptionCode") or data.get("code"),
                "redemption_pin": data.get("pin"),
                "redemption_url": data.get("redemptionUrl"),
                "status": "delivered" if data.get("status") == "completed" else "processing",
            }

    # Safe Sandbox Fulfillment
    token_suffix = uuid.uuid4().hex[:8].upper()
    return {
        "bitrefill_invoice_id": f"brf_sandbox_{uuid.uuid4().hex[:12]}",
        "redemption_code": f"BB-{product_id.upper()[:4]}-{token_suffix}",
        "redemption_pin": "4920",
        "redemption_url": f"https://www.bitrefill.com/sandbox/redeem/{token_suffix}",
        "status": "delivered",
    }
