# Contributing

Thanks for taking a look. This is a small public learning project, so clarity and focused changes matter more than feature volume.

## Before opening a change

```bash
npm install
npm test
npm --prefix frontend install
npm --prefix frontend run typecheck
npm --prefix frontend test
npm --prefix frontend run build
```

## Change guidelines

- Keep the domain contract independent of database clients.
- Add or update contract tests when observable behavior changes.
- Document intentional SQLite/PostgreSQL differences.
- Do not commit `.env` files, database files, credentials, or client information.
- Keep README claims aligned with completed checks.
- Prefer one focused pull request over a broad rewrite.

## Commit style

Use concise present-tense messages, for example:

```text
Add PostgreSQL contract runner
```
