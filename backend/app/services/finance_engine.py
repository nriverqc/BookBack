from decimal import Decimal, ROUND_HALF_UP
from typing import Dict


USER_SHARE = Decimal("0.35")
CLOUD_FUND_SHARE = Decimal("0.20")
FOUNDER_NET_SHARE = Decimal("0.45")


def calculate_65_35_split(gross_commission_usd: float) -> Dict[str, float]:
    """
    BookBack 65/35 Financial Engineering on real USD commission:
    - 35% User Reward (non-withdrawable Gift Card credits)
    - 20% Cloud Scalability Fund (Render/Supabase/Redis)
    - 45% Founder Net Profit
    """
    gross = Decimal(str(max(0.0, gross_commission_usd)))
    user_reward = (gross * USER_SHARE).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    cloud_fund = (gross * CLOUD_FUND_SHARE).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    net_profit = (gross - user_reward - cloud_fund).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    return {
        "gross_commission_usd": float(gross.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)),
        "user_reward_usd": float(user_reward),
        "cloud_fund_usd": float(cloud_fund),
        "net_profit_usd": float(net_profit),
    }


def estimate_user_reward_usd(total_price_usd: float, commission_rate: float) -> float:
    gross = total_price_usd * commission_rate
    return calculate_65_35_split(gross)["user_reward_usd"]
