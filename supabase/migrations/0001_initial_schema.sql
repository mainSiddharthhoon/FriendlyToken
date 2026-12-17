-- =====================================================
-- FRIENDLYTOKEN INITIAL DATABASE
-- PostgreSQL / Supabase
-- =====================================================

-- 1. REPORTS
-- Stores generated optimisation reports.

CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Public URL identifier, separate from internal ID.
    public_id UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),

    workload_snapshot JSONB NOT NULL
        CHECK (jsonb_typeof(workload_snapshot) = 'array'),

    result_snapshot JSONB NOT NULL
        CHECK (jsonb_typeof(result_snapshot) = 'object'),

    pricing_snapshot JSONB NOT NULL
        CHECK (jsonb_typeof(pricing_snapshot) = 'object'),

    engine_version TEXT NOT NULL,
    pricing_catalog_version TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS reports_created_at_idx
ON public.reports(created_at DESC);


-- =====================================================
-- 2. LEADS
-- Stores contact details entered after results.
-- =====================================================

CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    report_id UUID REFERENCES public.reports(id)
        ON DELETE SET NULL,

    email TEXT NOT NULL
        CHECK (length(email) BETWEEN 3 AND 320),

    company_name TEXT,
    role TEXT,
    monthly_llm_spend_band TEXT,

    -- Marketing consent is separate from transactional email.
    marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS leads_report_id_idx
ON public.leads(report_id);

CREATE INDEX IF NOT EXISTS leads_email_idx
ON public.leads(lower(email));


-- =====================================================
-- 3. PRICE ALERT SIGNUPS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.price_alert_signups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    email TEXT NOT NULL
        CHECK (length(email) BETWEEN 3 AND 320),

    -- List of providers/models the user wants to follow.
    stack JSONB NOT NULL DEFAULT '[]'::jsonb
        CHECK (jsonb_typeof(stack) = 'array'),

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    consented_at TIMESTAMPTZ NOT NULL,
    unsubscribed_at TIMESTAMPTZ,

    unsubscribe_token UUID NOT NULL UNIQUE
        DEFAULT gen_random_uuid(),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS price_alert_email_idx
ON public.price_alert_signups(lower(email));


-- =====================================================
-- 4. DAILY LLM USAGE
-- Tracks the daily AI spending limit.
-- =====================================================

CREATE TABLE IF NOT EXISTS public.llm_daily_usage (
    usage_date DATE PRIMARY KEY,

    reserved_cost_usd NUMERIC(14,8)
        NOT NULL DEFAULT 0
        CHECK (reserved_cost_usd >= 0),

    actual_cost_usd NUMERIC(14,8)
        NOT NULL DEFAULT 0
        CHECK (actual_cost_usd >= 0),

    requests_reserved BIGINT
        NOT NULL DEFAULT 0,

    requests_completed BIGINT
        NOT NULL DEFAULT 0,

    daily_limit_usd NUMERIC(14,8)
        NOT NULL DEFAULT 5.00
        CHECK (daily_limit_usd > 0),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        reserved_cost_usd + actual_cost_usd
        <= daily_limit_usd
    )
);


-- =====================================================
-- 5. INDIVIDUAL LLM USAGE EVENTS
-- Tracks individual AI API requests.
-- =====================================================

