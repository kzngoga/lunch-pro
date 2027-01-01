import { and, count, eq, isNull, sum } from "drizzle-orm";
import { getDb } from "@/db";
import { invoices, lunches } from "@/db/schema";
import { monthRange } from "./dates";
import { listLunches, loadSettings } from "./lunches";

export async function myLunchDates(userId: string) {
  const rows = await getDb().select({ date: lunches.date }).from(lunches).where(eq(lunches.userId, userId));
  return rows.map(({ date }) => date);
}

// A shared invoice counts only the person's own lunches
export async function myBalance(userId: string) {
  const [[unbilled], [billed]] = await Promise.all([
    getDb().select({ lunches: count(), amount: sum(lunches.price) }).from(lunches)
      .where(and(eq(lunches.userId, userId), isNull(lunches.invoiceId))),
    getDb().select({ amount: sum(lunches.price) }).from(lunches).innerJoin(invoices, eq(lunches.invoiceId, invoices.id))
      .where(and(eq(lunches.userId, userId), eq(invoices.status, "unpaid"))),
  ]);
  return {
    unbilled: { lunches: unbilled.lunches, amount: Number(unbilled.amount ?? 0) },
    unpaidBills: Number(billed.amount ?? 0),
  };
}

export async function myMonth(userId: string, month: string) {
  const { from, to } = monthRange(month);
  const rows = await listLunches({ from, to, userId });
  const { currency, lunchDays } = await loadSettings();
  return {
    month,
    from,
    to,
    currency,
    lunchDays,
    lunches: rows.map(({ date, price }) => ({ date, price })),
    ...(await myBalance(userId)),
  };
}
