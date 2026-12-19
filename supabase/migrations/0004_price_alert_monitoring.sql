-- =====================================================
-- FRIENDLYTOKEN PRICE ALERT MONITORING
-- Adds baseline pricing snapshots to price_alert_signups
-- and a deduplicated notification delivery log table.
-- Non-destructive migration (preserves existing rows).
-- =====================================================

ALTER TABLE public.price_alert_signups
    ADD COLUMN IF NOT EXISTS baseline_pricing JSONB NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(baseline_pricing) = 'object'),
    ADD COLUMN IF NOT EXISTS baseline_catalog_version TEXT,
    ADD COLUMN IF NOT EXISTS last_checked_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS last_notified_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS public.price_alert_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    signup_id UUID NOT NULL
        REFERENCES public.price_alert_signups(id)
        ON DELETE CASCADE,

    change_key TEXT NOT NULL
        CHECK (length(change_key) BETWEEN 8 AND 200),

    catalog_version TEXT NOT NULL,

    affected_models JSONB NOT NULL DEFAULT '[]'::jsonb
        CHECK (jsonb_typeof(affected_models) = 'array'),

    status TEXT NOT NULL DEFAULT 'sending'
        CHECK (status IN ('sending', 'sent', 'failed')),

    provider_message_id TEXT,
    error_message TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    sent_at TIMESTAMPTZ,

    UNIQUE (signup_id, change_key)
);

CREATE INDEX IF NOT EXISTS price_alert_notifications_status_idx
ON public.price_alert_notifications(status, updated_at DESC);

ALTER TABLE public.price_alert_notifications ENABLE ROW LEVEL SECURITY;

GRANT ALL ON TABLE public.price_alert_notifications TO service_role;
REVOKE ALL ON TABLE public.price_alert_notifications FROM PUBLIC, anon, authenticated;
