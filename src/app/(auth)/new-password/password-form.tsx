"use client";

import { Field, Form } from "@/components/form";
import { reloadTo, send } from "@/lib/client-api";

export function PasswordForm() {
  return (
    <Form
      submit="Save password"
      onSubmit={async ({ currentPassword, newPassword, repeat }) => {
        if (newPassword !== repeat) return "The new passwords don’t match.";
        const { error } = await send("POST", "/api/me/password", { currentPassword, newPassword });
        if (!error) await reloadTo("/");
        return error;
      }}
    >
      <Field id="currentPassword" label="Current or temporary password" type="password" required autoComplete="current-password" />
      <Field id="newPassword" label="New password" type="password" required minLength={8} autoComplete="new-password" hint="Use at least 8 characters." />
      <Field id="repeat" label="Repeat the new password" type="password" required autoComplete="new-password" />
    </Form>
  );
}
