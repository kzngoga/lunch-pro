import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { currentUser } from "./current-user";

export const getViewer = cache(async () => currentUser(await headers()));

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
