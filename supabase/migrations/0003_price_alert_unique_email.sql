-- =====================================================
-- FRIENDLYTOKEN PRICE ALERT DUPLICATE PROTECTION
-- Enforces case-insensitive uniqueness on email inside
-- public.price_alert_signups without changing columns.
-- =====================================================

WITH ranked AS (
    SELECT
        id,
        ROW_NUMBER() OVER (
            PARTITION BY lower(email)
            ORDER BY is_active DESC, created_at DESC, id DESC
        ) AS rn
    FROM public.price_alert_signups
)
DELETE FROM public.price_alert_signups
WHERE id IN (SELECT id FROM ranked WHERE rn > 1);

CREATE UNIQUE INDEX IF NOT EXISTS price_alert_signups_email_unique_idx
ON public.price_alert_signups (lower(email));
