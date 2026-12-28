import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";
import { companyNames } from "@/lib/company-list";
import { showPhone } from "@/lib/phone";
import { requireViewer } from "@/lib/viewer";
import { NewCode, ProfileForm } from "./forms";

export const metadata: Metadata = { title: "Account · Lunch Pro" };

export default async function AccountPage() {
  const [viewer, companies] = await Promise.all([requireViewer(), companyNames()]);
  return (
    <>
      <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-6">
        <h1 className="text-3xl font-extrabold">Account</h1>
        <ProfileForm name={viewer.name} phone={showPhone(viewer.phone)} companyId={viewer.companyId} companies={companies} />
        <p>Your lunches are paid by <strong>{viewer.billedTo === "company" ? viewer.companyName : "you"}</strong>.</p>
        <Link href="/new-password" className="flex h-12 items-center justify-center rounded-xl border font-semibold">Change password</Link>
        {viewer.role === "manager" && <NewCode />}
        <LogoutButton />
      </div>
    </>
  );
}
