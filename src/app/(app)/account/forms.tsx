"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, Form } from "@/components/form";
import { RecoveryCode } from "@/components/recovery-code";
import { SelectField } from "@/components/select-field";
import { send } from "@/lib/client-api";

type ProfileProps = { name: string; phone: string; companyId: number | null; companies: { id: number; name: string }[] };

export function ProfileForm({ name, phone, companyId, companies }: ProfileProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  return (
    <Form
      submit="Save changes"
      onSubmit={async (values) => {
        setSaved(false);
        const { error } = await send("PATCH", "/api/me", { name: values.name, phone: values.phone, companyId: values.companyId ? Number(values.companyId) : null });
        if (!error) {
          setSaved(true);
          router.refresh();
        }
        return error;
      }}
    >
      <Field id="name" label="Name" defaultValue={name} required autoComplete="name" />
      <Field id="phone" label="Phone number" type="tel" defaultValue={phone} required autoComplete="tel" placeholder="0788 123 456" hint="You use it to log in." />
      <SelectField id="companyId" label="Company" defaultValue={companyId ?? ""} options={[["", "No company"], ...companies.map((c) => [c.id, c.name] as [number, string])]} />
      <p className="text-sm text-muted-foreground">A new company pays for your lunches from today. Past lunches stay as they were.</p>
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
