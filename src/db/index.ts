import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { cache } from "react";
import * as schema from "./schema";

export function createDb(pool: Pool) {
  return drizzle({ client: pool, schema });
}

function requestPool() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, maxUses: 1 });
  // On Workers, closing a used connection reports a harmless error
  pool.on("error", (error) => {
    if (error.message !== "This socket has been closed.") console.error(error);
  });
  return pool;
}

// Cloudflare Workers cannot share connections between requests
export const getDb = cache(() => createDb(requestPool()));

export type Db = ReturnType<typeof createDb>;
