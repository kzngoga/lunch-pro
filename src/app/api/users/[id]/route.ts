import { z } from "zod";
import { body, handle } from "@/lib/api";
import { loginEmail, phoneNumber } from "@/lib/phone";
import { requireManager } from "@/lib/session";
import { findUser, updateUser } from "@/lib/users";

const changes = z.object({
  role: z.enum(["employee", "manager"]).optional(),
  status: z.enum(["active", "inactive"]).optional(),
  phone: phoneNumber.optional(),
});

export const PATCH = handle(async (request, context: RouteContext<"/api/users/[id]">) => {
  await requireManager(request);
  const target = await findUser((await context.params).id);
  const data = await body(request, changes);
  await updateUser(target.id, data.phone ? { ...data, email: loginEmail(data.phone) } : data);
});
