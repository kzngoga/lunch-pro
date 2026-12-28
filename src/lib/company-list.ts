import { asc, count, eq, sum } from "drizzle-orm";
import { getDb } from "@/db";
import { companies, invoices, user } from "@/db/schema";

export async function listCompanies() {
  const db = getDb();
  const companyRows = db
    .select({
      id: companies.id,
      name: companies.name,
      payPeriod: companies.payPeriod,
      people: count(user.id),
    })
    .from(companies).leftJoin(user, eq(user.companyId, companies.id))
    .groupBy(companies.id).orderBy(asc(companies.name));
  const unpaidRows = db.select({ companyId: invoices.companyId, total: sum(invoices.total) })
    .from(invoices).where(eq(invoices.status, "unpaid")).groupBy(invoices.companyId);
  const [rows, unpaid] = await Promise.all([companyRows, unpaidRows]);
  const owed = new Map(unpaid.map((row) => [row.companyId, Number(row.total)]));
  return rows.map((row) => ({ ...row, unpaid: owed.get(row.id) ?? 0 }));
}

export const companyNames = () =>
  getDb().select({ id: companies.id, name: companies.name }).from(companies).orderBy(asc(companies.name));
