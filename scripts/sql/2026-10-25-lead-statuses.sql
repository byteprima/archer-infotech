-- Move leads onto the follow-up statuses (New, In Progress, Interested,
-- Required Demo, Admitted, Not Interested, No Response, Closed).
-- Mirrors LEGACY_STATUS_MAP in src/lib/leads/lifecycle.ts. Safe to re-run.
UPDATE leads SET status = 'NEW' WHERE status = 'new';
UPDATE leads SET status = 'IN_PROGRESS'
  WHERE status IN ('contacted', 'qualified', 'CONTACTED', 'COUNSELLING', 'FOLLOW_UP', 'DEMO_ATTENDED');
UPDATE leads SET status = 'DEMO_REQUIRED' WHERE status = 'DEMO_SCHEDULED';
UPDATE leads SET status = 'ADMITTED' WHERE status IN ('converted', 'ADMISSION_CONFIRMED');
UPDATE leads SET status = 'CLOSED' WHERE status IN ('lost', 'closed', 'LOST', 'INVALID', 'DUPLICATE');

-- follow_ups.status is added by `drizzle-kit push` on start; this guard is for
-- running the file by hand before that.
-- ALTER TABLE follow_ups ADD COLUMN status text;
