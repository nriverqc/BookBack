-- BookBack v7.0 — Supabase Performance Tuning & Slow Query Elimination

-- 1. Optimize RLS policies to evaluate auth.uid() once per query (InitPlan) instead of per row
DROP POLICY IF EXISTS "Users read own profile" ON profiles;
CREATE POLICY "Users read own profile" ON profiles
    FOR SELECT USING ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "Users insert own profile" ON profiles;
CREATE POLICY "Users insert own profile" ON profiles
    FOR INSERT WITH CHECK ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "Users update own profile" ON profiles;
CREATE POLICY "Users update own profile" ON profiles
    FOR UPDATE USING ((SELECT auth.uid()) = id)
    WITH CHECK ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "Users read own clicks" ON affiliate_clicks;
CREATE POLICY "Users read own clicks" ON affiliate_clicks
    FOR SELECT USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users insert own clicks" ON affiliate_clicks;
CREATE POLICY "Users insert own clicks" ON affiliate_clicks
    FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users read own bookings" ON hotel_bookings;
CREATE POLICY "Users read own bookings" ON hotel_bookings
    FOR SELECT USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users read own ledger" ON wallet_ledger;
CREATE POLICY "Users read own ledger" ON wallet_ledger
    FOR SELECT USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users read own giftcard orders" ON giftcard_orders;
CREATE POLICY "Users read own giftcard orders" ON giftcard_orders
    FOR SELECT USING ((SELECT auth.uid()) = user_id);

-- 2. Covering & Partial Indexes for instant home showcase, bootstrap & social proof queries
CREATE INDEX IF NOT EXISTS idx_hotels_featured_rating
    ON hotels_directory (is_featured DESC, rating DESC);

CREATE INDEX IF NOT EXISTS idx_ota_active_code
    ON ota_providers (is_active, code);

CREATE INDEX IF NOT EXISTS idx_orders_delivered_recent
    ON giftcard_orders (created_at DESC)
    WHERE status = 'delivered';

CREATE INDEX IF NOT EXISTS idx_bookings_user_status
    ON hotel_bookings (user_id, status);

-- 3. Refresh planner statistics
ANALYZE profiles;
ANALYZE ota_providers;
ANALYZE hotels_directory;
ANALYZE exchange_rates;
ANALYZE affiliate_clicks;
ANALYZE hotel_bookings;
ANALYZE wallet_ledger;
ANALYZE giftcard_catalog;
ANALYZE giftcard_orders;
ANALYZE system_settings;
