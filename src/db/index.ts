import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { cache } from "react";
import * as schema from "./schema";

export function createDb(pool: Pool) {
  return drizzle({ client: pool, schema });
}

// Cloudflare Workers cannot share connections between requests
export const getDb = cache(() =>
  createDb(new Pool({ connectionString: process.env.DATABASE_URL, maxUses: 1 })),
);

export type Db = ReturnType<typeof createDb>;
