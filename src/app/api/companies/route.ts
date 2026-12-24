import { asc, count, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { companies, user } from "@/db/schema";
import { body, handle } from "@/lib/api";
import { companyInput } from "@/lib/companies";
import { requireManager } from "@/lib/session";

export const GET = handle(async (request) => {
  const manager = await requireManager(request).catch(() => null);
  // The sign-up form only needs names, before anyone is logged in
  if (!manager) {
    return getDb().select({ id: companies.id, name: companies.name }).from(companies).orderBy(asc(companies.name));
  }
  return getDb()
    .select({
      id: companies.id,
      name: companies.name,
      invoiceEmail: companies.invoiceEmail,
      payPeriod: companies.payPeriod,
      people: count(user.id),
    })
    .from(companies).leftJoin(user, eq(user.companyId, companies.id))
    .groupBy(companies.id).orderBy(asc(companies.name));
});

export const POST = handle(async (request) => {
  await requireManager(request);
  const data = await body(request, companyInput);
  const [company] = await getDb().insert(companies).values(data).returning();
  return Response.json(company, { status: 201 });
});
