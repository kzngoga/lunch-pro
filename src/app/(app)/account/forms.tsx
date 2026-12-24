"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, Form } from "@/components/form";
import { RecoveryCode } from "@/components/recovery-code";
import { send } from "@/lib/client-api";

export function ProfileForm({ name, email, phone }: { name: string; email: string; phone: string }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  return (
    <Form
      submit="Save changes"
      onSubmit={async (values) => {
        setSaved(false);
        const { error } = await send("PATCH", "/api/me", { name: values.name, phone: values.phone || null });
        if (!error) {
          setSaved(true);
          router.refresh();
        }
        return error;
      }}
    >
      <Field id="name" label="Name" defaultValue={name} required autoComplete="name" />
      <Field id="email" label="Email" defaultValue={email} disabled />
      <Field id="phone" label="Phone" type="tel" defaultValue={phone} autoComplete="tel" />
      {saved && <p role="status" className="font-medium text-link">Saved.</p>}
    </Form>
  );
}

export function NewCode() {
  const [code, setCode] = useState<string | null>(null);
  if (code) return <RecoveryCode code={code} onDone={() => setCode(null)} />;
  return (
    <section className="flex flex-col gap-3 rounded-2xl border p-4">
      <h2 className="text-lg font-bold">Recovery code</h2>
      <Form
        submit="Get a new code"
        onSubmit={async (values, form) => {
          const { data, error } = await send<{ code: string }>("POST", "/api/me/recovery-code", { password: values.password });
          if (data) {
            form.reset();
            setCode(data.code);
          }
          return error;
        }}
      >
        <Field id="password" label="Your password" type="password" required autoComplete="current-password" hint="The old code stops working." />
      </Form>
    </section>
  );
}
