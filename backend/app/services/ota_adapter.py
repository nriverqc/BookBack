from abc import ABC, abstractmethod
from datetime import date
import math
from typing import List, Optional
from urllib.parse import quote, urlencode

from ..config import settings
from ..models import GroupRecommendation, HotelCardResult, OTAOffer
from .finance_engine import estimate_user_reward_usd

OFFICIAL_KLOOK_SHORT = "https://klook.tpo.mx/PJ3EEgBs"
OFFICIAL_KLOOK_BASE = (
    "https://tp.media/r?campaign_id=137&marker=740868&p=4110"
    "&sub_id=BookBack&trs=540934&u=https%3A%2F%2Fklook.com"
)


def compute_group_recommendation(adults: int, children: int, requested_rooms: int) -> GroupRecommendation:
    total_guests = adults + children
    is_large_group = total_guests > 10
    suggested_rooms = max(1, math.ceil(total_guests / 3))

    warning_message = None
    if is_large_group:
        warning_message = (
            f"Large group detected ({total_guests} guests). Suggested distribution: "
            f"{suggested_rooms} rooms. Exact room availability, bed setup, and group rates "
            "are confirmed directly on the partner OTA checkout page."
        )

    return GroupRecommendation(
        total_guests=total_guests,
        is_large_group=is_large_group,
        suggested_rooms=suggested_rooms if requested_rooms == 1 and is_large_group else max(requested_rooms, 1),
        warning_message=warning_message,
    )


def build_klook_official_deeplink(
    city: str,
    hotel_name: str,
    check_in: date,
    check_out: date,
    adults: int,
    children: int,
    rooms: int,
    sub_id_suffix: Optional[str] = None,
) -> str:
    """
    Generates a direct hotel search/booking deep-link on Klook via Travelpayouts
    preserving campaign_id=137, marker=740868, p=4110, trs=540934 and sub_id tracking.
    """
    safe_adults = min(max(adults, 1), 30)
    safe_children = min(max(children, 0), 20)
    safe_rooms = min(max(rooms, 1), 12)
    sub_id = f"BookBack_{sub_id_suffix}" if sub_id_suffix else "BookBack"
    hotel_query = f"{hotel_name} {city}".strip()
    target_query = urlencode(
        {
            "query": hotel_query,
            "type": "hotel",
            "check_in": check_in.isoformat(),
            "check_out": check_out.isoformat(),
            "room_num": safe_rooms,
            "adult_num": safe_adults,
            "child_num": safe_children,
        }
    )
    target_url = f"https://www.klook.com/search/result/?{target_query}"
    return (
        f"https://tp.media/r?"
        f"campaign_id={settings.travelpayouts_klook_campaign_id}"
        f"&marker={settings.travelpayouts_marker}"
        f"&p={settings.travelpayouts_klook_program_id}"
        f"&sub_id={quote(sub_id, safe='')}"
        f"&trs={settings.travelpayouts_trs}"
        f"&u={quote(target_url, safe='')}"
    )


class IHotelProvider(ABC):
    """Multi-OTA Adapter Interface (Hotellook permanently removed — closed Oct 2025)."""

    @abstractmethod
    def build_offer(
        self,
        hotel: dict,
        check_in: date,
        check_out: date,
        adults: int,
        children: int,
        rooms: int,
        sub_id_suffix: Optional[str] = None,
    ) -> OTAOffer:
        raise NotImplementedError


class KlookLiveProvider(IHotelProvider):
    def __init__(self, commission_rate: float = 0.05):
        self.commission_rate = commission_rate

    def build_offer(
        self,
        hotel: dict,
        check_in: date,
        check_out: date,
        adults: int,
        children: int,
        rooms: int,
        sub_id_suffix: Optional[str] = None,
    ) -> OTAOffer:
        nights = max(1, (check_out - check_in).days)
        base_nightly = float(hotel["base_nightly_usd"])
        effective_rooms = max(1, rooms)
        total_price = round(base_nightly * nights * effective_rooms, 2)
        reward = estimate_user_reward_usd(total_price, self.commission_rate)
        deeplink = build_klook_official_deeplink(
            city=hotel["city"],
            hotel_name=hotel["name"],
            check_in=check_in,
            check_out=check_out,
            adults=adults,
            children=children,
            rooms=effective_rooms,
            sub_id_suffix=sub_id_suffix,
        )
        return OTAOffer(
            ota_code="klook",
            ota_name="Klook",
            is_live_partner=True,
            nightly_price_usd=round(base_nightly, 2),
            total_price_usd=total_price,
            estimated_reward_usd=reward,
            commission_rate=self.commission_rate,
            deeplink=deeplink,
        )


