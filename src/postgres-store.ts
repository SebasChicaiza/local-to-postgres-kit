import { cleanTitle, type ImportableTaskStore, type Task, type TaskStatus } from "./domain.ts";

type QueryResult = { rows: Array<Record<string, unknown>>; rowCount?: number };
type PoolLike = { query(sql: string, values?: unknown[]): Promise<QueryResult>; end(): Promise<void> };

function toTask(row: Record<string, unknown>): Task {
  return {
    id: Number(row.id),
    title: String(row.title),
    status: String(row.status) as TaskStatus,
    createdAt: String(row.created_at)
  };
}

export class PostgresTaskStore implements ImportableTaskStore {
  private readonly pool: PoolLike;

  constructor(pool: PoolLike) {
    this.pool = pool;
  }

  static async connect(connectionString: string): Promise<PostgresTaskStore> {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString }) as unknown as PoolLike;
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id BIGSERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('todo', 'done')) DEFAULT 'todo',
        created_at TIMESTAMPTZ NOT NULL
      );
    `);
    return new PostgresTaskStore(pool);
  }

  async list(): Promise<Task[]> {
    const result = await this.pool.query(
      "SELECT id, title, status, created_at FROM tasks ORDER BY id DESC"
    );
    return result.rows.map(toTask);
  }

  async create(title: string): Promise<Task> {
    const result = await this.pool.query(
      "INSERT INTO tasks (title, status, created_at) VALUES ($1, 'todo', NOW()) RETURNING id, title, status, created_at",
      [cleanTitle(title)]
    );
    return toTask(result.rows[0]);
  }

  async complete(id: number): Promise<boolean> {
    const result = await this.pool.query(
      "UPDATE tasks SET status = 'done' WHERE id = $1 AND status <> 'done'",
      [id]
    );
    return result.rowCount === 1;
  }

  async upsert(task: Task): Promise<void> {
    await this.pool.query(
      `INSERT INTO tasks (id, title, status, created_at) VALUES ($1, $2, $3, $4)
       ON CONFLICT(id) DO UPDATE SET title = EXCLUDED.title, status = EXCLUDED.status, created_at = EXCLUDED.created_at`,
      [task.id, cleanTitle(task.title), task.status, task.createdAt]
    );
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
