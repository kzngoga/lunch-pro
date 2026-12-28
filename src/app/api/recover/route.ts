import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { ApiError, body, handle } from "@/lib/api";
import { getAuth } from "@/lib/auth";
import { hashCode } from "@/lib/codes";
import { setPassword } from "@/lib/passwords";
import { phoneNumber } from "@/lib/phone";
import { issueRecoveryCode } from "@/lib/recovery";

const input = z.object({
  phone: phoneNumber,
  code: z.string().max(40),
  newPassword: z.string().min(8, "Use at least 8 characters.").max(128),
});

export const POST = handle(async (request) => {
  const { phone, code, newPassword } = await body(request, input);
  const [manager] = await getDb().select().from(user)
    .where(and(eq(user.phone, phone), eq(user.role, "manager"), eq(user.status, "active")));
  if (!manager || manager.recoveryCodeHash !== (await hashCode(code))) {
    throw new ApiError(400, "The phone number or recovery code is wrong.");
  }
  await setPassword(getDb(), getAuth(), manager.id, newPassword);
  await getDb().update(user).set({ mustChangePassword: false }).where(eq(user.id, manager.id));
  return { code: await issueRecoveryCode(getDb(), manager.id) };
});
