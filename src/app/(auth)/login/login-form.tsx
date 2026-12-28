"use client";

import { Field, Form } from "@/components/form";
import { reloadTo, send } from "@/lib/client-api";

export function LoginForm() {
  return (
    <Form
      submit="Log in"
      onSubmit={async (values) => {
        const { error } = await send("POST", "/api/auth/sign-in/email", values);
        if (!error) await reloadTo("/");
        return error;
      }}
    >
      <Field id="phone" label="Phone number" type="tel" required autoComplete="username" placeholder="0788 123 456" />
      <Field id="password" label="Password" type="password" required autoComplete="current-password" />
    </Form>
  );
}
