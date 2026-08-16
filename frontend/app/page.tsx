"use client";

import { useEffect, useState, type FormEvent } from "react";

type Task = { id: number; title: string; status: "todo" | "done"; createdAt: string };

export default function HomePage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    const response = await fetch("/api/tasks", { cache: "no-store" });
    setTasks(await response.json());
    setLoading(false);
  }

  useEffect(() => { void refresh(); }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title })
    });
    if (!response.ok) {
      setError((await response.json()).error ?? "Could not create task");
      return;
    }
    setTitle("");
    await refresh();
  }

  async function complete(id: number) {
    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id })
    });
    await refresh();
  }

  return (
    <main className="shell">
      <header className="hero">
        <p className="eyebrow">LOCAL-TO-POSTGRES KIT</p>
        <h1>A tiny workflow with a serious contract.</h1>
        <p className="lede">Create work locally, keep the API stable, and move storage from SQLite to PostgreSQL when the project earns it.</p>
      </header>

      <section className="panel" aria-labelledby="tasks-heading">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">DEMO WORKFLOW</p>
            <h2 id="tasks-heading">Compatibility tasks</h2>
          </div>
          <span className="badge">SQLite / API</span>
        </div>

        <form onSubmit={submit} className="task-form">
          <label htmlFor="task-title">New task</label>
          <div className="form-row">
            <input id="task-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add a contract or migration task" />
            <button type="submit">Add task</button>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
        </form>

        {loading ? <p className="muted">Loading tasks...</p> : tasks.length === 0 ? <p className="empty">No tasks yet. Add the first one to exercise the API contract.</p> : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className={task.status === "done" ? "task done" : "task"}>
                <div>
                  <strong>{task.title}</strong>
                  <span>{task.status === "done" ? "Completed" : "Open"}</span>
                </div>
                {task.status === "todo" && <button className="secondary" onClick={() => void complete(task.id)}>Complete</button>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="footer">A small public proof project: contract-first storage, fast feedback, and honest milestones.</footer>
    </main>
  );
}
