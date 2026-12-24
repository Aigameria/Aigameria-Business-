CREATE TABLE IF NOT EXISTS founder_facts (
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  fact_id text NOT NULL,
  status text NOT NULL DEFAULT 'UNKNOWN',
  value text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT '',
  verified_by text NOT NULL DEFAULT '',
  verification_note text NOT NULL DEFAULT '',
  document_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  last_updated timestamptz,
  approval_status text NOT NULL DEFAULT 'NOT_APPROVED',
  approved_at timestamptz,
  approved_by text,
  version integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, fact_id)
);

CREATE TABLE IF NOT EXISTS founder_documents (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  fact_id text NOT NULL,
  logical_id text NOT NULL,
  version integer NOT NULL DEFAULT 1,
  file_name text NOT NULL,
  media_type text NOT NULL,
  size_bytes integer NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 20971520),
  sha256 text NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  extraction_status text NOT NULL DEFAULT 'PENDING',
  extractor text,
  page_count integer,
  ocr_used boolean NOT NULL DEFAULT false,
  classification text,
  review_status text NOT NULL DEFAULT 'UNREVIEWED',
  malware_scan_status text NOT NULL DEFAULT 'NOT_CONFIGURED',
  storage_ciphertext bytea NOT NULL,
  storage_iv bytea NOT NULL,
  storage_tag bytea NOT NULL,
  key_version integer NOT NULL DEFAULT 1,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (user_id, logical_id, version)
);

CREATE INDEX IF NOT EXISTS founder_documents_user_fact_idx ON founder_documents (user_id, fact_id);
CREATE INDEX IF NOT EXISTS founder_documents_user_sha_idx ON founder_documents (user_id, sha256);

CREATE TABLE IF NOT EXISTS founder_document_pages (
  id bigserial PRIMARY KEY,
  document_id text NOT NULL REFERENCES founder_documents(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  page_number integer NOT NULL,
  text_ciphertext bytea NOT NULL,
  text_iv bytea NOT NULL,
  text_tag bytea NOT NULL,
  extractor text NOT NULL,
  confidence numeric,
  UNIQUE (document_id, page_number)
);

CREATE INDEX IF NOT EXISTS document_pages_user_idx ON founder_document_pages (user_id, document_id);

CREATE TABLE IF NOT EXISTS fact_suggestions (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  document_id text REFERENCES founder_documents(id) ON DELETE CASCADE,
  fact_id text,
  suggestion text NOT NULL,
  source_quote text NOT NULL DEFAULT '',
  source_page integer,
  confidence text NOT NULL DEFAULT 'Low',
  status text NOT NULL DEFAULT 'AI_SUGGESTION_NOT_VERIFIED',
  model_provider text,
  model_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by text
);

CREATE INDEX IF NOT EXISTS fact_suggestions_user_doc_idx ON fact_suggestions (user_id, document_id);

CREATE TABLE IF NOT EXISTS business_plan_sections (
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  section_number integer NOT NULL CHECK (section_number BETWEEN 1 AND 23),
  title text NOT NULL,
  summary text NOT NULL,
  paragraphs jsonb NOT NULL DEFAULT '[]'::jsonb,
  bullets jsonb NOT NULL DEFAULT '[]'::jsonb,
  evidence_label text NOT NULL,
  evidence_refs jsonb NOT NULL DEFAULT '[]'::jsonb,
  missing_evidence jsonb NOT NULL DEFAULT '[]'::jsonb,
  source text NOT NULL DEFAULT 'SEED',
  version integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text NOT NULL DEFAULT 'system',
  PRIMARY KEY (user_id, section_number)
);

CREATE TABLE IF NOT EXISTS business_plan_section_history (
  id bigserial PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  section_number integer NOT NULL,
  version integer NOT NULL,
  content jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by text NOT NULL,
  note text
);

CREATE TABLE IF NOT EXISTS financial_models (
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scenario text NOT NULL CHECK (scenario IN ('best', 'base', 'worst')),
  assumptions jsonb NOT NULL DEFAULT '{}'::jsonb,
  version integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text NOT NULL DEFAULT 'system',
  PRIMARY KEY (user_id, scenario)
);

CREATE TABLE IF NOT EXISTS financial_model_history (
  id bigserial PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scenario text NOT NULL,
  version integer NOT NULL,
  assumptions jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by text NOT NULL,
  note text
);

CREATE TABLE IF NOT EXISTS workflows (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id text NOT NULL,
  program_name text NOT NULL,
  status text NOT NULL,
  submission_confirmation_reference text,
  endorsement_reference text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, opportunity_id)
);

