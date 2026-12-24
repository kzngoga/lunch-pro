import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { ApiError } from "@/lib/api";
import { dayList, longDate, lunchCount, money, period } from "@/lib/format";
import { getInvoice } from "@/lib/invoices";
import { dayStatus } from "@/lib/lunches";
import { requireManagerViewer } from "@/lib/viewer";
import { InvoiceActions } from "./actions";

export const metadata: Metadata = { title: "Invoice · Lunch Pro" };

export default async function InvoicePage({ params }: PageProps<"/invoices/[id]">) {
  await requireManagerViewer();
  const { id } = await params;
  if (!/^[1-9]\d{0,8}$/.test(id)) notFound();
  const invoice = await getInvoice(Number(id)).catch((error) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  const day = await dayStatus();
  const { number, currency, businessName, paymentDetails, payer, periodStart, periodEnd, issuedOn, rows, total } = invoice;

  return (
    <AppShell active="/invoices" manager secondsLeft={day.open ? day.secondsLeft : null}>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-6">
        <Link href="/invoices" className="self-start font-semibold text-link underline">All invoices</Link>
        <div>
          <h1 className="text-3xl font-extrabold">Invoice for {payer}</h1>
          <p className="text-muted-foreground">{number}, created {longDate(issuedOn)}</p>
        </div>
        <InvoiceActions id={invoice.id} status={invoice.status} pdf={{ number, currency, businessName, paymentDetails, payer, periodStart, periodEnd, issuedOn, rows, total }} />
        <dl className="flex flex-wrap gap-x-10 gap-y-3">
          <div><dt className="text-sm text-muted-foreground">Period</dt><dd className="font-semibold">{period(periodStart, periodEnd)}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Status</dt><dd><StatusBadge status={invoice.status} /></dd></div>
        </dl>
        <ul className="flex flex-col divide-y overflow-hidden rounded-2xl border">
          {rows.map((row) => (
            <li key={`${row.name}:${row.price}:${row.dates[0]}`} className="flex items-center justify-between gap-3 px-4 py-3">
              <span>
                <span className="block font-semibold">{row.name}</span>
                <span className="block text-sm text-muted-foreground">{dayList(row.dates)}</span>
                <span className="block text-sm">{lunchCount(row.lunches)} × {money(currency, row.price)}</span>
              </span>
              <strong className="whitespace-nowrap tabular-nums">{money(currency, row.amount)}</strong>
            </li>
          ))}
          <li className="flex justify-between gap-3 bg-muted px-4 py-3 font-bold">
            <span>Total, {lunchCount(invoice.lunches)}</span><span>{money(currency, total)}</span>
          </li>
        </ul>
        {!businessName && <p className="text-sm text-muted-foreground">Add the coffee shop name and payment details in <Link href="/settings" className="text-link underline">Settings</Link> so they print on the PDF.</p>}
      </div>
    </AppShell>
  );
}
