import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { runTaskContract } from "../src/contract-suite.ts";
import { SqliteTaskStore } from "../src/sqlite-store.ts";

test("SQLite store satisfies the shared task contract", async () => {
  const store = new SqliteTaskStore(new DatabaseSync(":memory:"));
  try {
    await runTaskContract(store);
  } finally {
    store.close();
  }
});

test("SQLite rejects invalid task titles at the domain boundary", async () => {
  const store = new SqliteTaskStore(new DatabaseSync(":memory:"));
  try {
    await assert.rejects(() => store.create("  "), /at least 3 characters/);
  } finally {
    store.close();
  }
});
