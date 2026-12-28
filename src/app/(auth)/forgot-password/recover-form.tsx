"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthScreen } from "@/components/auth-screen";
import { Field, Form } from "@/components/form";
import { RecoveryCode } from "@/components/recovery-code";
import { reloadTo, send } from "@/lib/client-api";

export function RecoverForm() {
  const [code, setCode] = useState<string | null>(null);

  if (code) {
    return (
      <AuthScreen title="Password saved">
        <RecoveryCode code={code} onDone={() => reloadTo("/login")} />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Reset your password">
      <p><strong>Employees:</strong> ask your manager to reset it.</p>
      <p><strong>Managers:</strong> use your recovery code below.</p>
      <Form
        submit="Save password"
        onSubmit={async (values) => {
          const { data, error } = await send<{ code: string }>("POST", "/api/recover", values);
          if (data) setCode(data.code);
          return error;
        }}
      >
        <Field id="phone" label="Phone number" type="tel" required autoComplete="username" placeholder="0788 123 456" />
        <Field id="code" label="Recovery code" required autoComplete="off" />
        <Field id="newPassword" label="New password" type="password" required minLength={8} autoComplete="new-password" />
      </Form>
      <Link href="/login" className="flex min-h-11 items-center justify-center text-link underline">Back to log in</Link>
    </AuthScreen>
  );
}
