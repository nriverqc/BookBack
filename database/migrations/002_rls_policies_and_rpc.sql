-- BookBack v7.0 — Row Level Security (RLS), Auth Sync Trigger & Atomic RPC

-- 1. Enable RLS across all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ota_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE hotels_directory ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchange_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE hotel_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE giftcard_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE giftcard_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- 2. Public read policies for non-sensitive catalog and settings tables
DROP POLICY IF EXISTS "Public read ota_providers" ON ota_providers;
CREATE POLICY "Public read ota_providers" ON ota_providers FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read hotels_directory" ON hotels_directory;
CREATE POLICY "Public read hotels_directory" ON hotels_directory FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read exchange_rates" ON exchange_rates;
CREATE POLICY "Public read exchange_rates" ON exchange_rates FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read giftcard_catalog" ON giftcard_catalog;
CREATE POLICY "Public read giftcard_catalog" ON giftcard_catalog FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Public read system_settings" ON system_settings;
CREATE POLICY "Public read system_settings" ON system_settings FOR SELECT USING (key <> 'internal_secrets');

-- 3. Traveler-owned policies via auth.uid()
DROP POLICY IF EXISTS "Users read own profile" ON profiles;
CREATE POLICY "Users read own profile" ON profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users update own profile" ON profiles;
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users read own clicks" ON affiliate_clicks;
CREATE POLICY "Users read own clicks" ON affiliate_clicks FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own clicks" ON affiliate_clicks;
CREATE POLICY "Users insert own clicks" ON affiliate_clicks FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users read own bookings" ON hotel_bookings;
CREATE POLICY "Users read own bookings" ON hotel_bookings FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users read own ledger" ON wallet_ledger;
CREATE POLICY "Users read own ledger" ON wallet_ledger FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users read own giftcard orders" ON giftcard_orders;
CREATE POLICY "Users read own giftcard orders" ON giftcard_orders FOR SELECT USING (auth.uid() = user_id);

-- 4. Sync Supabase auth.users -> public.profiles automatically on signup (Email / Google OAuth)
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_full_name TEXT;
BEGIN
    v_full_name := COALESCE(
        NEW.raw_user_meta_data ->> 'full_name',
        NEW.raw_user_meta_data ->> 'name',
        SPLIT_PART(COALESCE(NEW.email, 'traveler@bookback.app'), '@', 1)
    );

    INSERT INTO public.profiles (
        id,
        email,
        full_name,
        role,
        country_code,
        preferred_locale,
        preferred_currency,
        terms_accepted_at,
        terms_version
    )
    VALUES (
        NEW.id,
        LOWER(NEW.email),
        LEFT(v_full_name, 150),
        'traveler',
        'US',
        'en-US',
        'USD',
        NOW(),
        'v1.0'
    )
    ON CONFLICT (email) DO UPDATE
    SET full_name = EXCLUDED.full_name;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- 5. Atomic RPC: redeem_giftcard with FOR UPDATE row lock (prevents race conditions / double spending)
