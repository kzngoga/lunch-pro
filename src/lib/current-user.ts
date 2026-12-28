import { getSessionCookie } from "better-auth/cookies";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { companies, session, user } from "@/db/schema";
import { getAuth } from "./auth";

export async function currentUser(headers: Headers) {
  const token = getSessionCookie(headers)?.split(".")[0];
  if (!token) return null;
  // Asked together to save time, but only Better Auth decides if the login is valid
  const [login, [found]] = await Promise.all([
    getAuth().api.getSession({ headers }),
    getDb().select({ user, companyName: companies.name }).from(session)
      .innerJoin(user, eq(session.userId, user.id))
      .leftJoin(companies, eq(user.companyId, companies.id))
      .where(eq(session.token, token)),
  ]);
  if (!login || !found || found.user.id !== login.user.id || found.user.status === "inactive") return null;
  return { ...found.user, companyName: found.companyName, sessionId: login.session.id };
}
