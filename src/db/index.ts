import { AsyncLocalStorage } from "node:async_hooks";
import { drizzle } from "drizzle-orm/node-postgres";
import { after } from "next/server";
import { Client, type Pool } from "pg";
import { cache } from "react";
import { joinWrites } from "./join-writes";
import * as schema from "./schema";

export function createDb(client: Pool | Client) {
  return drizzle({ client, schema });
}

export type Db = ReturnType<typeof createDb>;

function openClient() {
  // With pipeline, queries started together share one trip to the database
  const client = new Client({ connectionString: process.env.DATABASE_URL, pipeline: true });
  // On Workers, closing a used connection reports a harmless error
  client.on("error", (error) => {
    if (error.message !== "This socket has been closed.") console.error(error);
  });
  client.once("connect", () => joinWrites(client));
  // A failed connection also fails the queries waiting on it
  client.connect().catch(() => {});
  return client;
}

const close = (client: Client) => client.end().catch(() => {});

const apiDb = new AsyncLocalStorage<Db>();

// Cloudflare Workers cannot share connections between requests
const pageDb = cache(() => {
  const client = openClient();
  after(() => close(client));
  return createDb(client);
});

export const getDb = () => apiDb.getStore() ?? pageDb();

// React's cache only covers pages, so API routes share one connection here
export async function withRequestDb<T>(run: () => Promise<T>) {
  const client = openClient();
  try {
    return await apiDb.run(createDb(client), run);
  } finally {
    void close(client);
  }
}
