import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { closingOverrides } from "@/db/schema";
import { body, handle } from "@/lib/api";
import { dayStatus } from "@/lib/lunches";
import { requireManager } from "@/lib/session";
import { timeOfDay } from "@/lib/validation";

const input = z.object({ closingTime: timeOfDay });

export const PUT = handle(async (request) => {
  const manager = await requireManager(request);
  const { closingTime } = await body(request, input);
  const { today } = await dayStatus();
  const change = { closingTime, changedBy: manager.id, updatedAt: new Date() };
  await getDb().insert(closingOverrides).values({ date: today, ...change })
    .onConflictDoUpdate({ target: closingOverrides.date, set: change });
  return dayStatus();
});

export const DELETE = handle(async (request) => {
  await requireManager(request);
  const { today } = await dayStatus();
  await getDb().delete(closingOverrides).where(eq(closingOverrides.date, today));
  return dayStatus();
});
