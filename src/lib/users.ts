import { and, asc, eq, gt, ilike, isNull, or, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { lunches, session, settings, user } from "@/db/schema";
import { ApiError } from "./api";
import { today } from "./dates";

export const publicUser = {
  id: user.id,
  name: user.name,
  phone: user.phone,
  role: user.role,
  status: user.status,
};

export async function findUser(id: string) {
  const [found] = await getDb().select().from(user).where(eq(user.id, id));
  if (!found) throw new ApiError(404, "Person not found.");
  return found;
}

type Changes = Partial<Pick<typeof user.$inferInsert, "name" | "role" | "status" | "phone" | "email">>;

export async function updateUser(id: string, changes: Changes) {
  await getDb().transaction(async (tx) => {
    // Locking active managers stops two requests removing the last two
    const managers = await tx.select({ id: user.id }).from(user)
      .where(and(eq(user.role, "manager"), eq(user.status, "active"))).for("update");
    const [target] = await tx.select().from(user).where(eq(user.id, id)).for("update");
    if (!target) throw new ApiError(404, "Person not found.");

    const role = changes.role ?? target.role;
    const status = changes.status ?? target.status;
    if (role === "manager" && status !== "active") {
      if (target.role !== "manager") throw new ApiError(400, "Only active people can be managers.");
    }
    const removesManager = managers.some((m) => m.id === id) && (role !== "manager" || status !== "active");
    if (removesManager && managers.length === 1) throw new ApiError(409, "The last manager cannot be removed.");

    const demoted = role !== "manager" || status !== "active";
    await tx.update(user).set({ ...changes, ...(demoted ? { recoveryCodeHash: null } : {}) }).where(eq(user.id, id));
    if (status === "inactive") await tx.delete(session).where(eq(session.userId, id));

    const [config] = await tx.select({ timeZone: settings.timeZone }).from(settings);
    const day = today(config?.timeZone ?? "Africa/Kigali");
    const unbilled = and(eq(lunches.userId, id), isNull(lunches.invoiceId));
    if (status === "inactive") await tx.delete(lunches).where(and(unbilled, gt(lunches.date, day)));
  });
}

type PeopleFilters = { status?: "active" | "inactive"; q?: string };

export function listPeople({ status, q }: PeopleFilters = {}) {
  const where: (SQL | undefined)[] = [];
  if (status) where.push(eq(user.status, status));
  if (q) {
    const term = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    where.push(or(ilike(user.name, term), ilike(user.phone, term)));
  }
  return getDb().select(publicUser).from(user)
    .where(and(...where)).orderBy(asc(user.name));
}

export type Person = Awaited<ReturnType<typeof listPeople>>[number];
