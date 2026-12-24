CREATE TABLE IF NOT EXISTS workflow_approvals (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  workflow_id text NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
  approval_type text NOT NULL CHECK (approval_type IN ('FOUNDER_REVIEW', 'SUBMISSION', 'ENDORSEMENT')),
  approval_text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS workflow_approvals_workflow_idx
  ON workflow_approvals (workflow_id, approval_type, created_at DESC);
