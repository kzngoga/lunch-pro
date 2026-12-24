import { getDb } from "@/db";
import { ApiError, handle } from "@/lib/api";
import { issueRecoveryCode } from "@/lib/recovery";
import { requireManager } from "@/lib/session";
import { findUser } from "@/lib/users";

export const POST = handle(async (request, context: RouteContext<"/api/users/[id]/recovery-code">) => {
  const me = await requireManager(request);
  const target = await findUser((await context.params).id);
  if (target.id === me.id) throw new ApiError(400, "Use your account page for your own code.");
  if (target.role !== "manager" || target.status !== "active") {
    throw new ApiError(400, "Only active managers have recovery codes.");
  }
  return { code: await issueRecoveryCode(getDb(), target.id) };
});
