# Mission 03 — UK Founder Live Execution & Integration

This document describes the production backend added to the existing AIGAMERIA
Business repository on branch `feature/uk-founder-execution`. Existing Mission
01 and Mission 02 modules remain intact. The frontend runs in local prototype
mode unless `VITE_UK_API_BASE` is configured; backend mode uses the same
dashboard with server-persisted data.

## Architecture

- **Frontend:** existing React 19 + TypeScript + Vite app. No second app.
- **Backend:** `server/` Express 4 TypeScript API, running on Node 22 via `tsx`.
  In Docker it also serves the built `dist/` static frontend.
- **Database:** PostgreSQL (`pg`), migrations in `server/db/migrations`, applied
  automatically at server startup when `AUTO_MIGRATE=true` and `DATABASE_URL`
  exists. Migration history is recorded in `schema_migrations`.
- **Document storage:** encrypted uploaded bytes and encrypted extracted page
  text are stored in PostgreSQL (`founder_documents`,
  `founder_document_pages`); files are never committed to Git.
- **Upload malware scanning:** optional ClamAV `INSTREAM` integration
  (`CLAMAV_HOST`, `CLAMAV_PORT`). Without configuration, documents are marked
  `malware_scan_status = NOT_CONFIGURED`; set `REQUIRE_MALWARE_SCAN=true` to
  block uploads until a scanner is available.
- **Document extraction:** `unpdf` for PDF text, `mammoth` for DOCX raw text,
  UTF-8 plain text, and OCR via `pdftoppm` + `tesseract` when text is sparse.
  Docker image installs `poppler-utils` and `tesseract-ocr`.
- **AI:** provider service supports OpenAI-compatible APIs, Google Gemini, and
  an OpenAI-compatible AIGAMERIA AI API, with health checks, per-request
  timeouts, bounded retries, optional fallback provider and SSE streaming. When
  no provider is configured, every AI endpoint returns explicit BLOCKED /
  deterministic-fallback status; it never invents an AI result.
- **Email:** Gmail API and Microsoft Graph OAuth 2.0 with PKCE. Tokens are
  encrypted with AES-256-GCM (`UK_ENCRYPTION_KEY`) and never returned to the
  frontend. Draft bodies and message bodies are encrypted at rest. Provider
  acceptance is tracked separately from delivery confirmation.
- **Security middleware:** Helmet headers, explicit CORS allow-list, server-side
  HttpOnly session cookies, hashed session tokens, CSRF double-submit token,
  PostgreSQL-backed rate limiting, Zod input validation, output error
  sanitization, per-user SQL scoping, audit logging without confidential values.
- **Passwords:** Node `scrypt` with per-user random salt (N=16384, r=8, p=1).

