import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { lunchCount, money, period } from "@/lib/format";
import { listInvoices, listUnbilled } from "@/lib/invoices";
import { dayStatus, loadSettings } from "@/lib/lunches";
import { requireManagerViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Invoices · Lunch Pro" };

export default async function InvoicesPage() {
  await requireManagerViewer();
  const invoices = await listInvoices();
  const unbilled = await listUnbilled();
  const { currency } = await loadSettings();
  const day = await dayStatus();
  const unpaid = invoices.filter((i) => i.status === "unpaid");

  return (
    <AppShell active="/invoices" manager secondsLeft={day.open ? day.secondsLeft : null}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold">Invoices</h1>
            <p className="text-muted-foreground">For companies, and for people who pay for themselves</p>
          </div>
          <Link href="/invoices/new" className="flex min-h-12 items-center rounded-xl bg-primary px-5 font-bold text-primary-foreground">New invoice</Link>
        </div>
        <div className="rounded-2xl bg-foreground p-5 text-background">
          <p className="text-4xl font-extrabold text-highlight tabular-nums">{money(currency, unpaid.reduce((total, i) => total + i.total, 0))}</p>
          <p>still to be paid, on {unpaid.length} {unpaid.length === 1 ? "invoice" : "invoices"}</p>
        </div>
        <ul className="flex flex-col divide-y rounded-2xl border">
          {invoices.map((invoice) => (
            <li key={invoice.id}>
              <Link href={`/invoices/${invoice.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-3 px-4 py-3 md:grid-cols-[1.5fr_2fr_1fr_1.2fr_auto]">
                <span className="font-semibold">{invoice.payer}</span>
                <span className="col-start-1 text-sm text-muted-foreground md:col-start-auto md:text-base">{period(invoice.periodStart, invoice.periodEnd)}</span>
                <span className="hidden md:block">{lunchCount(invoice.lunches)}</span>
                <span className="col-start-2 row-start-1 justify-self-end font-bold tabular-nums md:col-start-auto md:row-start-auto md:justify-self-start">{money(currency, invoice.total)}</span>
                <span className="col-start-2 justify-self-end md:col-start-auto"><StatusBadge status={invoice.status} /></span>
              </Link>
            </li>
          ))}
          {!invoices.length && <li className="px-4 py-6 text-center text-muted-foreground">No invoices yet.</li>}
        </ul>
        {unbilled.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="text-lg font-bold">Not invoiced yet</h2>
            <ul className="flex flex-col divide-y rounded-2xl border">
              {unbilled.map((row) => {
                const payer = "companyId" in row ? `c-${row.companyId}` : `u-${row.userId}`;
                return (
                  <li key={payer} className="flex items-center justify-between gap-3 px-4 py-3">
                    <span>
                      <span className="block font-semibold">{row.name}</span>
                      <span className="text-sm text-muted-foreground">{lunchCount(row.lunches)}, {money(currency, row.amount)}</span>
                    </span>
                    <Link href={`/invoices/new?payer=${payer}`} aria-label={`Invoice ${row.name}`} className="flex min-h-11 items-center rounded-lg px-3 font-semibold text-link">Invoice</Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </AppShell>
  );
}
