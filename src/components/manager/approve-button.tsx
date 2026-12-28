"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { BigButton, Form } from "@/components/form";
import { Modal } from "@/components/modal";
import { SelectField } from "@/components/select-field";
import { send } from "@/lib/client-api";
import type { Person } from "@/lib/users";

type Props = { person: Person; companies: { id: number; name: string }[] };

export function ApproveButton({ person, companies }: Props) {
  const router = useRouter();
  const [updating, startUpdate] = useTransition();
  return (
    <Modal trigger="Review" busy={updating} label={`Review ${person.name}`} title={`Approve ${person.name}?`} className="min-h-11 rounded-xl bg-primary px-4 text-[15px] font-bold text-primary-foreground">
      {(close) => (
        <>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-muted-foreground">Email</dt><dd className="break-all">{person.email}</dd>
            <dt className="text-muted-foreground">Phone</dt><dd>{person.phone ?? "Not given"}</dd>
          </dl>
          <Form
            submit="Approve"
            onSubmit={async (values) => {
              const { error } = await send("POST", `/api/users/${person.id}/approve`, {
                companyId: values.companyId ? Number(values.companyId) : null,
                billedTo: values.billedTo,
              });
              if (!error) {
                close();
                startUpdate(() => router.refresh());
              }
              return error;
            }}
          >
            <SelectField id="companyId" label="Company" defaultValue={person.companyId ?? ""} options={[["", "No company"], ...companies.map((c) => [c.id, c.name] as [number, string])]} />
            <SelectField id="billedTo" label="Lunches paid by" defaultValue={person.billedTo} options={[["company", "Their company"], ["self", "Themselves"]]} />
          </Form>
          <BigButton
            variant="outline"
            onClick={async () => {
              if (!window.confirm(`Reject ${person.name}? Their account is deleted.`)) return;
              const { error } = await send("DELETE", `/api/users/${person.id}`);
              if (error) return window.alert(error);
              close();
              startUpdate(() => router.refresh());
            }}
          >
            Reject
          </BigButton>
        </>
      )}
    </Modal>
  );
}
