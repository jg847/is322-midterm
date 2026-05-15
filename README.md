# AI Chatbot Web

Standalone Next.js app created outside `references/`.

## Features

- Homepage chat UI
- `/api/chat` route for chat replies
- Deterministic case-study and proof answers in chat
- MCP tool: `calculate_expression`
- MCP tools: `list_case_studies`, `get_case_study_proof`
- MCP tool: `estimate_roi`
- MCP tool: `current_date_time`
- Retention cleanup job: `npm run retention:cleanup`
- MCP stdio server at `mcp/calculator-server.ts`
- MCP stdio server at `mcp/case-study-server.ts`
- MCP stdio server at `mcp/roi-estimator-server.ts`
- MCP stdio server at `mcp/current-date-time-server.ts`
- MCP registry index at `mcp/tool-registry.ts`
- MCP registry API at `/api/mcp/tools`
- Optional Anthropic-backed general chat fallback via `ANTHROPIC_API_KEY`
- One-time verification-code sign-in for saved account history
- Usernames that can be updated after sign-in and reused in the workspace/chat

## Environment

Create a `.env.local` file if you want Anthropic-backed replies for non-tool
questions.

```bash
ANTHROPIC_API_KEY=your_api_key_here
# Optional override
ANTHROPIC_MODEL=claude-3-5-sonnet-latest
OWNER_ADMIN_EMAIL=you@example.com
AUTH_VERIFICATION_CODE_TTL_MINUTES=10
AUTH_SHOW_VERIFICATION_CODE=true
AUTH_EMAIL_FROM=hello@example.com
AUTH_SMTP_HOST=smtp.example.com
AUTH_SMTP_PORT=587
AUTH_SMTP_USER=hello@example.com
AUTH_SMTP_PASSWORD=your_smtp_password
# Optional, defaults to true on port 465
AUTH_SMTP_SECURE=false
AUTH_GOOGLE_CLIENT_ID=your_google_client_id
AUTH_GOOGLE_CLIENT_SECRET=your_google_client_secret
# Optional override when the app sits behind a proxy or custom auth host
AUTH_GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
OPENAI_API_KEY=your_openai_api_key
# Optional override, defaults to whisper-1
OPENAI_WHISPER_MODEL=whisper-1
RETENTION_CONVERSATION_MAX_AGE_DAYS=365
RETENTION_CLOSED_LEAD_MAX_AGE_DAYS=180
RETENTION_CLOSED_BOOKING_MAX_AGE_DAYS=180
RETENTION_CLOSED_FOLLOW_UP_MAX_AGE_DAYS=180
```

Date/time and MCP example requests still use the deterministic local tool path
even when Anthropic is configured.

If `OWNER_ADMIN_EMAIL` is set, that verified email becomes the authoritative
owner/admin account for the deployment. In local or preview-like development
environments, the verification code is returned in the sign-in response so you
can complete the flow without an external mail provider. In production-like
environments, configure the `AUTH_SMTP_*` and `AUTH_EMAIL_FROM` settings above
to send real verification emails to the user's inbox.

Google sign-in uses the same local account/session model as email verification.
Set `AUTH_GOOGLE_CLIENT_ID` and `AUTH_GOOGLE_CLIENT_SECRET`, then register
`/api/auth/google/callback` as an authorized redirect URI in your Google OAuth
client. Use `AUTH_GOOGLE_REDIRECT_URI` only if the callback origin differs from
the public site origin seen by the browser.

Voice recording uses the browser microphone and OpenAI Whisper transcription.
Set `OPENAI_API_KEY` to enable voice-to-chat transcription and owner-only voice
publishing. The first voice publishing workflow is intentionally constrained to
explicit commands such as updating the about summary, primary email,
consultation path, or a service summary/proof point so automated updates remain
safe and auditable.

## Run

```bash
npm install
npm run dev
```

## Run retention cleanup

```bash
npm run retention:cleanup
```

This cleanup job removes stale saved conversations and closed lead, booking,
and follow-up records that are older than the configured retention windows.

## Run the MCP tool server

```bash
npm run mcp:calculator
npm run mcp:case-studies
npm run mcp:roi
npm run mcp:date-time
```

See `mcp/tool-registry.ts` for the current deterministic MCP server inventory, tool names, npm scripts, and authorization classification.
The same inventory is available at `GET /api/mcp/tools` for programmatic discovery.