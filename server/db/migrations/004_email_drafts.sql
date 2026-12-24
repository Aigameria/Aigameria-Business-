ALTER TABLE email_drafts
  ADD COLUMN IF NOT EXISTS body_ciphertext bytea,
  ADD COLUMN IF NOT EXISTS body_iv bytea,
  ADD COLUMN IF NOT EXISTS body_tag bytea,
  ADD COLUMN IF NOT EXISTS provider_draft_id text,
  ADD COLUMN IF NOT EXISTS provider_thread_id text;

CREATE TABLE IF NOT EXISTS email_draft_attachments (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  draft_id text NOT NULL REFERENCES email_drafts(id) ON DELETE CASCADE,
  document_id text NOT NULL REFERENCES founder_documents(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  media_type text NOT NULL,
  size_bytes integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (draft_id, document_id)
);
