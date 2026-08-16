# Decision 001: Keep the first product small

## Context

The project is intended to demonstrate compatibility engineering, developer experience, and frontend quality. A large feature list would make it harder to finish, test, and review publicly.

## Decision

The first product is a task workflow with a single table and three state-changing behaviors: create, list, and complete.

## Consequences

- The contract stays understandable in one sitting.
- SQLite/PostgreSQL differences remain visible.
- The CLI and UI can be polished before adding authentication, realtime, or file storage.
- Promotion and browser testing can be demonstrated without a large product surface.

## Rejected for the first milestone

Authentication, billing, realtime collaboration, file uploads, multi-tenant authorization, and a Supabase-compatible API. Those are separate products, not prerequisites for proving the engineering method here.
