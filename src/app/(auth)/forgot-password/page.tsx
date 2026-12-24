import type { Metadata } from "next";
import { RecoverForm } from "./recover-form";

export const metadata: Metadata = { title: "Forgot password · Lunch Pro" };

export default function ForgotPasswordPage() {
  return <RecoverForm />;
}
