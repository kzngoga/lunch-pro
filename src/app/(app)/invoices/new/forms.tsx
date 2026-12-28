"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { BigButton, ErrorText } from "@/components/form";
import { SelectField } from "@/components/select-field";
import { send } from "@/lib/client-api";

export function PayerSelect({ value, options }: { value: string; options: [string, string][] }) {
  const router = useRouter();
  const [loading, startLoading] = useTransition();
  const [chosen, choose] = useOptimistic(value);
  // Choosing a payer reloads with suggested dates
  return <SelectField id="payer" label="Invoice for" value={chosen} busy={loading} onChange={(e) => {
    const next = e.target.value;
    startLoading(() => {
      choose(next);
      router.push(`/invoices/new?payer=${next}`);
    });
  }} options={[["", "Choose…"], ...options]} />;
}

type Request = { companyId?: number; userId?: string; from: string; to: string };

export function CreateInvoice({ request }: { request: Request }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      {error && <ErrorText>{error}</ErrorText>}
      <BigButton
        busy={busy}
        onClick={async () => {
          setBusy(true);
          const { data, error } = await send<{ id: number }>("POST", "/api/invoices", request);
          if (data) {
            router.push(`/invoices/${data.id}`);
            // Menu pages loaded earlier are now out of date
            return router.refresh();
          }
          setError(error);
          setBusy(false);
        }}
      >
        Create invoice
      </BigButton>
    </>
  );
}
