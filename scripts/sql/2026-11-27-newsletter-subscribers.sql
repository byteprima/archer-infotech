-- Move newsletter sign-ups out of `leads` into `newsletter_subscribers`.
--
-- Run AFTER the app has started once on the new code (drizzle-kit push
-- creates the newsletter_subscribers table on start). Safe to re-run.
--
-- Only untouched sign-ups are removed from leads: still NEW, the stub phone
-- 0000000000, and no follow-up history. A newsletter lead a counsellor has
-- already worked on stays a lead (it is copied to the newsletter list too).

PRAGMA foreign_keys = ON;
BEGIN;

INSERT INTO newsletter_subscribers
  (email, placement, landing_page, utm_source, utm_medium, utm_campaign, created_at, updated_at)
SELECT
  lower(trim(email)),
  NULLIF(substr(source, 19), ''),
  landing_page,
  utm_source,
  utm_medium,
  utm_campaign,
  min(created_at),
  min(created_at)
FROM leads
WHERE source LIKE 'newsletter_signup%'
  AND trim(coalesce(email, '')) <> ''
GROUP BY lower(trim(email))
ON CONFLICT(email) DO NOTHING;

DELETE FROM leads
WHERE source LIKE 'newsletter_signup%'
  AND phone = '0000000000'
  AND upper(status) = 'NEW'
  AND NOT EXISTS (SELECT 1 FROM follow_ups f WHERE f.lead_id = leads.id)
  AND trim(coalesce(email, '')) <> ''
  AND lower(trim(email)) IN (SELECT email FROM newsletter_subscribers);

COMMIT;

SELECT
  (SELECT count(*) FROM newsletter_subscribers) AS subscribers,
  (SELECT count(*) FROM leads WHERE source LIKE 'newsletter_signup%') AS newsletter_leads_left;
