"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Field, Form } from "@/components/form";
import { Modal } from "@/components/modal";
import { SelectField } from "@/components/select-field";
import { send } from "@/lib/client-api";

type Company = { id: number; name: string; invoiceEmail: string; payPeriod: string };

export function CompanyDialog({ company }: { company?: Company }) {
  const router = useRouter();
  const [updating, startUpdate] = useTransition();
  return (
    <Modal
      busy={updating}
      trigger={company ? "Edit" : "Add a company"}
      label={company ? `Edit ${company.name}` : undefined}
      title={company ? `Edit ${company.name}` : "Add a company"}
      className={company ? "min-h-11 rounded-lg px-3 font-semibold text-link" : "min-h-12 rounded-xl bg-primary px-5 font-bold text-primary-foreground"}
    >
      {(close) => (
        <Form
          submit={company ? "Save" : "Add company"}
          onSubmit={async (values) => {
            const { error } = await send(company ? "PATCH" : "POST", company ? `/api/companies/${company.id}` : "/api/companies", values);
            if (!error) {
              close();
              startUpdate(() => router.refresh());
            }
            return error;
          }}
        >
          <Field id="name" label="Company name" defaultValue={company?.name} required />
          <Field id="invoiceEmail" label="Send invoices to" type="email" defaultValue={company?.invoiceEmail} required />
          <SelectField id="payPeriod" label="Pays" defaultValue={company?.payPeriod ?? "monthly"} options={[["weekly", "Weekly"], ["biweekly", "Every 2 weeks"], ["monthly", "Monthly"], ["custom", "Custom dates"]]} />
          <p className="text-sm text-muted-foreground">Sets the dates suggested on each new invoice.</p>
        </Form>
      )}
    </Modal>
  );
}
