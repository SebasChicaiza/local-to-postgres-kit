# Architecture notes

## Product boundary

The project has one deliberately small workflow: create, list, and complete a task. That is enough surface area to expose validation, ordering, state transitions, idempotency, and storage differences without pretending to be a complete project-management platform.

## Contract boundary

`TaskStore` is the application-facing interface. It owns no SQL dialect details. Each adapter is responsible for translating the contract into its database's query and result format.

The shared contract suite should be run against every adapter. When a difference is intentional, it belongs in a named test and documentation, not in an undocumented branch in the UI.

## Runtime boundary

- The CLI uses SQLite directly for a fast local loop.
- The PostgreSQL adapter is lazy-loaded so local users do not need a running database.
- The Next.js app currently demonstrates the API boundary with an in-memory route handler. The promotion milestone will connect the route to a configured store without changing the UI contract.

## Promotion boundary

The planned promotion path is:

1. inspect the local schema and data;
2. validate that the target database is reachable;
3. apply the target schema;
4. copy records with stable identifiers and explicit conflict behavior;
5. run the same contract checks against the target;
6. emit a machine-readable summary.

The first promotion command fails closed when a target is missing or non-empty. It preserves task identifiers and state, then emits a machine-readable summary. It never silently overwrites a production database.
