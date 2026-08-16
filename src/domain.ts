export type TaskStatus = "todo" | "done";

export type Task = {
  id: number;
  title: string;
  status: TaskStatus;
  createdAt: string;
};

export interface TaskStore {
  list(): Promise<Task[]>;
  create(title: string): Promise<Task>;
  complete(id: number): Promise<boolean>;
}

export interface ImportableTaskStore extends TaskStore {
  upsert(task: Task): Promise<void>;
}

export function cleanTitle(title: string): string {
  const value = title.trim();
  if (value.length < 3) throw new Error("Task title must contain at least 3 characters");
  if (value.length > 120) throw new Error("Task title must contain at most 120 characters");
  return value;
}
