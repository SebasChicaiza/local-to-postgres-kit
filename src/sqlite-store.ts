import { DatabaseSync } from "node:sqlite";
import { cleanTitle, type ImportableTaskStore, type Task, type TaskStatus } from "./domain.ts";

type TaskRow = {
  id: number | bigint;
  title: string;
  status: TaskStatus;
  created_at: string;
};

function toTask(row: TaskRow): Task {
  return {
    id: Number(row.id),
    title: row.title,
    status: row.status,
    createdAt: row.created_at
  };
}

export class SqliteTaskStore implements ImportableTaskStore {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('todo', 'done')) DEFAULT 'todo',
        created_at TEXT NOT NULL
      );
    `);
  }

  async list(): Promise<Task[]> {
    const rows = this.db.prepare(
      "SELECT id, title, status, created_at FROM tasks ORDER BY id DESC"
    ).all() as unknown as TaskRow[];
    return rows.map(toTask);
  }

  async create(title: string): Promise<Task> {
    const createdAt = new Date().toISOString();
    const result = this.db.prepare(
      "INSERT INTO tasks (title, status, created_at) VALUES (?, 'todo', ?)"
    ).run(cleanTitle(title), createdAt);
    const row = this.db.prepare(
      "SELECT id, title, status, created_at FROM tasks WHERE id = ?"
    ).get(Number(result.lastInsertRowid)) as unknown as TaskRow;
    return toTask(row);
  }

  async complete(id: number): Promise<boolean> {
    const result = this.db.prepare(
      "UPDATE tasks SET status = 'done' WHERE id = ? AND status <> 'done'"
    ).run(id);
    return Number(result.changes) > 0;
  }

  async upsert(task: Task): Promise<void> {
    this.db.prepare(
      `INSERT INTO tasks (id, title, status, created_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET title = excluded.title, status = excluded.status, created_at = excluded.created_at`
    ).run(task.id, cleanTitle(task.title), task.status, task.createdAt);
  }

  close(): void {
    this.db.close();
  }
}
