import { eq } from "drizzle-orm";
import type { Db } from "../db";
import { user } from "../db/schema";
import { hashCode, recoveryCode } from "./codes";

export async function issueRecoveryCode(db: Db, userId: string) {
  const code = recoveryCode();
  await db.update(user).set({ recoveryCodeHash: await hashCode(code) }).where(eq(user.id, userId));
  return code;
}
