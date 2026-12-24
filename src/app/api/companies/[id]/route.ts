import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { companies } from "@/db/schema";
import { ApiError, body, handle, numericId } from "@/lib/api";
import { companyInput } from "@/lib/companies";
import { requireManager } from "@/lib/session";

export const PATCH = handle(async (request, context: RouteContext<"/api/companies/[id]">) => {
  await requireManager(request);
  const id = numericId((await context.params).id);
  const data = await body(request, companyInput);
  const [company] = await getDb().update(companies).set(data).where(eq(companies.id, id)).returning();
  if (!company) throw new ApiError(404, "Company not found.");
  return company;
});
