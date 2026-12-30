# Engineering Decisions

## ENG-DEC-003: Direct API Integration

- **Status:** Accepted
- **Date:** 2026-12-30
- **Builds on:** ENG-DEC-001 (AI-native full-stack architecture), ENG-DEC-002 (Supabase Auth)

### Decision

The browser calls FastAPI directly over REST and sends the Supabase access
token in the `Authorization: Bearer` header. There is no BFF layer.

- Next.js owns UI, interaction, frontend state, and the authentication session.
- FastAPI is the source of truth for authorization, business logic, input
  validation, and database access.
- Supabase is used for authentication only. The Supabase client stores and
  refreshes the session.
- CORS allows explicitly configured origins only.
- Protected frontend routes are a user experience feature, not a security boundary.

### Trade-offs

- Simpler request path, and no business logic duplicated in Next.js.
- The session is stored in browser `localStorage`, so an XSS vulnerability could
  expose tokens. Avoid rendering untrusted HTML.
- Next.js server code cannot read the session, so authenticated data is fetched
  in Client Components.

### Revisit when

Server-rendered authenticated data, HTTP-only cookie sessions, or aggregation of
several backends becomes a real requirement.
