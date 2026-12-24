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
      <Field id="email" label="Email" type="email" required autoComplete="email" />
      <Field id="password" label="Password" type="password" required autoComplete="current-password" />
    </Form>
  );
}
