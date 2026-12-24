import { config } from "dotenv";
import { and, eq } from "drizzle-orm";
import { Pool } from "pg";
import { createDb } from "../src/db";
import { user } from "../src/db/schema";
import { issueRecoveryCode } from "../src/lib/recovery";

config({ path: process.env.ENV_FILE ?? ".env.local", quiet: true });

async function main() {
  const email = process.argv[2]?.toLowerCase();
  if (!email) throw new Error("Usage: pnpm recovery-code <manager email>");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = createDb(pool);
  try {
    const [manager] = await db.select().from(user)
      .where(and(eq(user.email, email), eq(user.role, "manager"), eq(user.status, "active")));
    if (!manager) throw new Error("No active manager has that email.");
    console.log(`Recovery code: ${await issueRecoveryCode(db, manager.id)}`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
