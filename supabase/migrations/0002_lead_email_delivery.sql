-- =====================================================
-- FRIENDLYTOKEN LEAD EMAIL DELIVERY TRACKING
-- Adds transactional email delivery state & duplicate
-- send prevention on public.leads without altering
-- report ownership or exposing lead fields publicly.
-- =====================================================

ALTER TABLE public.leads
    ADD COLUMN IF NOT EXISTS email_delivery_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (email_delivery_status IN ('pending', 'sending', 'sent', 'failed')),
    ADD COLUMN IF NOT EXISTS email_provider_id TEXT,
    ADD COLUMN IF NOT EXISTS email_error TEXT,
    ADD COLUMN IF NOT EXISTS email_sent_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Deduplicate historical rows only if duplicates exist before indexing
WITH ranked AS (
    SELECT
        id,
        ROW_NUMBER() OVER (
            PARTITION BY report_id, lower(email)
            ORDER BY created_at DESC, id DESC
        ) AS rn
    FROM public.leads
    WHERE report_id IS NOT NULL
)
DELETE FROM public.leads
WHERE id IN (SELECT id FROM ranked WHERE rn > 1);

CREATE UNIQUE INDEX IF NOT EXISTS leads_report_id_email_unique_idx
ON public.leads (report_id, lower(email))
WHERE report_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS leads_email_delivery_status_idx
ON public.leads (email_delivery_status, updated_at DESC);
