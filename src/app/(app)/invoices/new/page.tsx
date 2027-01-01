import type { Metadata } from "next";
import { addDays } from "@/lib/dates";
import { suggestPeriod } from "@/lib/invoice-suggestion";
import { listUnbilled } from "@/lib/invoices";
import { dayStatus, loadSettings } from "@/lib/lunches";
import { requireManagerViewer } from "@/lib/viewer";
import { NewInvoice } from "./new-invoice";

export const metadata: Metadata = { title: "New invoice · Lunch Pro" };

export default async function NewInvoicePage({ searchParams }: PageProps<"/invoices/new">) {
  const [, unbilled, { currency }, status, { person }] = await Promise.all([requireManagerViewer(), listUnbilled(), loadSettings(), dayStatus(), searchParams]);
  const lastClosed = status.open ? addDays(status.today, -1) : status.today;
  const lines = unbilled.filter((line) => line.date <= lastClosed);
  const chosen = lines.filter((line) => line.userId === person);
  const oldest = (chosen.length ? chosen : lines).map((line) => line.date).sort()[0];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-6">
      <div>
        <h1 className="text-3xl font-extrabold">New invoice</h1>
        <p className="text-muted-foreground">Choose the dates and the people to put on it.</p>
      </div>
      <NewInvoice lines={lines} currency={currency} lastClosed={lastClosed} suggested={suggestPeriod(oldest, lastClosed)} person={chosen[0]?.userId} />
    </div>
  );
}
