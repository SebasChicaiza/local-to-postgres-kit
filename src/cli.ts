import { DatabaseSync } from "node:sqlite";
import { runTaskContract } from "./contract-suite.ts";
import { PostgresTaskStore } from "./postgres-store.ts";
import { promoteTasks } from "./promotion.ts";
import { SqliteTaskStore } from "./sqlite-store.ts";

const command = process.argv[2] ?? "list";
const title = process.argv.slice(3).join(" ");

if (command === "postgres-check") {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("DATABASE_URL is required for postgres-check");
    process.exitCode = 1;
  } else {
    const store = await PostgresTaskStore.connect(connectionString);
    try {
      await runTaskContract(store);
      console.log(JSON.stringify({ adapter: "postgres", status: "passed" }));
    } finally {
      await store.close();
    }
  }
} else {
  const databasePath = process.env.SQLITE_PATH ?? "local-to-postgres.sqlite";
  const store = new SqliteTaskStore(new DatabaseSync(databasePath));

  try {
    if (command === "list") {
      console.log(JSON.stringify(await store.list(), null, 2));
    } else if (command === "create") {
      console.log(JSON.stringify(await store.create(title || "Practice a compatibility contract"), null, 2));
    } else if (command === "complete") {
      const id = Number(title);
      if (!Number.isInteger(id) || id < 1) throw new Error("complete requires a positive numeric id");
      console.log(JSON.stringify({ id, completed: await store.complete(id) }, null, 2));
    } else if (command === "promote") {
      const connectionString = process.env.DATABASE_URL;
      if (!connectionString) throw new Error("DATABASE_URL is required for promote");
      const target = await PostgresTaskStore.connect(connectionString);
      try {
        console.log(JSON.stringify(await promoteTasks(store, target), null, 2));
      } finally {
        await target.close();
      }
    } else {
      console.error(`Unknown command: ${command}`);
      process.exitCode = 1;
    }
  } finally {
    store.close();
  }
}
