import { NextResponse } from "next/server.js";

type Task = { id: number; title: string; status: "todo" | "done"; createdAt: string };
const tasks: Task[] = [];

export function GET() {
  return NextResponse.json(tasks);
}

export async function POST(request: Request) {
  const body = await request.json() as { title?: string };
  const title = body.title?.trim() ?? "";
  if (title.length < 3) return NextResponse.json({ error: "Title is too short" }, { status: 400 });
  const task: Task = { id: tasks.length + 1, title, status: "todo", createdAt: new Date().toISOString() };
  tasks.unshift(task);
  return NextResponse.json(task, { status: 201 });
}

export async function PATCH(request: Request) {
  const body = await request.json() as { id?: number };
  const id = Number(body.id);
  const task = tasks.find((candidate) => candidate.id === id);
  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  task.status = "done";
  return NextResponse.json(task);
}
