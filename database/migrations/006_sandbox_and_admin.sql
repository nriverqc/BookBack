-- BookBack v7.2 — Business Coherence (Active OTAs) & Isolated Admin Sandbox
-- Idempotent migration: safe to re-run via run_migrations.mjs.

-- 1. Add is_sandbox flag to isolate admin/sandbox tests from production data & social proof
ALTER TABLE public.affiliate_clicks
    ADD COLUMN IF NOT EXISTS is_sandbox BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.hotel_bookings
    ADD COLUMN IF NOT EXISTS is_sandbox BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.wallet_ledger
    ADD COLUMN IF NOT EXISTS is_sandbox BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.giftcard_orders
    ADD COLUMN IF NOT EXISTS is_sandbox BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_orders_delivered_prod
    ON public.giftcard_orders (created_at DESC)
    WHERE status = 'delivered' AND is_sandbox = FALSE;

-- 2. Exclude sandbox redemptions from public Social Proof feed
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
      AND o.is_sandbox = FALSE
    ORDER BY o.created_at DESC
    LIMIT GREATEST(1, LEAST(p_limit, 20));
$$;

-- 3. Update redeem_giftcard RPC to accept p_is_sandbox (preserving least-privilege grants)
DROP FUNCTION IF EXISTS public.redeem_giftcard(
    UUID, VARCHAR, NUMERIC, VARCHAR, VARCHAR, VARCHAR, TEXT, VARCHAR, TEXT, order_status
);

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
    p_status order_status DEFAULT 'processing',
    p_is_sandbox BOOLEAN DEFAULT FALSE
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
        status,
        is_sandbox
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
        p_status,
        p_is_sandbox
    )
    RETURNING id INTO v_order_id;

    INSERT INTO wallet_ledger (
        user_id,
        transaction_type,
        reference_id,
        amount_usd,
        balance_after_usd,
        description_i18n,
        is_sandbox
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
        ),
        p_is_sandbox
    );

    RETURN QUERY SELECT v_order_id, v_new_balance, v_wholesale_cost, p_status;
END;
$$;

REVOKE ALL ON FUNCTION public.redeem_giftcard(
    UUID, VARCHAR, NUMERIC, VARCHAR, VARCHAR, VARCHAR, TEXT, VARCHAR, TEXT, order_status, BOOLEAN
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.redeem_giftcard(
    UUID, VARCHAR, NUMERIC, VARCHAR, VARCHAR, VARCHAR, TEXT, VARCHAR, TEXT, order_status, BOOLEAN
) TO service_role;

-- 4. Disable OTAs without active affiliate tracking (keep Klook active)
UPDATE public.ota_providers
SET is_active = FALSE
WHERE code <> 'klook'
  AND (tp_program_id IS NULL OR tp_program_id = 'pending_approval');

-- 5. Promote official Admin Sandbox account
UPDATE public.profiles
SET role = 'admin'
WHERE LOWER(email) = 'nr525859@gmail.com';
