-- Fees discussed with a lead (lead page, "Fees discussion and installments").
-- Production gets this from `drizzle-kit push` on start; this file is for
-- applying it by hand to a local database.
CREATE TABLE IF NOT EXISTS lead_fee_discussions (
  lead_id integer PRIMARY KEY NOT NULL REFERENCES leads(id) ON DELETE cascade,
  course_slug text NOT NULL,
  mode text NOT NULL,
  standard_fee integer NOT NULL,
  discount integer DEFAULT 0 NOT NULL,
  final_fee integer NOT NULL,
  installments text DEFAULT '[]' NOT NULL,
  note text,
  updated_by_user_id text REFERENCES user(id) ON DELETE set null,
  updated_at integer NOT NULL
);