CREATE TABLE IF NOT EXISTS workflow_events (
  id bigserial PRIMARY KEY,
  workflow_id text NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  occurred_at timestamptz NOT NULL,
  actor text NOT NULL,
  from_status text,
  to_status text NOT NULL,
  evidence jsonb NOT NULL DEFAULT '[]'::jsonb,
  validation_result text NOT NULL,
  approval_record text,
  note text NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS workflow_events_workflow_idx ON workflow_events (workflow_id, occurred_at);

CREATE TABLE IF NOT EXISTS founder_tasks (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  workflow_id text REFERENCES workflows(id) ON DELETE SET NULL,
  task_key text,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'evidence',
  status text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'DONE', 'BLOCKED')),
  priority text NOT NULL DEFAULT 'HIGH' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),
  due_at timestamptz,
  evidence_required text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  UNIQUE (user_id, task_key)
);

CREATE TABLE IF NOT EXISTS notifications (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_runs (
  id text PRIMARY KEY,
  user_id text REFERENCES users(id) ON DELETE SET NULL,
  kind text NOT NULL,
  provider text,
  model text,
  status text NOT NULL,
  prompt_version text NOT NULL,
  input_hash text,
  latency_ms integer,
  tokens_in integer,
  tokens_out integer,
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS email_accounts (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider text NOT NULL CHECK (provider IN ('gmail', 'outlook')),
  provider_account_id text NOT NULL,
  email_address text NOT NULL,
  scopes jsonb NOT NULL DEFAULT '[]'::jsonb,
  access_token_ciphertext bytea NOT NULL,
  access_token_iv bytea NOT NULL,
  access_token_tag bytea NOT NULL,
  refresh_token_ciphertext bytea,
  refresh_token_iv bytea,
  refresh_token_tag bytea,
  token_expires_at timestamptz,
  status text NOT NULL DEFAULT 'CONNECTED',
  connected_at timestamptz NOT NULL DEFAULT now(),
  last_refreshed_at timestamptz,
  last_sync_at timestamptz,
  last_sync_cursor text,
  last_error text,
  UNIQUE (user_id, provider, email_address)
);

CREATE TABLE IF NOT EXISTS oauth_states (
  state_hash text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider text NOT NULL CHECK (provider IN ('gmail', 'outlook')),
  code_verifier_ciphertext bytea NOT NULL,
  code_verifier_iv bytea NOT NULL,
  code_verifier_tag bytea NOT NULL,
  redirect_after text,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS email_drafts (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id text NOT NULL,
  to_email text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'DRAFT',
  idempotency_key text NOT NULL,
  content_hash text NOT NULL,
  provider text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz,
  approved_by text,
  sent_at timestamptz,
  provider_message_id text,
  provider_thread_id text,
  delivery_status text,
  last_error text,
  UNIQUE (user_id, idempotency_key)
);

CREATE TABLE IF NOT EXISTS email_approvals (
  id bigserial PRIMARY KEY,
  draft_id text NOT NULL REFERENCES email_drafts(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  approved_at timestamptz NOT NULL DEFAULT now(),
  content_hash text NOT NULL,
  approval_text text NOT NULL,
  ip_hash text
);

CREATE TABLE IF NOT EXISTS email_messages (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  account_id text REFERENCES email_accounts(id) ON DELETE SET NULL,
  draft_id text REFERENCES email_drafts(id) ON DELETE SET NULL,
  provider text NOT NULL,
  provider_message_id text NOT NULL,
  provider_thread_id text,
  direction text NOT NULL CHECK (direction IN ('outbound', 'inbound')),
  from_email text NOT NULL,
  to_emails jsonb NOT NULL DEFAULT '[]'::jsonb,
  subject text NOT NULL DEFAULT '',
  body_ciphertext bytea NOT NULL,
  body_iv bytea NOT NULL,
  body_tag bytea NOT NULL,
  snippet text NOT NULL DEFAULT '',
  received_at timestamptz,
  sent_at timestamptz,
  delivery_status text NOT NULL DEFAULT 'UNKNOWN',
  bounce_reason text,
  classification text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, provider, provider_message_id)
);

CREATE INDEX IF NOT EXISTS email_messages_user_idx ON email_messages (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS email_events (
  id bigserial PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  draft_id text REFERENCES email_drafts(id) ON DELETE SET NULL,
  provider text NOT NULL,
  event_type text NOT NULL,
  provider_message_id text,
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
