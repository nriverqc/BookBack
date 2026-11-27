-- BookBack Master Blueprint v7.0 — 3FN Schema (PostgreSQL / Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('traveler', 'admin');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'booking_status') THEN
        CREATE TYPE booking_status AS ENUM ('pending', 'approved', 'paid', 'cancelled');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ledger_tx_type') THEN
        CREATE TYPE ledger_tx_type AS ENUM (
            'booking_pending',
            'booking_confirmed',
            'booking_cancelled',
            'giftcard_redeem',
            'admin_adjustment'
        );
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'order_status') THEN
        CREATE TYPE order_status AS ENUM ('processing', 'delivered', 'failed');
    END IF;
END
$$;

CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role user_role NOT NULL DEFAULT 'traveler',
    country_code VARCHAR(2) NOT NULL DEFAULT 'US',
    preferred_locale VARCHAR(10) NOT NULL DEFAULT 'en-US',
    preferred_currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    terms_accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    terms_version VARCHAR(20) NOT NULL DEFAULT 'v1.0',
    registration_ip_hash VARCHAR(64),
    marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
    marketing_opt_in_at TIMESTAMPTZ,
    pending_balance_usd NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (pending_balance_usd >= 0),
    available_balance_usd NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (available_balance_usd >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ota_providers (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    tp_campaign_id VARCHAR(50),
    tp_marker_id VARCHAR(50),
    tp_program_id VARCHAR(50),
    tp_trs_id VARCHAR(50),
    deeplink_template TEXT NOT NULL,
    base_commission_rate NUMERIC(5,4) NOT NULL DEFAULT 0.0500,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS hotels_directory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    external_osm_id VARCHAR(100) UNIQUE,
    name VARCHAR(255) NOT NULL,
    city VARCHAR(120) NOT NULL,
    country_code VARCHAR(2) NOT NULL,
    stars INT CHECK (stars BETWEEN 1 AND 5),
    rating NUMERIC(3,1),
    base_nightly_usd NUMERIC(10,2) NOT NULL,
    image_url TEXT NOT NULL,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS exchange_rates (
    currency_code VARCHAR(3) PRIMARY KEY,
    rate_from_usd NUMERIC(14,6) NOT NULL,
    symbol VARCHAR(10) NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS affiliate_clicks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
    ota_id INT NOT NULL REFERENCES ota_providers(id),
    hotel_id UUID REFERENCES hotels_directory(id),
    hotel_name VARCHAR(255) NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    adults_count INT NOT NULL DEFAULT 2,
    children_count INT NOT NULL DEFAULT 0,
    rooms_count INT NOT NULL DEFAULT 1,
    quoted_price_usd NUMERIC(10,2) NOT NULL,
    display_currency VARCHAR(3) NOT NULL,
    estimated_reward_usd NUMERIC(10,2) NOT NULL,
    clicked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hotel_bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    click_id UUID REFERENCES affiliate_clicks(id),
    user_id UUID NOT NULL REFERENCES profiles(id),
    external_booking_ref VARCHAR(150) UNIQUE NOT NULL,
    booking_amount_usd NUMERIC(10,2) NOT NULL,
    gross_commission_usd NUMERIC(10,2) NOT NULL,
    user_reward_usd NUMERIC(10,2) NOT NULL,
    cloud_fund_usd NUMERIC(10,2) NOT NULL,
    net_profit_usd NUMERIC(10,2) NOT NULL,
    status booking_status NOT NULL DEFAULT 'pending',
    checkout_date DATE NOT NULL,
    synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wallet_ledger (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id),
    transaction_type ledger_tx_type NOT NULL,
    reference_id UUID,
    amount_usd NUMERIC(10,2) NOT NULL,
    balance_after_usd NUMERIC(10,2) NOT NULL,
    description_i18n JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS giftcard_catalog (
    id VARCHAR(120) PRIMARY KEY,
    brand_name VARCHAR(120) NOT NULL,
    category_group VARCHAR(60) NOT NULL DEFAULT 'hotels_travel',
    country_code VARCHAR(2) NOT NULL DEFAULT 'US',
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    available_denominations JSONB NOT NULL,
    wholesale_discount_pct NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    instructions_i18n JSONB,
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS giftcard_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id),
    product_id VARCHAR(120) NOT NULL REFERENCES giftcard_catalog(id),
    bitrefill_invoice_id VARCHAR(150) UNIQUE,
    face_value_usd NUMERIC(10,2) NOT NULL,
    wholesale_cost_usd NUMERIC(10,2) NOT NULL,
    recipient_email VARCHAR(255) NOT NULL,
    user_locale VARCHAR(10) NOT NULL,
    redemption_code TEXT,
    redemption_pin VARCHAR(100),
    redemption_url TEXT,
    status order_status NOT NULL DEFAULT 'processing',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS search_cache (
    cache_key VARCHAR(255) PRIMARY KEY,
    response_payload JSONB NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS system_settings (
    key VARCHAR(100) PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_affiliate_clicks_user_id ON affiliate_clicks(user_id);
CREATE INDEX IF NOT EXISTS idx_hotel_bookings_user_id ON hotel_bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_ledger_user_created ON wallet_ledger(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_giftcard_orders_user_status ON giftcard_orders(user_id, status);
CREATE INDEX IF NOT EXISTS idx_giftcard_catalog_cat_country ON giftcard_catalog(category_group, country_code, is_active);
