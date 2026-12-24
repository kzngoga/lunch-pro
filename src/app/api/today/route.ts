import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { lunches } from "@/db/schema";
import { handle } from "@/lib/api";
import { dayStatus } from "@/lib/lunches";
import { requireUser } from "@/lib/session";

export const GET = handle(async (request) => {
  const me = await requireUser(request);
  const status = await dayStatus();
  const [lunch] = await getDb().select({ id: lunches.id }).from(lunches)
    .where(and(eq(lunches.userId, me.id), eq(lunches.date, status.date)));
  return { ...status, signedUp: Boolean(lunch) };
});
