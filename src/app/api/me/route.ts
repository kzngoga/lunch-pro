import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { companies, user } from "@/db/schema";
import { body, handle } from "@/lib/api";
import { loginEmail, phoneNumber } from "@/lib/phone";
import { requireUser } from "@/lib/session";
import { checkPayer, publicUser, updateUser } from "@/lib/users";

export const GET = handle(async (request) => {
  const me = await requireUser(request, { allowPending: true, allowPasswordChange: true });
  const [profile] = await getDb().select(publicUser).from(user)
    .leftJoin(companies, eq(user.companyId, companies.id)).where(eq(user.id, me.id));
  return {
    ...profile,
    mustChangePassword: me.mustChangePassword,
    needsRecoveryCode: me.role === "manager" && !me.recoveryCodeHash,
  };
});

const changes = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100),
  phone: phoneNumber,
  companyId: z.number().int().positive().nullable().optional(),
});

export const PATCH = handle(async (request) => {
  const me = await requireUser(request, { allowPending: true });
  const { companyId, ...data } = await body(request, changes);
  const moved = companyId !== undefined && companyId !== me.companyId;
  // The payer follows a new company, just as it does at sign-up
  const payer = moved ? { companyId, billedTo: companyId === null ? "self" as const : "company" as const } : {};
  if (payer.billedTo) await checkPayer(payer.companyId, payer.billedTo);
  await updateUser(me.id, { ...data, ...payer, email: loginEmail(data.phone) });
});
