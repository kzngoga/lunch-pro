import { z } from "zod";
import { ApiError, body, handle } from "@/lib/api";
import { requireManager } from "@/lib/session";
import { checkPayer, findUser, updateUser } from "@/lib/users";

const input = z.object({
  companyId: z.number().int().positive().nullable(),
  billedTo: z.enum(["company", "self"]),
});

export const POST = handle(async (request, context: RouteContext<"/api/users/[id]/approve">) => {
  await requireManager(request);
  const target = await findUser((await context.params).id);
  if (target.status !== "pending") throw new ApiError(400, "This account is already approved.");
  const data = await body(request, input);
  await checkPayer(data.companyId, data.billedTo);
  await updateUser(target.id, { ...data, status: "active" });
});
