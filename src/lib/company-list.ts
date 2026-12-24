import { asc, count, eq, sum } from "drizzle-orm";
import { getDb } from "@/db";
import { companies, invoices, user } from "@/db/schema";

export async function listCompanies() {
  const db = getDb();
  const rows = await db
    .select({
      id: companies.id,
      name: companies.name,
      invoiceEmail: companies.invoiceEmail,
      payPeriod: companies.payPeriod,
      people: count(user.id),
    })
    .from(companies).leftJoin(user, eq(user.companyId, companies.id))
    .groupBy(companies.id).orderBy(asc(companies.name));
  const unpaid = await db.select({ companyId: invoices.companyId, total: sum(invoices.total) })
    .from(invoices).where(eq(invoices.status, "unpaid")).groupBy(invoices.companyId);
  const owed = new Map(unpaid.map((row) => [row.companyId, Number(row.total)]));
  return rows.map((row) => ({ ...row, unpaid: owed.get(row.id) ?? 0 }));
}
