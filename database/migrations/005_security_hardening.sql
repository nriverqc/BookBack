-- BookBack v7.1 — Security Hardening (RLS Column Protection & RPC Least Privilege)
-- Idempotent migration: safe to re-run via run_migrations.mjs or Supabase SQL Editor.

-- 1. Restrict SECURITY DEFINER RPC `redeem_giftcard` so clients cannot invoke it directly via PostgREST
REVOKE ALL ON FUNCTION public.redeem_giftcard(
    UUID, VARCHAR, NUMERIC, VARCHAR, VARCHAR, VARCHAR, TEXT, VARCHAR, TEXT, order_status
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.redeem_giftcard(
    UUID, VARCHAR, NUMERIC, VARCHAR, VARCHAR, VARCHAR, TEXT, VARCHAR, TEXT, order_status
) TO service_role;

-- 2. Remove direct client INSERT on profiles (profiles are provisioned by auth.users trigger or backend service)
DROP POLICY IF EXISTS "Users insert own profile" ON public.profiles;

-- 3. Prevent privilege escalation & balance tampering via PostgREST UPDATE on profiles
CREATE OR REPLACE FUNCTION public.protect_profile_sensitive_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_jwt_role TEXT := COALESCE(current_setting('request.jwt.claim.role', true), '');
BEGIN
    -- Allow backend/service_role/direct DB owner operations
    IF current_user IN ('postgres', 'supabase_admin', 'service_role') OR v_jwt_role = 'service_role' THEN
        RETURN NEW;
    END IF;

    IF NEW.role IS DISTINCT FROM OLD.role THEN
        RAISE EXCEPTION 'FORBIDDEN_COLUMN_UPDATE: Cannot modify role';
    END IF;

    IF NEW.pending_balance_usd IS DISTINCT FROM OLD.pending_balance_usd
       OR NEW.available_balance_usd IS DISTINCT FROM OLD.available_balance_usd THEN
        RAISE EXCEPTION 'FORBIDDEN_COLUMN_UPDATE: Cannot modify wallet balances directly';
    END IF;

    IF NEW.email IS DISTINCT FROM OLD.email THEN
        RAISE EXCEPTION 'FORBIDDEN_COLUMN_UPDATE: Cannot modify email directly';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_sensitive_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_sensitive_columns
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_profile_sensitive_columns();