class DirectoryOTAAdapter(IHotelProvider):
    def __init__(self, code: str, name: str, price_multiplier: float, commission_rate: float, template: str):
        self.code = code
        self.name = name
        self.price_multiplier = price_multiplier
        self.commission_rate = commission_rate
        self.template = template

    def build_offer(
        self,
        hotel: dict,
        check_in: date,
        check_out: date,
        adults: int,
        children: int,
        rooms: int,
        sub_id_suffix: Optional[str] = None,
    ) -> OTAOffer:
        nights = max(1, (check_out - check_in).days)
        nightly = round(float(hotel["base_nightly_usd"]) * self.price_multiplier, 2)
        effective_rooms = max(1, rooms)
        total_price = round(nightly * nights * effective_rooms, 2)
        reward = estimate_user_reward_usd(total_price, self.commission_rate)
        # Normalize limits safely for external OTAs
        safe_adults = min(max(adults, 1), 30)
        safe_children = min(max(children, 0), 10)
        safe_rooms = min(max(effective_rooms, 1), 10)
        deeplink = self.template.format(
            city=quote(hotel["city"]),
            check_in=check_in.isoformat(),
            check_out=check_out.isoformat(),
            adults=safe_adults,
            children=safe_children,
            rooms=safe_rooms,
        )
        if sub_id_suffix:
            sep = "&" if "?" in deeplink else "?"
            deeplink = f"{deeplink}{sep}sub_id={quote(f'BookBack_{sub_id_suffix}')}"

        return OTAOffer(
            ota_code=self.code,
            ota_name=self.name,
            is_live_partner=False,
            nightly_price_usd=nightly,
            total_price_usd=total_price,
            estimated_reward_usd=reward,
            commission_rate=self.commission_rate,
            deeplink=deeplink,
        )


def build_hotel_comparison_cards(
    hotels: List[dict],
    ota_rows: List[dict],
    check_in: date,
    check_out: date,
    adults: int,
    children: int,
    rooms: int,
) -> List[HotelCardResult]:
    group_info = compute_group_recommendation(adults, children, rooms)
    effective_rooms = group_info.suggested_rooms

    multipliers = {
        "klook": 1.00,
        "booking": 1.07,
        "agoda": 1.03,
        "trip": 1.05,
        "expedia": 1.11,
    }

    providers: List[IHotelProvider] = []
    for row in ota_rows:
        code = row["code"]
        if code == "hotellook":
            continue
        if code == "klook":
            providers.append(KlookLiveProvider(float(row["base_commission_rate"])))
        else:
            providers.append(
                DirectoryOTAAdapter(
                    code=code,
                    name=row["name"],
                    price_multiplier=multipliers.get(code, 1.06),
                    commission_rate=float(row["base_commission_rate"]),
                    template=row["deeplink_template"],
                )
            )

    results: List[HotelCardResult] = []
    for hotel in hotels:
        offers = [
            p.build_offer(hotel, check_in, check_out, adults, children, effective_rooms)
            for p in providers
        ]
        offers.sort(key=lambda o: (not o.is_live_partner, o.total_price_usd))
        results.append(
            HotelCardResult(
                id=str(hotel["id"]),
                name=hotel["name"],
                city=hotel["city"],
                country_code=hotel["country_code"],
                stars=int(hotel["stars"] or 4),
                rating=float(hotel["rating"] or 8.5),
                image_url=hotel["image_url"],
                is_featured=bool(hotel["is_featured"]),
                group_info=group_info,
                offers=offers,
            )
        )
    return results
