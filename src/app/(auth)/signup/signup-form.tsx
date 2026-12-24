"use client";

import { Field, Form } from "@/components/form";
import { control } from "@/lib/styles";
import { Label } from "@/components/ui/label";
import { reloadTo, send } from "@/lib/client-api";

export function SignupForm({ companies }: { companies: { id: number; name: string }[] }) {
  return (
    <Form
      submit="Create account"
      onSubmit={async ({ company, phone, ...values }) => {
        const { error } = await send("POST", "/api/auth/sign-up/email", {
          ...values,
          phone: phone || undefined,
          companyId: company === "none" ? undefined : Number(company),
        });
        if (!error) await reloadTo("/pending");
        return error;
      }}
    >
      <Field id="name" label="Name" required autoComplete="name" />
      <Field id="email" label="Email" type="email" required autoComplete="email" />
      <Field id="phone" label="Phone (optional)" type="tel" autoComplete="tel" />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="company" className="text-[15px] font-semibold">Company</Label>
        <select id="company" name="company" required defaultValue="" className={control}>
          <option value="" disabled>Choose your company</option>
          {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          <option value="none">No company</option>
        </select>
      </div>
      <Field id="password" label="Password" type="password" required minLength={8} autoComplete="new-password" hint="Use at least 8 characters." />
    </Form>
  );
}
