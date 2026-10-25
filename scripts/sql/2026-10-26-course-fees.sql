-- Current online/offline fee per course (/admin/course-fees).
-- Production gets this from `drizzle-kit push` on start; this file is for
-- applying it by hand to a local database.
CREATE TABLE IF NOT EXISTS course_fees (
  course_slug text PRIMARY KEY NOT NULL,
  online_fee integer,
  offline_fee integer,
  note text,
  updated_by_user_id text REFERENCES user(id) ON DELETE set null,
  updated_at integer NOT NULL
);
