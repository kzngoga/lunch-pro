import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";
import { showPhone } from "@/lib/phone";
import { requireViewer } from "@/lib/viewer";
import { NewCode, ProfileForm } from "./forms";

export const metadata: Metadata = { title: "Account · Lunch Pro" };

export default async function AccountPage() {
  const viewer = await requireViewer();
  return (
    <>
      <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-6">
        <h1 className="text-3xl font-extrabold">Account</h1>
        <ProfileForm name={viewer.name} phone={showPhone(viewer.phone)} />
        <dl className="grid grid-cols-2 gap-3">
          <div><dt className="text-sm text-muted-foreground">Company</dt><dd className="font-semibold">{viewer.companyName ?? "No company"}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Lunches paid by</dt><dd className="font-semibold">{viewer.billedTo === "company" ? "Company" : "You"}</dd></div>
        </dl>
        <p className="text-sm text-muted-foreground">Only the manager can change these.</p>
        <Link href="/new-password" className="flex h-12 items-center justify-center rounded-xl border font-semibold">Change password</Link>
        {viewer.role === "manager" && <NewCode />}
        <LogoutButton />
      </div>
    </>
  );
}
