import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth-screen";
import { getViewer } from "@/lib/viewer";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "New password · Lunch Pro" };

export default async function NewPasswordPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  return (
    <AuthScreen title="Choose a new password">
      {viewer.mustChangePassword && <p>Your password was reset. Choose your own to continue.</p>}
      <PasswordForm />
      {!viewer.mustChangePassword && <Link href="/account" className="flex min-h-11 items-center justify-center text-link underline">Cancel</Link>}
    </AuthScreen>
  );
}