CREATE OR REPLACE FUNCTION public.redeem_giftcard(
    p_user_id UUID,
    p_product_id VARCHAR(120),
    p_face_value_usd NUMERIC(10,2),
    p_recipient_email VARCHAR(255),
    p_user_locale VARCHAR(10),
    p_bitrefill_invoice_id VARCHAR(150) DEFAULT NULL,
    p_redemption_code TEXT DEFAULT NULL,
    p_redemption_pin VARCHAR(100) DEFAULT NULL,
    p_redemption_url TEXT DEFAULT NULL,
    p_status order_status DEFAULT 'processing'
)
RETURNS TABLE (
    order_id UUID,
    new_available_balance_usd NUMERIC(10,2),
    wholesale_cost_usd NUMERIC(10,2),
    order_status_out order_status
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_available NUMERIC(10,2);
    v_min_redeem NUMERIC(10,2) := 10.00;
    v_discount_pct NUMERIC(5,2) := 0.00;
    v_wholesale_cost NUMERIC(10,2);
    v_brand_name VARCHAR(120);
    v_order_id UUID;
    v_new_balance NUMERIC(10,2);
    v_invoice_id VARCHAR(150);
BEGIN
    SELECT COALESCE((value::TEXT)::NUMERIC(10,2), 10.00)
    INTO v_min_redeem
    FROM system_settings
    WHERE key = 'min_redeem_usd';

    IF p_face_value_usd < v_min_redeem THEN
        RAISE EXCEPTION 'MINIMUM_REDEEM_NOT_MET: Minimum redemption is % USD', v_min_redeem;
    END IF;

    -- Lock user profile row atomically
    SELECT available_balance_usd
    INTO v_available
    FROM profiles
    WHERE id = p_user_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'PROFILE_NOT_FOUND';
    END IF;

    IF v_available < v_min_redeem THEN
        RAISE EXCEPTION 'INSUFFICIENT_MIN_BALANCE: Available balance % is below % USD', v_available, v_min_redeem;
    END IF;

    IF v_available < p_face_value_usd THEN
        RAISE EXCEPTION 'INSUFFICIENT_FUNDS: Available % < Requested %', v_available, p_face_value_usd;
    END IF;

    SELECT brand_name, wholesale_discount_pct
    INTO v_brand_name, v_discount_pct
    FROM giftcard_catalog
    WHERE id = p_product_id AND is_active = TRUE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'GIFTCARD_PRODUCT_UNAVAILABLE';
    END IF;

    v_wholesale_cost := ROUND(p_face_value_usd * (1 - (v_discount_pct / 100.0)), 2);
    v_new_balance := ROUND(v_available - p_face_value_usd, 2);
    v_invoice_id := COALESCE(p_bitrefill_invoice_id, 'brf_' || REPLACE(gen_random_uuid()::TEXT, '-', ''));

    UPDATE profiles
    SET available_balance_usd = v_new_balance
    WHERE id = p_user_id;

    INSERT INTO giftcard_orders (
        user_id,
        product_id,
        bitrefill_invoice_id,
        face_value_usd,
        wholesale_cost_usd,
        recipient_email,
        user_locale,
        redemption_code,
        redemption_pin,
        redemption_url,
        status
    ) VALUES (
        p_user_id,
        p_product_id,
        v_invoice_id,
        p_face_value_usd,
        v_wholesale_cost,
        p_recipient_email,
        p_user_locale,
        p_redemption_code,
        p_redemption_pin,
        p_redemption_url,
        p_status
    )
    RETURNING id INTO v_order_id;

    INSERT INTO wallet_ledger (
        user_id,
        transaction_type,
        reference_id,
        amount_usd,
        balance_after_usd,
        description_i18n
    ) VALUES (
        p_user_id,
        'giftcard_redeem',
        v_order_id,
        -p_face_value_usd,
        v_new_balance,
        jsonb_build_object(
            'en', format('Redeemed %s Gift Card ($%s USD)', v_brand_name, p_face_value_usd),
            'es', format('Canje de Gift Card %s ($%s USD)', v_brand_name, p_face_value_usd),
            'pt', format('Resgate de Gift Card %s ($%s USD)', v_brand_name, p_face_value_usd),
            'zh', format('兑换 %s 礼品卡 ($%s USD)', v_brand_name, p_face_value_usd),
            'ja', format('%s ギフトカード交換 ($%s USD)', v_brand_name, p_face_value_usd)
        )
    );

    RETURN QUERY SELECT v_order_id, v_new_balance, v_wholesale_cost, p_status;
END;
$$;

-- 6. Real Social Proof Feed (ONLY delivered orders, strictly anonymized, zero fake data)
CREATE OR REPLACE FUNCTION public.get_recent_delivered_redemptions(p_limit INT DEFAULT 5)
RETURNS TABLE (
    order_id UUID,
    masked_name TEXT,
    brand_name VARCHAR(120),
    face_value_usd NUMERIC(10,2),
    created_at TIMESTAMPTZ
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT
        o.id AS order_id,
        CASE
            WHEN LENGTH(TRIM(p.full_name)) >= 3 THEN LEFT(TRIM(p.full_name), 3) || '***'
            ELSE LEFT(TRIM(p.email), 3) || '***'
        END AS masked_name,
        c.brand_name,
        o.face_value_usd,
        o.created_at
    FROM giftcard_orders o
    JOIN profiles p ON p.id = o.user_id
    JOIN giftcard_catalog c ON c.id = o.product_id
    WHERE o.status = 'delivered'
    ORDER BY o.created_at DESC
    LIMIT GREATEST(1, LEAST(p_limit, 20));
$$;
