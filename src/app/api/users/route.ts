import { and, asc, eq, ilike, or, type SQL } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { companies, user } from "@/db/schema";
import { handle } from "@/lib/api";
import { requireManager } from "@/lib/session";
import { publicUser } from "@/lib/users";

const filters = z.object({
  status: z.enum(["pending", "active", "inactive"]).optional(),
  companyId: z.coerce.number().int().positive().optional(),
  q: z.string().trim().max(100).optional(),
});

export const GET = handle(async (request) => {
  await requireManager(request);
  const { status, companyId, q } = filters.parse(Object.fromEntries(new URL(request.url).searchParams));
  const where: (SQL | undefined)[] = [];
  if (status) where.push(eq(user.status, status));
  if (companyId) where.push(eq(user.companyId, companyId));
  if (q) {
    const term = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    where.push(or(ilike(user.name, term), ilike(user.email, term)));
  }
  return getDb().select(publicUser).from(user)
    .leftJoin(companies, eq(user.companyId, companies.id))
    .where(and(...where)).orderBy(asc(user.name));
});
