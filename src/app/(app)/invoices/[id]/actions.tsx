"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BigButton, ErrorText } from "@/components/form";
import { send } from "@/lib/client-api";
import { downloadInvoice } from "@/lib/download-invoice";
import type { InvoicePdfData } from "@/lib/invoice-pdf";

type Props = { id: number; status: "paid" | "unpaid"; pdf: InvoicePdfData };

export function InvoiceActions({ id, status, pdf }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [marking, startMarking] = useTransition();
  const [leaving, startLeaving] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const waiting = busy || marking || leaving;

  async function run(action: () => Promise<string | null>) {
    setBusy(true);
    setError(await action().catch(() => "Something went wrong. Try again."));
    setBusy(false);
  }

  const mark = () => run(async () => {
    const { error } = await send("PATCH", `/api/invoices/${id}`, { status: status === "paid" ? "unpaid" : "paid" });
    startMarking(() => router.refresh());
    return error;
  });

  const cancel = () => {
    if (!window.confirm("Cancel this invoice? Its lunches can then be invoiced again.")) return;
    return run(async () => {
      const { error } = await send("DELETE", `/api/invoices/${id}`);
      if (!error) {
        startLeaving(() => {
          router.push("/invoices");
          router.refresh();
        });
      }
      return error;
    });
  };

  return (
    <div className="flex flex-col gap-2">
      {error && <ErrorText>{error}</ErrorText>}
      <div className="flex flex-col gap-2 sm:flex-row sm:*:w-auto sm:*:flex-auto">
        <BigButton disabled={waiting} onClick={() => run(async () => { await downloadInvoice(pdf); return null; })}>Download PDF</BigButton>
        <BigButton variant="outline" busy={marking} disabled={waiting} onClick={mark}>{status === "paid" ? "Mark as unpaid" : "Mark as paid"}</BigButton>
        {status === "unpaid" && <BigButton variant="outline" busy={leaving} disabled={waiting} onClick={cancel}>Cancel invoice</BigButton>}
      </div>
    </div>
  );
}
