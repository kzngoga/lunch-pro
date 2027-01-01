import { getSessionCookie } from "better-auth/cookies";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { session, user } from "@/db/schema";
import { getAuth } from "./auth";

export async function currentUser(headers: Headers) {
  const token = getSessionCookie(headers)?.split(".")[0];
  if (!token) return null;
  // Asked together to save time, but only Better Auth decides if the login is valid
  const [login, [found]] = await Promise.all([
    // Pages cannot save cookies, so only the app's daily check renews the login
    getAuth().api.getSession({ headers, query: { disableRefresh: true } }),
    getDb().select({ user }).from(session).innerJoin(user, eq(session.userId, user.id)).where(eq(session.token, token)),
  ]);
  if (!login || !found || found.user.id !== login.user.id || found.user.status === "inactive") return null;
  return { ...found.user, sessionId: login.session.id };
}
