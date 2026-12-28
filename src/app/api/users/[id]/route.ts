import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { ApiError, body, handle } from "@/lib/api";
import { loginEmail, phoneNumber } from "@/lib/phone";
import { requireManager } from "@/lib/session";
import { checkPayer, findUser, updateUser } from "@/lib/users";

const changes = z.object({
  companyId: z.number().int().positive().nullable().optional(),
  billedTo: z.enum(["company", "self"]).optional(),
  role: z.enum(["employee", "manager"]).optional(),
  status: z.enum(["active", "inactive"]).optional(),
  phone: phoneNumber.optional(),
});

export const PATCH = handle(async (request, context: RouteContext<"/api/users/[id]">) => {
  await requireManager(request);
  const target = await findUser((await context.params).id);
  if (target.status === "pending") throw new ApiError(400, "Approve or reject this account first.");
  const data = await body(request, changes);
  const companyId = data.companyId === undefined ? target.companyId : data.companyId;
  await checkPayer(companyId, data.billedTo ?? target.billedTo);
  await updateUser(target.id, data.phone ? { ...data, email: loginEmail(data.phone) } : data);
});

export const DELETE = handle(async (request, context: RouteContext<"/api/users/[id]">) => {
  await requireManager(request);
  const { id } = await context.params;
  const removed = await getDb().delete(user)
    .where(and(eq(user.id, id), eq(user.status, "pending"))).returning({ id: user.id });
  if (!removed.length) throw new ApiError(404, "Only a pending account can be rejected.");
});
