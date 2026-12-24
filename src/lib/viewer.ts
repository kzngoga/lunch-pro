import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/db";
import { companies, user } from "@/db/schema";
import { getAuth } from "./auth";

export const getViewer = cache(async () => {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const [found] = await getDb().select().from(user)
    .leftJoin(companies, eq(user.companyId, companies.id)).where(eq(user.id, session.user.id));
  if (!found || found.user.status === "inactive") return null;
  return { ...found.user, companyName: found.companies?.name ?? null };
});

export type Viewer = NonNullable<Awaited<ReturnType<typeof getViewer>>>;

export async function requireManagerViewer() {
  const viewer = await requireViewer();
  if (viewer.role !== "manager") redirect("/");
  return viewer;
}

export async function requireViewer() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.mustChangePassword) redirect("/new-password");
  if (viewer.status === "pending") redirect("/pending");
  if (viewer.role === "manager" && !viewer.recoveryCodeHash) redirect("/recovery-code");
  return viewer;
}
