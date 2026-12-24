import { z } from "zod";
import { getDb } from "@/db";
import { ApiError, body, handle } from "@/lib/api";
import { getAuth } from "@/lib/auth";
import { checkPassword } from "@/lib/passwords";
import { issueRecoveryCode } from "@/lib/recovery";
import { requireManager } from "@/lib/session";

const input = z.object({ password: z.string().max(128).optional() });

export const POST = handle(async (request) => {
  const me = await requireManager(request);
  const { password } = await body(request, input);
  // Replacing a saved code needs the password
  if (me.recoveryCodeHash && !(await checkPassword(getDb(), getAuth(), me.id, password ?? ""))) {
    throw new ApiError(400, "Enter your password to get a new code.");
  }
  return { code: await issueRecoveryCode(getDb(), me.id) };
});
