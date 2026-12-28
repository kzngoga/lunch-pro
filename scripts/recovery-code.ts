import { config } from "dotenv";
import { and, eq } from "drizzle-orm";
import { Pool } from "pg";
import { createDb } from "../src/db";
import { user } from "../src/db/schema";
import { cleanPhone } from "../src/lib/phone";
import { issueRecoveryCode } from "../src/lib/recovery";

config({ path: process.env.ENV_FILE ?? ".env.local", quiet: true });

async function main() {
  const phone = cleanPhone(process.argv.slice(2).join(""));
  if (!phone) throw new Error("Usage: pnpm recovery-code <manager phone number>");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = createDb(pool);
  try {
    const [manager] = await db.select().from(user)
      .where(and(eq(user.phone, phone), eq(user.role, "manager"), eq(user.status, "active")));
    if (!manager) throw new Error("No active manager has that phone number.");
    console.log(`Recovery code: ${await issueRecoveryCode(db, manager.id)}`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
