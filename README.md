# Local-to-Postgres Kit

> A small, local-first developer tool that lets a TypeScript app start on SQLite and graduate to PostgreSQL without changing its application contract.

[![CI](https://github.com/SebasChicaiza/local-to-postgres-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/SebasChicaiza/local-to-postgres-kit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Local-to-Postgres Kit is a deliberately small compatibility project. It combines a usable task workflow with the engineering problems that make local-first developer tools interesting:

- the same behavior behind SQLite and PostgreSQL adapters;
- a typed API boundary and a CLI that keeps feedback fast;
- a Next.js surface that is accessible, testable, and easy to run locally;
- a documented path from a local prototype to a hosted database.

This repository is an independent learning and portfolio project. It is not affiliated with Supabase, does not copy Supabase code, and does not claim to implement Supabase compatibility.

## Why this exists

Many prototypes begin with a local database and later need a more durable production store. The dangerous part is not changing a connection string. It is preserving behavior while SQL dialects, types, transactions, error cases, and deployment assumptions change underneath the application.

This project makes those seams visible. The domain contract is written first, each storage adapter is tested against it, and the CLI and web UI consume the same product behavior.

## Current status

The public-foundation milestone is complete:

- ✅ strict TypeScript domain contract;
- ✅ SQLite adapter using Node's built-in `node:sqlite` module;
- ✅ PostgreSQL adapter using `pg`;
- ✅ reusable contract suite for create, list, completion, idempotency, and validation;
- ✅ JSON-producing CLI;
- ✅ Next.js App Router interface and API route;
- ✅ frontend API test, typecheck, and production build;
- ✅ real PostgreSQL contract run against an isolated database;
- ✅ Playwright browser flow and automated axe accessibility scan;
- ✅ GitHub Actions workflow for core and frontend checks.

The next milestones are intentionally visible in the repository rather than hidden behind a large promise:

1. add a safe local-to-Postgres promotion command;
2. deploy a small public demo and collect real feedback;
3. use that feedback to decide the next smallest useful feature.

## Architecture

```text
                         +----------------------+
                         |  Next.js web surface  |
                         |  React + API route    |
                         +----------+-----------+
                                    |
                         +----------v-----------+
                         |  Domain contract     |
                         |  validation + types  |
                         +----------+-----------+
                                    |
                    +---------------+---------------+
                    |                               |
          +---------v---------+           +---------v---------+
          | SQLite adapter    |           | PostgreSQL adapter |
          | local prototype   |           | hosted target      |
          +-------------------+           +--------------------+
                    ^                               ^
                    |                               |
          +---------+-------------------------------+---------+
          |        shared conformance and migration tests     |
          +--------------------------------------------------+

                         +----------------------+
                         | TypeScript CLI       |
                         | init/create/list/... |
                         +----------------------+
```

The important boundary is `TaskStore`. SQLite and PostgreSQL have different parameter syntax and storage details, but the application should observe the same behavior. The contract suite is the executable specification for that promise.

More detail is in [`docs/architecture.md`](docs/architecture.md), and the first scope decision is recorded in [`docs/decisions/001-small-scope.md`](docs/decisions/001-small-scope.md).

## Quick start

Requirements:

- Node.js 22.5 or newer;
- npm 10 or newer;
- PostgreSQL only for the optional adapter milestone.

```bash
git clone https://github.com/SebasChicaiza/local-to-postgres-kit.git
cd local-to-postgres-kit
npm install
npm test
```

Try the local CLI:

```bash
npm run create -- "Write a compatibility test"
npm run list
npm run complete -- 1
```

The command creates `local-to-postgres.sqlite` in the repository root. It is ignored by Git and is safe to delete when you want a clean local run.

Run the frontend checks and development server:

```bash
npm --prefix frontend install
npm --prefix frontend run typecheck
npm --prefix frontend test
npm --prefix frontend run build
npm --prefix frontend exec playwright install chromium
npm --prefix frontend run e2e
npm run frontend:dev
```

Open `http://localhost:3000` after starting the dev server.

## PostgreSQL milestone

The PostgreSQL adapter is kept behind a lazy `pg` import so the SQLite path stays lightweight. With a PostgreSQL instance available:

```bash
DATABASE_URL=postgres://localhost/local_to_postgres npm run postgres:check
```

The check creates its contract table and reports whether the PostgreSQL adapter satisfies the same behavior specification as the local adapter. CI runs this check against a disposable PostgreSQL service.

Promote a local database only into an empty PostgreSQL target:

```bash
SQLITE_PATH=local-to-postgres.sqlite \
DATABASE_URL=postgres://localhost/local_to_postgres \
npm run promote
```

Promotion preserves task identifiers and state. It refuses to continue when the target already contains rows, making an accidental overwrite an explicit decision instead of a silent side effect.

## Quality gates

The repository treats tests as product behavior, not ceremony:

| Gate | What it protects | Current command |
| --- | --- | --- |
| Domain contract | Observable storage behavior | `npm test` |
| API contract | HTTP status and response behavior | `npm --prefix frontend test` |
| Type boundary | Invalid shapes and unsafe drift | `npm --prefix frontend run typecheck` |
| Production build | Next.js integration | `npm --prefix frontend run build` |
| Cross-database behavior | SQLite/PostgreSQL parity | `npm run postgres:check` |
| Promotion safety | Empty-target guard and stable IDs | `npm test` |
| Browser behavior | Real user flow | `npm --prefix frontend run e2e` |
| Accessibility | Automated axe scan on the home page | `npm --prefix frontend run e2e` |

CI runs the completed gates on every push and pull request. A future failure should add a regression test at the cheapest layer that can catch it.

## Design principles

1. **Contract before adapter.** Define what the application can observe before choosing storage details.
2. **Small surface, real behavior.** A narrow workflow is easier to test and easier for another developer to understand.
3. **Promotion must be explicit.** Moving from local to hosted storage should be inspectable, repeatable, and reversible where possible.
4. **Public claims follow evidence.** The repository labels unfinished milestones instead of presenting them as production experience.
5. **AI assistance needs guardrails.** Generated code must pass the same types, tests, and review boundaries as handwritten code.

## Repository map

```text
src/
  domain.ts          shared types and validation
  sqlite-store.ts    SQLite implementation
  postgres-store.ts  PostgreSQL implementation
  contract-suite.ts  executable behavior specification
  cli.ts             local developer workflow
test/                core contract tests
frontend/app/        Next.js UI and API route
frontend/test/       frontend API tests
docs/                architecture and decision records
.github/workflows/   CI quality gates
```

## Contributing

Start with [`CONTRIBUTING.md`](CONTRIBUTING.md). In particular, changes to the domain contract should include an adapter test and a short explanation of any SQLite/PostgreSQL difference.

## License

MIT. See [`LICENSE`](LICENSE).
