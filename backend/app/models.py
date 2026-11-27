from datetime import date
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field


class SearchHotelsRequest(BaseModel):
    destination: str = Field(default="", max_length=120)
    check_in: date
    check_out: date
    adults: int = Field(default=2, ge=1, le=50)
    children: int = Field(default=0, ge=0, le=30)
    rooms: int = Field(default=1, ge=1, le=20)
    currency: str = Field(default="USD", min_length=3, max_length=3)
    locale: str = Field(default="en-US", max_length=10)


class TrackClickRequest(BaseModel):
    user_id: str
    ota_code: str = "klook"
    hotel_id: Optional[str] = None
    hotel_name: str
    city: str = ""
    check_in: date
    check_out: date
    adults_count: int = Field(default=2, ge=1, le=50)
    children_count: int = Field(default=0, ge=0, le=30)
    rooms_count: int = Field(default=1, ge=1, le=20)
    quoted_price_usd: float = Field(..., gt=0)
    display_currency: str = Field(default="USD", min_length=3, max_length=3)


class ReconcileBookingRequest(BaseModel):
    user_id: str
    click_id: Optional[str] = None
    external_booking_ref: str
    booking_amount_usd: float = Field(..., gt=0)
    gross_commission_usd: float = Field(..., gt=0)
    status: str = Field(default="pending", pattern="^(pending|approved|paid|cancelled)$")
    checkout_date: date


class RedeemGiftcardRequest(BaseModel):
    user_id: str
    product_id: str
    face_value_usd: float = Field(..., ge=10.0)
    recipient_email: EmailStr
    user_locale: str = Field(default="en-US", max_length=10)


class ProfileUpsertRequest(BaseModel):
    id: Optional[str] = None
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=150)
    country_code: str = Field(default="US", min_length=2, max_length=2)
    preferred_locale: str = Field(default="en-US", max_length=10)
    preferred_currency: str = Field(default="USD", min_length=3, max_length=3)
    terms_version: str = "v1.0"
    marketing_opt_in: bool = False
    client_ip: Optional[str] = None


class GroupRecommendation(BaseModel):
    total_guests: int
    is_large_group: bool
    suggested_rooms: int
    warning_message: Optional[str] = None


class OTAOffer(BaseModel):
    ota_code: str
    ota_name: str
    is_live_partner: bool
    nightly_price_usd: float
    total_price_usd: float
    estimated_reward_usd: float
    commission_rate: float
    deeplink: str


class HotelCardResult(BaseModel):
    id: str
    name: str
    city: str
    country_code: str
    stars: int
    rating: float
    image_url: str
    is_featured: bool
    group_info: GroupRecommendation
    offers: List[OTAOffer]
