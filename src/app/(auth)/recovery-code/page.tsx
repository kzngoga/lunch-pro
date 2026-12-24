import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/viewer";
import { FirstCode } from "./first-code";

export const metadata: Metadata = { title: "Recovery code · Lunch Pro" };

export default async function RecoveryCodePage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.role !== "manager" || viewer.recoveryCodeHash) redirect("/");
  return <FirstCode />;
}
