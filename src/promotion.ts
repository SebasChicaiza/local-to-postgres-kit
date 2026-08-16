import type { ImportableTaskStore, TaskStore } from "./domain.ts";

export type PromotionSummary = {
  imported: number;
  source: "sqlite";
  target: "postgres";
};

export async function promoteTasks(source: TaskStore, target: ImportableTaskStore): Promise<PromotionSummary> {
  const existing = await target.list();
  if (existing.length > 0) {
    throw new Error("Refusing to promote into a non-empty target database");
  }

  const tasks = await source.list();
  for (const task of tasks) await target.upsert(task);
  return { imported: tasks.length, source: "sqlite", target: "postgres" };
}
