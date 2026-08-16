import assert from "node:assert/strict";
import test from "node:test";
import { GET, PATCH, POST } from "../app/api/tasks/route.ts";

test("task API returns created tasks and rejects invalid titles", async () => {
  const invalid = await POST(new Request("http://localhost/api/tasks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "no" })
  }));
  assert.equal(invalid.status, 400);

  const created = await POST(new Request("http://localhost/api/tasks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "Test the API boundary" })
  }));
  assert.equal(created.status, 201);
  assert.equal((await created.json()).title, "Test the API boundary");

  const listed = await GET();
  assert.equal(listed.status, 200);
  const task = (await listed.json())[0];
  assert.equal(task.title, "Test the API boundary");

  const completed = await PATCH(new Request("http://localhost/api/tasks", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: task.id })
  }));
  assert.equal(completed.status, 200);
  assert.equal((await completed.json()).status, "done");
});
