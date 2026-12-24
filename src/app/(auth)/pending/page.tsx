import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth-screen";
import { LogoutButton } from "@/components/logout-button";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Waiting for approval · Lunch Pro" };

export default async function PendingPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.status !== "pending") redirect("/");
  return (
    <AuthScreen title={`Almost there, ${viewer.name.split(" ")[0]}`}>
      <p>Your account is waiting for the manager to approve it. You can sign up for lunch as soon as that’s done.</p>
      <div className="rounded-2xl bg-accent px-5 py-4">
        <p className="text-sm">Your company</p>
        <p className="text-2xl font-extrabold">{viewer.companyName ?? "No company"}</p>
        <p className="text-sm">Tell the manager if this is wrong.</p>
      </div>
      <a href="/pending" className="flex h-12 items-center justify-center rounded-xl bg-primary font-bold">Check again</a>
      <LogoutButton />
    </AuthScreen>
  );
}
