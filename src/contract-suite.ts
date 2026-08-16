import assert from "node:assert/strict";
import type { TaskStore } from "./domain.ts";

export async function runTaskContract(store: TaskStore): Promise<void> {
  const before = await store.list();
  assert.equal(before.length, 0, "a fresh store should start empty");

  const created = await store.create("Read the compatibility contract carefully");
  assert.equal(created.status, "todo");
  assert.equal(created.title, "Read the compatibility contract carefully");

  const listed = await store.list();
  assert.equal(listed.length, 1);
  assert.equal(listed[0].id, created.id);

  assert.equal(await store.complete(created.id), true);
  assert.equal(await store.complete(created.id), false, "completion should be idempotent");
  assert.equal((await store.list())[0].status, "done");

  await assert.rejects(
    () => store.create("x"),
    /at least 3 characters/
  );
}
