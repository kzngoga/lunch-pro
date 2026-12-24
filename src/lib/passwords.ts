import { and, eq, ne } from "drizzle-orm";
import type { Db } from "../db";
import { account, session } from "../db/schema";
import type { Auth } from "./create-auth";

const credential = (userId: string) => and(eq(account.userId, userId), eq(account.providerId, "credential"));

export async function checkPassword(db: Db, auth: Auth, userId: string, password: string) {
  const [found] = await db.select({ hash: account.password }).from(account).where(credential(userId));
  if (!found?.hash) return false;
  const { password: hasher } = await auth.$context;
  return hasher.verify({ hash: found.hash, password });
}

export async function setPassword(db: Db, auth: Auth, userId: string, password: string, keepSessionId?: string) {
  const { password: hasher } = await auth.$context;
  const hash = await hasher.hash(password);
  await db.update(account).set({ password: hash }).where(credential(userId));
  const others = keepSessionId ? and(eq(session.userId, userId), ne(session.id, keepSessionId)) : eq(session.userId, userId);
  await db.delete(session).where(others);
}
