"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BigButton, ErrorText, Field, Form } from "@/components/form";
import { Modal } from "@/components/modal";
import { SelectField } from "@/components/select-field";
import { send } from "@/lib/client-api";
import { showPhone } from "@/lib/phone";
import type { Person } from "@/lib/users";

export function CopyLink() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="min-h-12 cursor-pointer rounded-xl border px-5 font-semibold"
      onClick={() => {
        const link = `${window.location.origin}/signup`;
        navigator.clipboard.writeText(link).then(() => setCopied(true), () => window.prompt("Copy this link", link));
      }}
    >
      {copied ? "Link copied" : "Copy sign-up link"}
    </button>
  );
}

function ResetPassword({ person }: { person: Person }) {
  const [password, setPassword] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (password) {
    return (
      <div className="rounded-2xl bg-foreground p-4 text-center text-background">
        <p className="text-sm">Temporary password for {person.name}</p>
        <p className="text-2xl font-extrabold break-all text-highlight">{password}</p>
        <p className="text-sm">Give it to them now. It won’t be shown again.</p>
      </div>
    );
  }
  return (
    <>
      {error && <ErrorText>{error}</ErrorText>}
      <BigButton
        variant="outline"
        onClick={async () => {
          if (!window.confirm(`Reset the password of ${person.name}?`)) return;
          const { data, error } = await send<{ password: string }>("POST", `/api/users/${person.id}/reset-password`);
          setError(error);
          if (data) setPassword(data.password);
        }}
      >
        Reset password
      </BigButton>
    </>
  );
}

export function EditPerson({ person }: { person: Person }) {
  const router = useRouter();
  const [updating, startUpdate] = useTransition();
  return (
    <Modal trigger="Edit" busy={updating} label={`Edit ${person.name}`} title={`Edit ${person.name}`} className="min-h-11 rounded-lg px-3 font-semibold text-link">
      {(close) => (
        <>
          <Form
            submit="Save"
            onSubmit={async (values) => {
              const { error } = await send("PATCH", `/api/users/${person.id}`, {
                role: values.role,
                status: values.status,
                phone: values.phone,
              });
              if (!error) {
                close();
                startUpdate(() => router.refresh());
              }
              return error;
            }}
          >
            <Field id="phone" label="Phone number" type="tel" defaultValue={showPhone(person.phone)} required hint="They use it to log in." />
            <SelectField id="role" label="Role" defaultValue={person.role} options={[["employee", "Employee"], ["manager", "Manager"]]} />
            <SelectField id="status" label="Status" defaultValue={person.status} options={[["active", "Active"], ["inactive", "Inactive"]]} />
            <p className="text-sm text-muted-foreground">Managers can see and change everything. Inactive people can’t log in; their past lunches are kept.</p>
          </Form>
          {person.role === "employee" && <ResetPassword person={person} />}
        </>
      )}
    </Modal>
  );
}
