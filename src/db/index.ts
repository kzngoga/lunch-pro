import { AsyncLocalStorage } from "node:async_hooks";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { cache } from "react";
import * as schema from "./schema";

export function createDb(pool: Pool) {
  return drizzle({ client: pool, schema });
}

export type Db = ReturnType<typeof createDb>;

function requestPool() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  // On Workers, closing a used connection reports a harmless error
  pool.on("error", (error) => {
    if (error.message !== "This socket has been closed.") console.error(error);
  });
  return pool;
}

const apiDb = new AsyncLocalStorage<Db>();

// Cloudflare Workers cannot share connections between requests
const pageDb = cache(() => createDb(requestPool()));

export const getDb = () => apiDb.getStore() ?? pageDb();

// React's cache only covers pages, so API routes share one connection here
export async function withRequestDb<T>(run: () => Promise<T>) {
  const pool = requestPool();
  try {
    return await apiDb.run(createDb(pool), run);
  } finally {
    void pool.end().catch(() => {});
  }
}
