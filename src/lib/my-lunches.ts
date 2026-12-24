import { and, count, eq, isNull, sum } from "drizzle-orm";
import { getDb } from "@/db";
import { invoices, lunches } from "@/db/schema";
import { addDays } from "./dates";
import { listLunches, loadSettings } from "./lunches";

export async function myMonth(userId: string, month: string) {
  const from = `${month}-01`;
  const to = addDays(`${addDays(from, 31).slice(0, 7)}-01`, -1);
  const rows = await listLunches({ from, to, userId });
  // What the person still owes personally, ahead of any invoice
  const [unbilled] = await getDb().select({ lunches: count(), amount: sum(lunches.price) }).from(lunches)
    .where(and(eq(lunches.userId, userId), eq(lunches.billedTo, "self"), isNull(lunches.invoiceId)));
  const [billed] = await getDb().select({ amount: sum(invoices.total) }).from(invoices)
    .where(and(eq(invoices.userId, userId), eq(invoices.status, "unpaid")));
  const { currency, lunchDays } = await loadSettings();
  return {
    month,
    from,
    to,
    currency,
    lunchDays,
    lunches: rows.map(({ date, price, billedTo }) => ({ date, price, billedTo })),
    unbilled: { lunches: unbilled.lunches, amount: Number(unbilled.amount ?? 0) },
    unpaidBills: Number(billed.amount ?? 0),
  };
}
