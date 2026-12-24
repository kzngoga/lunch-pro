import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth-screen";
import { getDb } from "@/db";
import { companies } from "@/db/schema";
import { getViewer } from "@/lib/viewer";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create account · Lunch Pro" };
export const dynamic = "force-dynamic";

export default async function SignupPage() {
  if (await getViewer()) redirect("/");
  const list = await getDb().select({ id: companies.id, name: companies.name }).from(companies).orderBy(asc(companies.name));
  return (
    <AuthScreen title="Create your account">
      <SignupForm companies={list} />
      <p className="text-[15px] text-muted-foreground">The manager approves your account before you can sign up for lunch.</p>
      <p>Already have an account? <Link href="/login" className="font-semibold text-link underline">Log in</Link></p>
    </AuthScreen>
  );
}
