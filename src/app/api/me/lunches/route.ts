import { and, eq, isNull, sum, count } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { invoices, lunches } from "@/db/schema";
import { handle } from "@/lib/api";
import { addDays } from "@/lib/dates";
import { dayStatus, listLunches, loadSettings } from "@/lib/lunches";
import { requireUser } from "@/lib/session";

const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Enter a month such as 2027-01.");

export const GET = handle(async (request) => {
  const me = await requireUser(request);
  const { today } = await dayStatus();
  const chosen = month.parse(new URL(request.url).searchParams.get("month") ?? today.slice(0, 7));
  const from = `${chosen}-01`;
  const to = addDays(`${addDays(from, 31).slice(0, 7)}-01`, -1);
  const rows = await listLunches({ from, to, userId: me.id });
  // What the person still owes personally, ahead of any invoice
  const [unbilled] = await getDb().select({ lunches: count(), amount: sum(lunches.price) }).from(lunches)
    .where(and(eq(lunches.userId, me.id), eq(lunches.billedTo, "self"), isNull(lunches.invoiceId)));
  const [billed] = await getDb().select({ amount: sum(invoices.total) }).from(invoices)
    .where(and(eq(invoices.userId, me.id), eq(invoices.status, "unpaid")));
  const { currency, lunchDays } = await loadSettings();
  return {
    month: chosen,
    currency,
    lunchDays,
    lunches: rows.map(({ date, price, billedTo }) => ({ date, price, billedTo })),
    unbilled: { lunches: unbilled.lunches, amount: Number(unbilled.amount ?? 0) },
    unpaidBills: Number(billed.amount ?? 0),
  };
});
