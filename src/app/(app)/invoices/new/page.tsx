import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ApiError } from "@/lib/api";
import { listCompanies } from "@/lib/company-list";
import { addDays } from "@/lib/dates";
import { dayList, lunchCount, money } from "@/lib/format";
import { suggestPeriod } from "@/lib/invoice-suggestion";
import { invoiceRequest, listUnbilled, previewInvoice } from "@/lib/invoices";
import { dayStatus, listLunches, loadSettings } from "@/lib/lunches";
import { control } from "@/lib/styles";
import { listPeople } from "@/lib/users";
import { requireManagerViewer } from "@/lib/viewer";
import { CreateInvoice, PayerSelect } from "./forms";

export const metadata: Metadata = { title: "New invoice · Lunch Pro" };

export default async function NewInvoicePage({ searchParams }: PageProps<"/invoices/new">) {
  await requireManagerViewer();
  const query = await searchParams;
  const text = (key: string) => (typeof query[key] === "string" ? query[key] : "");
  const companies = await listCompanies();
  const unbilled = await listUnbilled();
  const people = await listPeople();
  const { currency } = await loadSettings();
  const status = await dayStatus();

  const waiting = new Map(unbilled.map((row) => ["companyId" in row ? `c-${row.companyId}` : `u-${row.userId}`, row]));
  const selfPayers = people.filter((p) => (p.billedTo === "self" && p.status !== "pending") || waiting.has(`u-${p.id}`));
  const label = (key: string, name: string) => {
    const row = waiting.get(key);
    return [key, row ? `${name} (${lunchCount(row.lunches)} waiting)` : name] as [string, string];
  };
  const options = [...companies.map((c) => label(`c-${c.id}`, c.name)), ...selfPayers.map((p) => label(`u-${p.id}`, p.name))];

  const payer = options.some(([key]) => key === text("payer")) ? text("payer") : "";
  const companyId = payer.startsWith("c-") ? Number(payer.slice(2)) : undefined;
  const userId = payer.startsWith("u-") ? payer.slice(2) : undefined;
  const lastClosed = status.open ? addDays(status.today, -1) : status.today;
  const suggested = suggestPeriod(companies.find((c) => c.id === companyId)?.payPeriod ?? "monthly", waiting.get(payer)?.from ?? null, lastClosed);
  const request = { companyId, userId, from: text("from") || suggested.from, to: text("to") || suggested.to };

  let preview: Awaited<ReturnType<typeof previewInvoice>> | null = null;
  let problem: string | null = null;
  const parsed = invoiceRequest.safeParse(request);
  if (payer && !parsed.success) problem = parsed.error.issues[0].message;
  if (payer && parsed.success) {
    try {
      preview = await previewInvoice(parsed.data);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      problem = error.message;
    }
  }
  const selfPaid = preview && companyId
    ? [...new Set((await listLunches({ from: request.from, to: request.to, companyId })).filter((l) => l.billedTo === "self").map((l) => l.name))]
    : [];

  return (
    <AppShell active="/invoices" manager secondsLeft={status.open ? status.secondsLeft : null}>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-6">
        <div>
          <h1 className="text-3xl font-extrabold">New invoice</h1>
          <p className="text-muted-foreground">Choose who it’s for and the dates. The lunches fill in by themselves.</p>
        </div>
        <PayerSelect value={payer} options={options} />
        {payer && (
          <form key={`${payer}:${request.from}:${request.to}`} className="grid grid-cols-2 items-end gap-3 sm:grid-cols-3">
            <input type="hidden" name="payer" value={payer} />
            <label className="flex flex-col gap-1.5 text-[15px] font-semibold">From<input type="date" name="from" defaultValue={request.from} max={lastClosed} required className={`${control} font-normal`} /></label>
            <label className="flex flex-col gap-1.5 text-[15px] font-semibold">To<input type="date" name="to" defaultValue={request.to} max={lastClosed} required className={`${control} font-normal`} /></label>
            <button type="submit" className="col-span-2 h-12 cursor-pointer rounded-xl border font-semibold sm:col-span-1">Update</button>
          </form>
        )}
        {problem && <p role="alert" className="font-medium text-destructive">{problem}</p>}
        {preview && !preview.rows.length && <p className="rounded-2xl border px-4 py-6 text-center text-muted-foreground">No lunches to invoice in these dates.</p>}
        {preview && preview.rows.length > 0 && (
          <>
            <ul className="flex flex-col divide-y overflow-hidden rounded-2xl border">
              {preview.rows.map((row) => (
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
                <span>Total, {lunchCount(preview.lunches)}</span><span>{money(currency, preview.total)}</span>
              </li>
            </ul>
            {selfPaid.length > 0 && <p className="text-sm text-muted-foreground">Not included because they pay for themselves: {selfPaid.join(", ")}.</p>}
            <CreateInvoice key={`${payer}:${request.from}:${request.to}`} request={parsed.data!} />
          </>
        )}
        <Link href="/invoices" className="self-center font-semibold text-link underline">Cancel</Link>
      </div>
    </AppShell>
  );
}
