import { APIError, betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { eq } from "drizzle-orm";
import type { Db } from "../db";
import * as schema from "../db/schema";

export function createAuth(db: Db) {
  return betterAuth({
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    user: {
      additionalFields: {
        phone: { type: "string", required: true },
        role: { type: "string", required: false, input: false },
        status: { type: "string", required: false, input: false },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (data) => {
            const name = data.name.trim();
            if (!name) throw new APIError("BAD_REQUEST", { message: "Enter your name." });
            return { data: { ...data, name, role: "employee", status: "active" } };
          },
        },
      },
      session: {
        create: {
          before: async (session) => {
            const [found] = await db.select({ status: schema.user.status }).from(schema.user).where(eq(schema.user.id, session.userId));
            if (found?.status === "inactive") throw new APIError("FORBIDDEN", { message: "This account is inactive." });
          },
        },
      },
    },
    // Browsers allow 400 days at most, and every day of use starts the count again
    session: { expiresIn: 400 * 86_400, updateAge: 86_400 },
    // An office shares one IP address, so the defaults are too strict
    rateLimit: {
      storage: "database",
      customRules: { "/sign-in/email": { window: 60, max: 20 }, "/sign-up/email": { window: 60, max: 20 } },
    },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] } },
  });
}

export type Auth = ReturnType<typeof createAuth>;
