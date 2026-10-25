-- Students placed in a batch (Admitted and interested page).
-- Production gets this from `drizzle-kit push` on start; this file is for
-- applying it by hand to a local database.
CREATE TABLE IF NOT EXISTS batch_students (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  batch_id integer NOT NULL REFERENCES batches(id) ON DELETE cascade,
  lead_id integer NOT NULL REFERENCES leads(id) ON DELETE cascade,
  added_by_user_id text REFERENCES user(id) ON DELETE set null,
  created_at integer NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS batch_students_batch_lead_idx ON batch_students (batch_id, lead_id);
CREATE INDEX IF NOT EXISTS batch_students_lead_idx ON batch_students (lead_id);
