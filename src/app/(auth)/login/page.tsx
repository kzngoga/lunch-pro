import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth-screen";
import { getViewer } from "@/lib/viewer";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in · Lunch Pro" };

export default async function LoginPage() {
  if (await getViewer()) redirect("/");
  return (
    <AuthScreen title="Log in">
      <LoginForm />
      <Link href="/forgot-password" className="flex min-h-11 items-center text-link underline">Forgot your password?</Link>
      <p>New here? <Link href="/signup" className="font-semibold text-link underline">Create an account</Link></p>
    </AuthScreen>
  );
}
