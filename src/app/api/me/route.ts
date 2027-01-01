import { z } from "zod";
import { body, handle } from "@/lib/api";
import { loginEmail, phoneNumber } from "@/lib/phone";
import { requireUser } from "@/lib/session";
import { updateUser } from "@/lib/users";

export const GET = handle(async (request) => {
  const { id, name, phone, role, status, mustChangePassword, recoveryCodeHash } = await requireUser(request, { allowPasswordChange: true });
  return { id, name, phone, role, status, mustChangePassword, needsRecoveryCode: role === "manager" && !recoveryCodeHash };
});

const changes = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100),
  phone: phoneNumber,
});

export const PATCH = handle(async (request) => {
  const me = await requireUser(request);
  const data = await body(request, changes);
  await updateUser(me.id, { ...data, email: loginEmail(data.phone) });
});
