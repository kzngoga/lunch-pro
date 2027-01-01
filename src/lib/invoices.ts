import { and, asc, count, desc, eq, gte, inArray, isNull, lte, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { invoices, lunches, user } from "@/db/schema";
import { ApiError } from "./api";
import { dateIn } from "./dates";
import { payerName, summarize } from "./invoice-rows";
import { dayStatus, loadSettings } from "./lunches";
import { isoDate } from "./validation";

export const invoiceRequest = z
  .object({
    userIds: z.array(z.string().min(1).max(100), "Choose at least one person.").min(1, "Choose at least one person.").max(1000),
    title: z.string().trim().max(100, "Use a shorter invoice name.").default(""),
    from: isoDate,
    to: isoDate,
  })
  .refine((v) => v.to >= v.from, "The end date is before the start date.");

type Request = z.infer<typeof invoiceRequest>;

const billable = ({ userIds, from, to }: Request) =>
  and(inArray(lunches.userId, userIds), isNull(lunches.invoiceId), gte(lunches.date, from), lte(lunches.date, to));

const columns = { userId: lunches.userId, name: user.name, date: lunches.date, price: lunches.price };

async function checkPeriodIsOver(to: string) {
  const status = await dayStatus();
  if (to > status.today) throw new ApiError(400, "The period cannot end in the future.");
  if (to === status.today && status.open) {
    throw new ApiError(409, "Today's sign-up is still open. Wait for it to close.");
  }
}

export async function createInvoice(request: Request) {
  await checkPeriodIsOver(request.to);
  return getDb().transaction(async (tx) => {
    // Locked so two requests cannot bill the same lunch
    const locked = await tx.select({ id: lunches.id, price: lunches.price }).from(lunches).where(billable(request)).for("update");
    if (!locked.length) throw new ApiError(400, "There are no lunches to invoice for that period.");
    const [invoice] = await tx.insert(invoices).values({
      title: request.title,
      periodStart: request.from,
      periodEnd: request.to,
      total: locked.reduce((total, line) => total + line.price, 0),
    }).returning();
    await tx.update(lunches).set({ invoiceId: invoice.id }).where(inArray(lunches.id, locked.map((line) => line.id)));
    return invoice;
  });
}

const summaries = () =>
  getDb().select({
    id: invoices.id,
    title: invoices.title,
    names: sql<string[]>`coalesce(array_agg(distinct ${user.name}) filter (where ${user.name} is not null), '{}')`,
    periodStart: invoices.periodStart,
    periodEnd: invoices.periodEnd,
    total: invoices.total,
    status: invoices.status,
    paidAt: invoices.paidAt,
    createdAt: invoices.createdAt,
    lunches: count(lunches.id),
  }).from(invoices)
    .leftJoin(lunches, eq(lunches.invoiceId, invoices.id))
    .leftJoin(user, eq(lunches.userId, user.id));

const withPayer = <T extends { title: string; names: string[] }>({ names, ...invoice }: T) => ({ ...invoice, payer: payerName(invoice.title, names) });

export async function listInvoices(status?: "paid" | "unpaid") {
  const rows = await summaries().where(status ? eq(invoices.status, status) : undefined).groupBy(invoices.id).orderBy(desc(invoices.id));
  return rows.map(withPayer);
}

export async function getInvoice(id: number) {
  const [[invoice], lines, { currency, businessName, paymentDetails, timeZone }] = await Promise.all([
    summaries().where(eq(invoices.id, id)).groupBy(invoices.id),
    getDb().select(columns).from(lunches)
      .innerJoin(user, eq(lunches.userId, user.id)).where(eq(lunches.invoiceId, id)).orderBy(asc(lunches.date)),
    loadSettings(),
  ]);
  if (!invoice) throw new ApiError(404, "Invoice not found.");
  const number = `LP-${String(id).padStart(4, "0")}`;
  const issuedOn = dateIn(timeZone, invoice.createdAt);
  return { ...withPayer(invoice), issuedOn, number, currency, businessName, paymentDetails, rows: summarize(lines).rows };
}

export type Invoice = Awaited<ReturnType<typeof getInvoice>>;

export const listUnbilled = () =>
  getDb().select(columns).from(lunches).innerJoin(user, eq(lunches.userId, user.id))
    .where(isNull(lunches.invoiceId)).orderBy(asc(user.name), asc(lunches.date));
