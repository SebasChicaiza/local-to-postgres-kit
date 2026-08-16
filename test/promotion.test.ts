import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { promoteTasks } from "../src/promotion.ts";
import { SqliteTaskStore } from "../src/sqlite-store.ts";
import type { ImportableTaskStore, Task } from "../src/domain.ts";

class MemoryImportTarget implements ImportableTaskStore {
  private tasks: Task[] = [];

  async list(): Promise<Task[]> { return this.tasks; }
  async create(title: string): Promise<Task> { throw new Error(`create is not used: ${title}`); }
  async complete(id: number): Promise<boolean> {
    const task = this.tasks.find((candidate) => candidate.id === id);
    if (!task || task.status === "done") return false;
    task.status = "done";
    return true;
  }
  async upsert(task: Task): Promise<void> { this.tasks.push({ ...task }); }
}

test("promotion copies task identity and state", async () => {
  const source = new SqliteTaskStore(new DatabaseSync(":memory:"));
  try {
    const created = await source.create("Keep the migration reversible");
    await source.complete(created.id);
    const target = new MemoryImportTarget();
    const summary = await promoteTasks(source, target);
    assert.deepEqual(summary, { imported: 1, source: "sqlite", target: "postgres" });
    assert.deepEqual(await target.list(), [{ ...created, status: "done" }]);
  } finally {
    source.close();
  }
});

test("promotion refuses a non-empty target", async () => {
  const source = new SqliteTaskStore(new DatabaseSync(":memory:"));
  const target = new MemoryImportTarget();
  try {
    await target.upsert({ id: 99, title: "Existing data", status: "todo", createdAt: new Date().toISOString() });
    await assert.rejects(() => promoteTasks(source, target), /non-empty target/);
  } finally {
    source.close();
  }
});