## Authentication and data isolation

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`,
  `GET /api/auth/session`.
- Registration seeds the account's 22 founder facts (all `UNKNOWN`) and 23
  business plan sections from the preserved datasets. No founder truth is
  invented.
- Every protected query includes `user_id` from the server-side session; IDs in
  request bodies cannot select another user's records.
- Mutating requests require `X-CSRF-Token` matching the session's CSRF token;
  `Origin` is checked against the configured allow-list.
- Public preview mode has no server data and says so explicitly.

## API map

| Area | Endpoints |
| --- | --- |
| Health | `GET /api/health` (503 with `BLOCKED` when DB is unconfigured) |
| Auth | `/api/auth/*` |
| Workspace | `GET /api/uk/workspace` |
| Founder facts | `GET /api/uk/facts`, `PUT /api/uk/facts/:factId`, `POST /api/uk/facts/:factId/verify`, `POST /api/uk/facts/:factId/approve` |
| Documents | `POST /api/uk/documents`, `GET /api/uk/documents/:id`, `GET /api/uk/documents/:id/download`, `POST /api/uk/documents/:id/analyze` |
| Suggestions | `GET /api/uk/suggestions`, `POST /api/uk/suggestions/:id/review` |
| Business plan | `GET /api/uk/business-plan`, `PUT /api/uk/business-plan/:number`, `GET /api/uk/business-plan/:number/history`, `POST /api/uk/business-plan/:number/assist`, `GET /api/uk/business-plan-export?format=pdf|docx` |
| Financial model | `GET/PUT /api/uk/financial-model/:scenario`, `POST /api/uk/financial-model/:scenario/reset`, `POST /api/uk/financial-model/:scenario/analyze`, `GET /api/uk/financial-model-export?scenario=&format=pdf|docx` |
| Pathways | `GET /api/uk/pathways`, `POST /api/uk/ai/analyze`, `GET /api/uk/ai/health`, `POST /api/uk/ai/stream` |
| Workflow | `GET/POST /api/uk/workflows`, `GET /api/uk/workflows/:id`, `POST /api/uk/workflows/:id/approvals`, `POST /api/uk/workflows/:id/transition` |
| Tasks | `GET/POST /api/uk/tasks`, `POST /api/uk/tasks/recommend`, `PATCH/DELETE /api/uk/tasks/:id` |
| Email | `GET /api/uk-email/status`, `GET /api/uk-email/oauth/:provider/start|callback`, `POST /api/uk-email/disconnect`, `GET /api/uk-email/drafts`, `POST /api/uk-email/drafts/prepare`, `PUT /api/uk-email/drafts/:id`, `POST /api/uk-email/drafts/:id/approve|sync|send`, `POST /api/uk-email/drafts/:id/attachments`, `DELETE /api/uk-email/drafts/:id/attachments/:attachmentId`, `POST /api/uk-email/send`, `GET /api/uk-email/replies`, `POST /api/uk-email/replies/sync`, `POST /api/uk-email/webhooks/gmail`, `GET|POST /api/uk-email/webhooks/outlook` |

## Database migrations

1. `001_core.sql` — users, sessions, rate limits, audit logs.
2. `002_uk_founder.sql` — founder facts/documents/pages/suggestions, plan
   versions, financial model versions, workflows/events, tasks, notifications,
   AI runs, email accounts/states/drafts/approvals/messages/events.
3. `003_workflow_approvals.sql` — explicit workflow approval checkpoints
   (`FOUNDER_REVIEW`, `SUBMISSION`, `ENDORSEMENT`).
4. `004_email_drafts.sql` — encrypted draft body columns, provider draft/thread
   IDs and draft attachment linkage.

Rollback of schema changes is possible with a backup; application rollback is a
Git revert or redeploy of the previous tag/commit (see bottom).

## Approval gates and evidence rules

- Founder fact lifecycle on the server is
  `UNKNOWN → USER_PROVIDED → DOCUMENT_UPLOADED → VERIFIED → APPROVED`.
  Verification requires at least one server-stored document and a human note;
  approval requires `VERIFIED`.
- Accepting an AI suggestion requires a founder-typed value and leaves the fact
  at `DOCUMENT_UPLOADED`, clearing any prior verification/approval.
- Business plan edits are versioned; dynamic validation rejects unsupported
  claims such as "patent granted", "market leader" and achieved traction or
  unlabelled revenue/funding figures.
- Financial model saves validate all 21 editable assumptions against ranges and
  re-run reconciliation (`gross profit`, `EBITDA`, `net income`, balance sheet,
  cash). Sensitivity analysis is deterministic and explicit. The GBP 250,000
  request is always labelled proposed and not secured.
- Workflow transitions require evidence and validation text, readiness checks
  for the current status, and recorded founder approval before entering
  approval-gated states. `SUBMISSION_CONFIRMED` requires an official portal
  confirmation reference; `ENDORSEMENT_RECEIVED` requires an endorsement
  reference. No endpoint submits an application, signs a declaration or pays a
  fee.
- Emails: `DRAFT → APPROVED → SENT`. Approval records the exact content hash;
  send requires `approvedByFounder: true`, verifies the hash against the latest
  approval and atomically claims the draft to prevent duplicate sends. The
  system records `ACCEPTED_BY_PROVIDER` / `SENT_NOT_CONFIRMED`; it never claims
  delivery confirmation from a send API response. Bounce/reply evidence is
  tracked separately by mailbox sync/webhooks.

## Environment

See `.env.example` for the complete server-side variable list. Required for a
live backend: `DATABASE_URL`, `UK_ENCRYPTION_KEY`, `APP_BASE_URL`. When the
Docker image serves the frontend and `DATABASE_URL` is configured, the server
sets a non-sensitive `aigameria_server_mode=1` cookie so the same-origin
frontend automatically uses the live API; `VITE_UK_API_BASE=/` at build time is
also supported. Live AI needs one provider key (`AI_API_KEY` / `OPENAI_API_KEY`
/ `GEMINI_API_KEY`). Live Gmail needs Google OAuth client credentials and a
redirect URI; live Outlook needs Microsoft OAuth credentials and redirect URI.
Webhook secrets are required only for push/webhook verification; polling
(`/replies/sync`) works without them.

## Deployment

Build and run the server image:

```sh
docker build --build-arg VITE_UK_API_BASE=/ -t aigameria-business .
docker run --env-file .env -p 8080:8080 aigameria-business
```

The Docker image runs automatically:
- `npm run build` to build the Vite frontend;
- `npm start` (`tsx server/index.ts`), which migrates PostgreSQL when
  `DATABASE_URL` is present and serves `dist/` plus `/api/*` on port 8080.

Health check: `GET /api/health`. It returns `503` and `status: BLOCKED` when
`DATABASE_URL` is missing/unreachable and never exposes secrets. Deploy with a
managed PostgreSQL database (e.g. Neon/Supabase/RDS); container-local files are
temporary and not used for persistence. Without database/OAuth/AI credentials,
deployment and functionality are reported as BLOCKED rather than simulated.

## Verification commands

```sh
npm run lint
npm run test:unit
npm run test:server   # requires TEST_DATABASE_URL (CI provides postgres:16 service)
npm run build
npx playwright test
```

## Rollback

- Mission 03 baseline before work: `7298442` (preserved pointer branch
  `backup/uk-founder-mission-02-7298442`).
- To roll back application code:
  `git checkout feature/uk-founder-execution && git reset --hard 7298442`
  (only on a disposable branch or after backing up new work; do not force-push
  shared branches).
- To roll back one milestone: `git revert <commit-sha>`.
- Database migrations are forward-only SQL files. Restore the PostgreSQL backup
  taken before migration if a schema rollback is required; migrations are
  additive and safe to leave in place when reverting application code.
