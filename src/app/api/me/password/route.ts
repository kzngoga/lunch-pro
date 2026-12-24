import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { ApiError, body, handle } from "@/lib/api";
import { getAuth } from "@/lib/auth";
import { checkPassword, setPassword } from "@/lib/passwords";
import { requireUser } from "@/lib/session";

const input = z.object({
  currentPassword: z.string().max(128),
  newPassword: z.string().min(8, "Use at least 8 characters.").max(128),
});

export const POST = handle(async (request) => {
  const me = await requireUser(request, { allowPending: true, allowPasswordChange: true });
  const { currentPassword, newPassword } = await body(request, input);
  if (currentPassword === newPassword) throw new ApiError(400, "Choose a different password.");
  if (!(await checkPassword(getDb(), getAuth(), me.id, currentPassword))) {
    throw new ApiError(400, "Your current password is wrong.");
  }
  await setPassword(getDb(), getAuth(), me.id, newPassword, me.sessionId);
  await getDb().update(user).set({ mustChangePassword: false }).where(eq(user.id, me.id));
});
