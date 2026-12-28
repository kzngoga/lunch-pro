import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { Pool } from "pg";
import { createDb } from "../src/db";
import { companies, lunchPrices, settings, user } from "../src/db/schema";
import { createAuth } from "../src/lib/create-auth";
import { cleanPhone, loginEmail } from "../src/lib/phone";

config({ path: process.env.ENV_FILE ?? ".env.local", quiet: true });

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

async function main() {
  const phone = cleanPhone(required("MANAGER_PHONE"));
  if (!phone) throw new Error("MANAGER_PHONE is not a valid phone number.");
  const email = loginEmail(phone);
  const pool = new Pool({ connectionString: required("DATABASE_URL") });
  const db = createDb(pool);
  try {
    await db.insert(settings).values({ id: 1 }).onConflictDoNothing();
    const [price] = await db.select().from(lunchPrices).limit(1);
    if (!price) {
      const today = new Date().toISOString().slice(0, 10);
      await db.insert(lunchPrices).values({ effectiveFrom: today, amount: Number(process.env.LUNCH_PRICE ?? 3000) });
    }

    if (process.argv.includes("--sample")) {
      await db.insert(companies).values([
        { name: "Northline", payPeriod: "weekly" },
        { name: "Baobab Studio", payPeriod: "monthly" },
        { name: "Kite Logistics", payPeriod: "biweekly" },
      ]).onConflictDoNothing();
    }

    const [existing] = await db.select().from(user).where(eq(user.email, email));
    if (!existing) {
      await createAuth(db).api.signUpEmail({
        body: { email, phone, name: required("MANAGER_NAME"), password: required("MANAGER_PASSWORD") },
      });
    }
    await db.update(user).set({ role: "manager", status: "active", billedTo: "self" }).where(eq(user.email, email));
    console.log(existing ? "Manager already existed, access confirmed." : "Manager created.");
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
