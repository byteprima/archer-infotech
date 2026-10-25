-- Personal profile links (/p/[token]) and the "profile received" timestamp.
-- drizzle-kit push creates the same on deploy; this is for a local DB that
-- can't take a full push.
ALTER TABLE leads ADD COLUMN profile_submitted_at integer;

CREATE TABLE IF NOT EXISTS lead_profile_invites (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  lead_id integer NOT NULL REFERENCES leads(id) ON DELETE cascade,
  token_hash text NOT NULL,
  created_by_user_id text REFERENCES user(id) ON DELETE set null,
  created_at integer NOT NULL,
  expires_at integer NOT NULL,
  submitted_at integer,
  revoked_at integer
);
CREATE UNIQUE INDEX IF NOT EXISTS lead_profile_invites_token_hash_unique ON lead_profile_invites (token_hash);
CREATE INDEX IF NOT EXISTS lead_profile_invites_lead_idx ON lead_profile_invites (lead_id);
