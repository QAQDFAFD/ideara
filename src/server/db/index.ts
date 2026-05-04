import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

let client: postgres.Sql | null = null;
let db: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to access the Ideara database.");
  }

  if (!client) {
    client = postgres(process.env.DATABASE_URL, {
      prepare: false,
      max: 5,
    });
  }

  if (!db) {
    db = drizzle(client, { schema });
  }

  return db;
}

export { schema };
