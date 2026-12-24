import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { ApiError, handle } from "@/lib/api";
import { getAuth } from "@/lib/auth";
import { temporaryPassword } from "@/lib/codes";
import { setPassword } from "@/lib/passwords";
import { requireManager } from "@/lib/session";
import { findUser } from "@/lib/users";

export const POST = handle(async (request, context: RouteContext<"/api/users/[id]/reset-password">) => {
  await requireManager(request);
  const target = await findUser((await context.params).id);
  if (target.role === "manager") throw new ApiError(400, "Managers reset their password with a recovery code.");
  const password = temporaryPassword();
  await setPassword(getDb(), getAuth(), target.id, password);
  await getDb().update(user).set({ mustChangePassword: true }).where(eq(user.id, target.id));
  return { password };
});
