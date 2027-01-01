import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth-screen";
import { getViewer } from "@/lib/viewer";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create account · Lunch Pro" };

export default async function SignupPage() {
  if (await getViewer()) redirect("/");
  return (
    <AuthScreen title="Create your account">
      <SignupForm />
      <p>Already have an account? <Link href="/login" className="font-semibold text-link underline">Log in</Link></p>
    </AuthScreen>
  );
}
