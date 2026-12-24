import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import type { Db } from "../db";
import * as schema from "../db/schema";

export function createAuth(db: Db) {
  return betterAuth({
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    user: {
      additionalFields: {
        phone: { type: "string", required: false },
        companyId: { type: "number", required: false },
        billedTo: { type: "string", required: false, input: false, defaultValue: "company" },
        role: { type: "string", required: false, input: false, defaultValue: "employee" },
        status: { type: "string", required: false, input: false, defaultValue: "pending" },
      },
    },
    rateLimit: { storage: "database" },
  });
}
