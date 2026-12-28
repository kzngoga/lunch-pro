import { and, asc, count, desc, eq, gte, isNull, lte, max, min, sql, sum } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { companies, invoices, lunches, user } from "@/db/schema";
import { ApiError } from "./api";
import { dateIn } from "./dates";
import { dayStatus, loadSettings } from "./lunches";
import { isoDate } from "./validation";

export const invoiceRequest = z
  .object({
    companyId: z.coerce.number().int().positive().optional(),
    userId: z.string().min(1).max(100).optional(),
    from: isoDate,
    to: isoDate,
  })
  .refine((v) => Boolean(v.companyId) !== Boolean(v.userId), "Choose a company or a person.")
  .refine((v) => v.to >= v.from, "The end date is before the start date.");

type Request = z.infer<typeof invoiceRequest>;
type Line = { userId: string; name: string; date: string; price: number };

const billable = ({ companyId, userId, from, to }: Request) =>
  and(
    companyId
      ? and(eq(lunches.billedTo, "company"), eq(lunches.companyId, companyId))
      : and(eq(lunches.billedTo, "self"), eq(lunches.userId, userId!)),
    isNull(lunches.invoiceId),
    gte(lunches.date, from),
    lte(lunches.date, to),
  );

const columns = { userId: lunches.userId, name: user.name, date: lunches.date, price: lunches.price };

// One row per person and price, so every amount can be checked
export function summarize(lines: Line[]) {
  const groups = new Map<string, { name: string; price: number; dates: string[] }>();
  for (const line of lines) {
    const key = `${line.userId}:${line.price}`;
    const group = groups.get(key) ?? { name: line.name, price: line.price, dates: [] };
    group.dates.push(line.date);
    groups.set(key, group);
  }
  const rows = [...groups.values()]
    .map((g) => ({ ...g, dates: g.dates.sort(), lunches: g.dates.length, amount: g.dates.length * g.price }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.price - b.price);
  return { rows, lunches: lines.length, total: lines.reduce((total, line) => total + line.price, 0) };
}

async function checkPeriodIsOver(to: string) {
  const status = await dayStatus();
  if (to > status.today) throw new ApiError(400, "The period cannot end in the future.");
  if (to === status.today && status.open) {
    throw new ApiError(409, "Today's sign-up is still open. Wait for it to close.");
  }
}

export async function previewInvoice(request: Request) {
  const [, lines] = await Promise.all([
    checkPeriodIsOver(request.to),
    getDb().select(columns).from(lunches).innerJoin(user, eq(lunches.userId, user.id)).where(billable(request)),
  ]);
  return summarize(lines);
}

export async function createInvoice(request: Request) {
  await checkPeriodIsOver(request.to);
  return getDb().transaction(async (tx) => {
    // Locked so two requests cannot bill the same lunch
    const locked = await tx.select({ price: lunches.price }).from(lunches).where(billable(request)).for("update");
    if (!locked.length) throw new ApiError(400, "There are no lunches to invoice for that period.");
    const [invoice] = await tx.insert(invoices).values({
      companyId: request.companyId ?? null,
      userId: request.userId ?? null,
      periodStart: request.from,
      periodEnd: request.to,
      total: locked.reduce((total, line) => total + line.price, 0),
    }).returning();
    await tx.update(lunches).set({ invoiceId: invoice.id }).where(billable(request));
    return invoice;
  });
}

const summaryColumns = {
  id: invoices.id,
  companyId: invoices.companyId,
  userId: invoices.userId,
  payer: sql<string>`coalesce(${companies.name}, ${user.name})`,
  periodStart: invoices.periodStart,
  periodEnd: invoices.periodEnd,
  total: invoices.total,
  status: invoices.status,
  paidAt: invoices.paidAt,
  createdAt: invoices.createdAt,
  lunches: count(lunches.id),
};

const summaries = () =>
  getDb().select(summaryColumns).from(invoices)
    .leftJoin(companies, eq(invoices.companyId, companies.id))
    .leftJoin(user, eq(invoices.userId, user.id))
    .leftJoin(lunches, eq(lunches.invoiceId, invoices.id));

export const listInvoices = (status?: "paid" | "unpaid") =>
  summaries()
    .where(status ? eq(invoices.status, status) : undefined)
    .groupBy(invoices.id, companies.name, user.name)
    .orderBy(desc(invoices.id));

export async function getInvoice(id: number) {
  const [[invoice], lines, { currency, businessName, paymentDetails, timeZone }] = await Promise.all([
    summaries().where(eq(invoices.id, id)).groupBy(invoices.id, companies.name, user.name),
    getDb().select(columns).from(lunches)
      .innerJoin(user, eq(lunches.userId, user.id)).where(eq(lunches.invoiceId, id)).orderBy(asc(lunches.date)),
    loadSettings(),
  ]);
  if (!invoice) throw new ApiError(404, "Invoice not found.");
  const number = `LP-${String(id).padStart(4, "0")}`;
  const issuedOn = dateIn(timeZone, invoice.createdAt);
  return { ...invoice, issuedOn, number, currency, businessName, paymentDetails, rows: summarize(lines).rows };
}

export type Invoice = Awaited<ReturnType<typeof getInvoice>>;

export async function listUnbilled() {
  const select = { lunches: count(), amount: sum(lunches.price), from: min(lunches.date), to: max(lunches.date) };
  const companyRows = getDb().select({ companyId: companies.id, name: companies.name, ...select }).from(lunches)
    .innerJoin(companies, eq(lunches.companyId, companies.id))
    .where(and(eq(lunches.billedTo, "company"), isNull(lunches.invoiceId)))
    .groupBy(companies.id).orderBy(asc(companies.name));
  const personRows = getDb().select({ userId: user.id, name: user.name, ...select }).from(lunches)
    .innerJoin(user, eq(lunches.userId, user.id))
    .where(and(eq(lunches.billedTo, "self"), isNull(lunches.invoiceId)))
    .groupBy(user.id).orderBy(asc(user.name));
  const [byCompany, byPerson] = await Promise.all([companyRows, personRows]);
  return [...byCompany, ...byPerson].map((row) => ({ ...row, amount: Number(row.amount) }));
}
