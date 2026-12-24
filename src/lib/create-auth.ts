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
        phone: { type: "string", required: false },
        companyId: { type: "number", required: false },
        billedTo: { type: "string", required: false, input: false },
        role: { type: "string", required: false, input: false },
        status: { type: "string", required: false, input: false },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (data) => {
            const companyId = (data.companyId as number | null | undefined) ?? null;
            if (companyId !== null) {
              const [company] = await db.select().from(schema.companies).where(eq(schema.companies.id, companyId));
              if (!company) throw new APIError("BAD_REQUEST", { message: "Choose a company from the list." });
            }
            const name = data.name.trim();
            if (!name) throw new APIError("BAD_REQUEST", { message: "Enter your name." });
            const billedTo = companyId === null ? "self" : "company";
            return { data: { ...data, name, companyId, billedTo, role: "employee", status: "pending" } };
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
    // An office shares one IP address, so the defaults are too strict
    rateLimit: {
      storage: "database",
      customRules: { "/sign-in/email": { window: 60, max: 20 }, "/sign-up/email": { window: 60, max: 20 } },
    },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] } },
  });
}

export type Auth = ReturnType<typeof createAuth>;
