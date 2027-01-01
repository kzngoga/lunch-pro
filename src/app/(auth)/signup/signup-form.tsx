"use client";

import { Field, Form } from "@/components/form";
import { reloadTo, send } from "@/lib/client-api";

export function SignupForm() {
  return (
    <Form
      submit="Create account"
      onSubmit={async (values) => {
        const { error } = await send("POST", "/api/auth/sign-up/email", values);
        if (!error) await reloadTo("/");
        return error;
      }}
    >
      <Field id="name" label="Name" required autoComplete="name" />
      <Field id="phone" label="Phone number" type="tel" required autoComplete="tel" placeholder="0788 123 456" hint="You use it to log in." />
      <Field id="password" label="Password" type="password" required minLength={8} autoComplete="new-password" hint="Use at least 8 characters." />
    </Form>
  );
}
