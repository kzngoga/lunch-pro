import { and, desc, eq, gte, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { lunches, lunchPrices, settings } from "@/db/schema";
import { ApiError, body, handle } from "@/lib/api";
import { today } from "@/lib/dates";
import { requireManager } from "@/lib/session";
import { isoDate, timeOfDay } from "@/lib/validation";

async function current() {
  const db = getDb();
  const [row] = await db.select().from(settings).where(eq(settings.id, 1));
  if (!row) throw new ApiError(500, "Settings are missing. Run the seed script.");
  const prices = await db.select().from(lunchPrices).orderBy(desc(lunchPrices.effectiveFrom));
  return { ...row, closingTime: row.closingTime.slice(0, 5), prices };
}

export const GET = handle(async (request) => {
  await requireManager(request);
  return current();
});

const changes = z.object({
  closingTime: timeOfDay.optional(),
  lunchDays: z.array(z.number().int().min(1).max(7)).min(1, "Choose at least one day.").optional(),
  businessName: z.string().trim().max(200).optional(),
  paymentDetails: z.string().trim().max(1000).optional(),
  price: z.object({
    amount: z.number().int().positive("Enter a price above zero.").max(1_000_000),
    effectiveFrom: isoDate,
  }).optional(),
});

export const PATCH = handle(async (request) => {
  await requireManager(request);
  const { price, lunchDays, ...rest } = await body(request, changes);
  const { timeZone } = await current();
  if (price && price.effectiveFrom < today(timeZone)) {
    throw new ApiError(400, "A new price cannot start in the past.");
  }
  await getDb().transaction(async (tx) => {
    const fields = { ...rest, ...(lunchDays ? { lunchDays: [...new Set(lunchDays)].sort() } : {}) };
    if (Object.keys(fields).length) await tx.update(settings).set(fields).where(eq(settings.id, 1));
    if (price) {
      await tx.insert(lunchPrices).values(price)
        .onConflictDoUpdate({ target: lunchPrices.effectiveFrom, set: { amount: price.amount } });
      // Lunches already signed up from that date take the price for their day
      await tx.update(lunches)
        .set({ price: sql`(select amount from lunch_prices p where p.effective_from <= ${lunches.date} order by p.effective_from desc limit 1)` })
        .where(and(isNull(lunches.invoiceId), gte(lunches.date, price.effectiveFrom)));
    }
  });
  return current();
});
