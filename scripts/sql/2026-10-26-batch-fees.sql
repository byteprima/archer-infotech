-- Fee decision, instalments and payments for students in a batch.
-- Production gets this from `drizzle-kit push` on start; this file is for
-- applying it by hand to a local database.
ALTER TABLE batch_students ADD COLUMN course_fee integer;
ALTER TABLE batch_students ADD COLUMN discount integer DEFAULT 0 NOT NULL;
ALTER TABLE batch_students ADD COLUMN final_fee integer;
ALTER TABLE batch_students ADD COLUMN fee_note text;
ALTER TABLE batch_students ADD COLUMN fee_decided_at integer;

CREATE TABLE IF NOT EXISTS fee_installments (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  batch_student_id integer NOT NULL REFERENCES batch_students(id) ON DELETE cascade,
  seq integer NOT NULL,
  due_date integer NOT NULL,
  amount integer NOT NULL,
  created_at integer NOT NULL
);
CREATE INDEX IF NOT EXISTS fee_installments_student_idx ON fee_installments (batch_student_id);

CREATE TABLE IF NOT EXISTS fee_payments (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  batch_student_id integer NOT NULL REFERENCES batch_students(id) ON DELETE restrict,
  lead_id integer NOT NULL REFERENCES leads(id) ON DELETE restrict,
  receipt_number text NOT NULL,
  amount integer NOT NULL,
  paid_at integer NOT NULL,
  mode text NOT NULL,
  reference text,
  note text,
  created_by_user_id text REFERENCES user(id) ON DELETE set null,
  created_at integer NOT NULL,
  cancelled_at integer,
  cancel_reason text
);
CREATE UNIQUE INDEX IF NOT EXISTS fee_payments_receipt_idx ON fee_payments (receipt_number);
CREATE INDEX IF NOT EXISTS fee_payments_student_idx ON fee_payments (batch_student_id);