CREATE TABLE IF NOT EXISTS public.llm_usage_events (
    request_id UUID PRIMARY KEY,

    usage_date DATE NOT NULL
        REFERENCES public.llm_daily_usage(usage_date),

    status TEXT NOT NULL DEFAULT 'reserved'
        CHECK (status IN ('reserved', 'settled', 'released')),

    estimated_cost_usd NUMERIC(14,8)
        NOT NULL CHECK (estimated_cost_usd > 0),

    actual_cost_usd NUMERIC(14,8)
        NOT NULL DEFAULT 0 CHECK (actual_cost_usd >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    settled_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS llm_events_date_idx
ON public.llm_usage_events(usage_date, created_at DESC);


-- =====================================================
-- 6. API RATE LIMITS
-- Tracks requests per IP and endpoint.
-- =====================================================

CREATE TABLE IF NOT EXISTS public.api_rate_limits (
    -- Store keyed/HMAC IP hashes, never raw IP addresses.
    ip_hash TEXT NOT NULL,

    endpoint TEXT NOT NULL,

    window_start TIMESTAMPTZ NOT NULL,

    request_count BIGINT NOT NULL DEFAULT 1
        CHECK (request_count > 0),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (ip_hash, endpoint, window_start)
);


-- =====================================================
-- 7. LLM BUDGET RESERVATION FUNCTION
-- Reserve the worst-case request cost before calling an LLM.
-- =====================================================

CREATE OR REPLACE FUNCTION public.reserve_llm_budget(
    p_request_id UUID,
    p_estimated_cost_usd NUMERIC
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_usage_date DATE := (NOW() AT TIME ZONE 'UTC')::DATE;
BEGIN
    IF p_request_id IS NULL
       OR p_estimated_cost_usd IS NULL
       OR p_estimated_cost_usd <= 0 THEN

        RAISE EXCEPTION 'Invalid budget reservation';
    END IF;

    INSERT INTO public.llm_daily_usage(usage_date)
    VALUES (v_usage_date)
    ON CONFLICT (usage_date) DO NOTHING;

    INSERT INTO public.llm_usage_events(
        request_id,
        usage_date,
        status,
        estimated_cost_usd
    )
    VALUES (
        p_request_id,
        v_usage_date,
        'reserved',
        p_estimated_cost_usd
    )
    ON CONFLICT (request_id) DO NOTHING;

    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;

    UPDATE public.llm_daily_usage
    SET
        reserved_cost_usd =
            reserved_cost_usd + p_estimated_cost_usd,

        requests_reserved = requests_reserved + 1,

        updated_at = NOW()

    WHERE usage_date = v_usage_date

    AND reserved_cost_usd
        + actual_cost_usd
        + p_estimated_cost_usd
        <= daily_limit_usd;

    IF NOT FOUND THEN

        DELETE FROM public.llm_usage_events
        WHERE request_id = p_request_id;

        RETURN FALSE;
    END IF;

    RETURN TRUE;
END;
$$;


-- =====================================================
-- 8. SETTLE LLM BUDGET AFTER REQUEST
-- =====================================================

CREATE OR REPLACE FUNCTION public.settle_llm_budget(
    p_request_id UUID,
    p_actual_cost_usd NUMERIC
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_event public.llm_usage_events%ROWTYPE;
BEGIN
    IF p_actual_cost_usd IS NULL OR p_actual_cost_usd < 0 THEN
        RAISE EXCEPTION 'Invalid actual cost';
    END IF;

    SELECT *
    INTO v_event
    FROM public.llm_usage_events
    WHERE request_id = p_request_id
    FOR UPDATE;

    IF NOT FOUND OR v_event.status <> 'reserved' THEN
        RETURN FALSE;
    END IF;

    IF p_actual_cost_usd > v_event.estimated_cost_usd THEN
        RAISE EXCEPTION 'Actual cost exceeded reserved cost';
    END IF;

    UPDATE public.llm_daily_usage
    SET
        reserved_cost_usd =
            reserved_cost_usd - v_event.estimated_cost_usd,

        actual_cost_usd =
            actual_cost_usd + p_actual_cost_usd,

        requests_completed = requests_completed + 1,

        updated_at = NOW()

    WHERE usage_date = v_event.usage_date;

    UPDATE public.llm_usage_events
    SET
        status = 'settled',
        actual_cost_usd = p_actual_cost_usd,
        settled_at = NOW()
    WHERE request_id = p_request_id;

    RETURN TRUE;
END;
$$;


-- =====================================================
-- 9. RELEASE RESERVATION WHEN NO BILLABLE CALL OCCURRED
-- =====================================================

CREATE OR REPLACE FUNCTION public.release_llm_budget(
    p_request_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_event public.llm_usage_events%ROWTYPE;
BEGIN
    SELECT *
    INTO v_event
    FROM public.llm_usage_events
    WHERE request_id = p_request_id
    FOR UPDATE;

    IF NOT FOUND OR v_event.status <> 'reserved' THEN
        RETURN FALSE;
    END IF;

    UPDATE public.llm_daily_usage
    SET
        reserved_cost_usd =
            reserved_cost_usd - v_event.estimated_cost_usd,

        updated_at = NOW()

    WHERE usage_date = v_event.usage_date;

    UPDATE public.llm_usage_events
    SET
        status = 'released',
        settled_at = NOW()
    WHERE request_id = p_request_id;

    RETURN TRUE;
END;
$$;


-- =====================================================
-- 10. API RATE LIMIT FUNCTION
-- =====================================================

CREATE OR REPLACE FUNCTION public.increment_api_rate_limit(
    p_ip_hash TEXT,
    p_endpoint TEXT,
    p_window_start TIMESTAMPTZ
)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_count BIGINT;
BEGIN
    IF p_ip_hash IS NULL OR length(p_ip_hash) < 16
       OR p_endpoint IS NULL OR p_endpoint = ''
       OR p_window_start IS NULL THEN

        RAISE EXCEPTION 'Invalid rate limit arguments';
    END IF;

    INSERT INTO public.api_rate_limits(
        ip_hash,
        endpoint,
        window_start,
        request_count
    )
    VALUES (
        p_ip_hash,
        p_endpoint,
        p_window_start,
        1
    )

    ON CONFLICT (ip_hash, endpoint, window_start)

    DO UPDATE SET
        request_count =
            public.api_rate_limits.request_count + 1,

        updated_at = NOW()

    RETURNING request_count INTO v_count;

    RETURN v_count;
END;
$$;


-- =====================================================
-- 11. ENABLE ROW LEVEL SECURITY
-- No public access policies are created.
-- Application server will use the service-role key.
-- =====================================================

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_alert_signups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.llm_daily_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.llm_usage_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;


-- =====================================================
-- 12. PERMISSIONS
-- =====================================================

GRANT ALL ON TABLE
    public.reports,
    public.leads,
    public.price_alert_signups,
    public.llm_daily_usage,
    public.llm_usage_events,
    public.api_rate_limits
TO service_role;

REVOKE ALL ON TABLE
    public.reports,
    public.leads,
    public.price_alert_signups,
    public.llm_daily_usage,
    public.llm_usage_events,
    public.api_rate_limits
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.reserve_llm_budget(UUID, NUMERIC)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.settle_llm_budget(UUID, NUMERIC)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.release_llm_budget(UUID)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.increment_api_rate_limit(TEXT, TEXT, TIMESTAMPTZ)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.reserve_llm_budget(UUID, NUMERIC)
TO service_role;

GRANT EXECUTE ON FUNCTION
    public.settle_llm_budget(UUID, NUMERIC)
TO service_role;

GRANT EXECUTE ON FUNCTION
    public.release_llm_budget(UUID)
TO service_role;

GRANT EXECUTE ON FUNCTION
    public.increment_api_rate_limit(TEXT, TEXT, TIMESTAMPTZ)
TO service_role;


-- =====================================================
-- 13. VERIFY TABLE CREATION
-- =====================================================

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN (
    'reports',
    'leads',
    'price_alert_signups',
    'llm_daily_usage',
    'llm_usage_events',
    'api_rate_limits'
)
ORDER BY table_name;