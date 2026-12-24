import { and, asc, desc, eq, gte, isNull, lte, type SQL } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { closingOverrides, companies, lunches, lunchPrices, settings, user } from "@/db/schema";
import { ApiError } from "./api";
import { addDays, now, toSeconds, weekday } from "./dates";

export const DAYS_AHEAD = 31;

export const loadSettings = cache(async () => {
  const [row] = await getDb().select().from(settings).where(eq(settings.id, 1));
  if (!row) throw new ApiError(500, "Settings are missing. Run the seed script.");
  return row;
});

export const dayStatus = cache(async (date?: string) => {
  const config = await loadSettings();
  const current = now(config.timeZone);
  const day = date ?? current.date;
  const [override] = await getDb().select().from(closingOverrides).where(eq(closingOverrides.date, day));
  const usualClosingTime = config.closingTime.slice(0, 5);
  const closingTime = override?.closingTime.slice(0, 5) ?? usualClosingTime;
  const isLunchDay = config.lunchDays.includes(weekday(day));
  const left = day === current.date ? toSeconds(closingTime) - current.seconds : null;
  const inRange = day >= current.date && day <= addDays(current.date, DAYS_AHEAD);
  return {
    date: day,
    today: current.date,
    closingTime,
    usualClosingTime,
    isLunchDay,
    open: isLunchDay && inRange && (left === null || left > 0),
    secondsLeft: left === null ? null : Math.max(0, left),
  };
});

async function priceFor(date: string) {
  const db = getDb();
  const [price] = await db.select().from(lunchPrices)
    .where(lte(lunchPrices.effectiveFrom, date)).orderBy(desc(lunchPrices.effectiveFrom)).limit(1);
  const [first] = price ? [price] : await db.select().from(lunchPrices).orderBy(asc(lunchPrices.effectiveFrom)).limit(1);
  if (!first) throw new ApiError(500, "No lunch price is set.");
  return first.amount;
}

type Actor = { id: string; role: "employee" | "manager" };

async function checkAllowed(actor: Actor, userId: string, date: string) {
  if (actor.role !== "manager" && userId !== actor.id) throw new ApiError(403, "Only a manager can do this.");
  const status = await dayStatus(date);
  if (actor.role === "manager") {
    if (date > addDays(status.today, DAYS_AHEAD)) throw new ApiError(400, "That date is too far ahead.");
  } else if (!status.open) {
    throw new ApiError(409, "Sign-up is closed for that day.");
  }
}

export async function addLunch(actor: Actor, userId: string, date: string) {
  await checkAllowed(actor, userId, date);
  const [person] = await getDb().select().from(user).where(eq(user.id, userId));
  if (!person || person.status === "pending") throw new ApiError(404, "Person not found.");
  await getDb().insert(lunches).values({
    userId,
    date,
    price: await priceFor(date),
    billedTo: person.billedTo,
    companyId: person.companyId,
    addedBy: actor.id === userId ? null : actor.id,
  }).onConflictDoNothing();
}

export async function removeLunch(actor: Actor, userId: string, date: string) {
  await checkAllowed(actor, userId, date);
  const match = and(eq(lunches.userId, userId), eq(lunches.date, date));
  const [found] = await getDb().select().from(lunches).where(match);
  if (!found) return;
  if (found.invoiceId !== null) throw new ApiError(409, "This lunch is already on an invoice.");
  await getDb().delete(lunches).where(and(match, isNull(lunches.invoiceId)));
}

type Filters = { from: string; to: string; userId?: string; companyId?: number | "none" };

export function listLunches({ from, to, userId, companyId }: Filters) {
  const where: SQL[] = [gte(lunches.date, from), lte(lunches.date, to)];
  if (userId) where.push(eq(lunches.userId, userId));
  if (companyId === "none") where.push(isNull(lunches.companyId));
  else if (companyId) where.push(eq(lunches.companyId, companyId));
  return getDb()
    .select({
      date: lunches.date,
      userId: lunches.userId,
      name: user.name,
      companyId: lunches.companyId,
      companyName: companies.name,
      billedTo: lunches.billedTo,
      price: lunches.price,
      addedByManager: lunches.addedBy,
      signedUpAt: lunches.createdAt,
      invoiceId: lunches.invoiceId,
    })
    .from(lunches)
    .innerJoin(user, eq(lunches.userId, user.id))
    .leftJoin(companies, eq(lunches.companyId, companies.id))
    .where(and(...where))
    .orderBy(asc(lunches.date), asc(user.name))
    .then((rows) => rows.map((row) => ({ ...row, addedByManager: row.addedByManager !== null })));
}

export function countByCompany(people: { companyName: string | null }[]) {
  const counts = new Map<string, number>();
  for (const { companyName } of people) {
    const name = companyName ?? "No company";
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => ({ name, count }));
}

export async function loadSettingsWithPrices() {
  const row = await loadSettings();
  const prices = await getDb().select().from(lunchPrices).orderBy(desc(lunchPrices.effectiveFrom));
  return { ...row, closingTime: row.closingTime.slice(0, 5), prices };
}
