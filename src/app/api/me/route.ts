import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { companies, user } from "@/db/schema";
import { body, handle } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { publicUser } from "@/lib/users";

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
  phone: z.string().trim().max(30).nullable(),
});

export const PATCH = handle(async (request) => {
  const me = await requireUser(request, { allowPending: true });
  const data = await body(request, changes);
  await getDb().update(user).set(data).where(eq(user.id, me.id));
});
