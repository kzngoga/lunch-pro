import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { listCompanies } from "@/lib/company-list";
import { money } from "@/lib/format";
import { dayStatus, loadSettings } from "@/lib/lunches";
import { requireManagerViewer } from "@/lib/viewer";
import { CompanyDialog } from "./forms";

export const metadata: Metadata = { title: "Companies · Lunch Pro" };

const periods = { weekly: "Weekly", biweekly: "Every 2 weeks", monthly: "Monthly", custom: "Custom dates" };

const peopleCount = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;

export default async function CompaniesPage() {
  await requireManagerViewer();
  const companies = await listCompanies();
  const { currency } = await loadSettings();
  const day = await dayStatus();
  return (
    <AppShell active="/companies" manager secondsLeft={day.open ? day.secondsLeft : null}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold">Companies</h1>
            <p className="text-muted-foreground">Each company gets its own invoices for the period it pays.</p>
          </div>
          <CompanyDialog />
        </div>
        <ul className="flex flex-col divide-y rounded-2xl border">
          {companies.map((company) => (
            <li key={company.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 px-4 py-3 md:grid-cols-[1.5fr_1.2fr_0.8fr_2fr_1.2fr_auto]">
              <span className="font-semibold">{company.name}</span>
              <span className="col-start-1 text-sm md:col-start-auto md:text-base">{periods[company.payPeriod]}<span className="md:hidden">, {peopleCount(company.people)}</span></span>
              <span className="hidden md:block">{peopleCount(company.people)}</span>
              <span className="col-start-1 text-sm break-all text-muted-foreground md:col-start-auto">{company.invoiceEmail}</span>
              <span className={`col-start-1 text-sm md:col-start-auto md:text-base ${company.unpaid ? "font-bold" : "text-muted-foreground"}`}>{money(currency, company.unpaid)} unpaid</span>
              <span className="col-start-2 row-span-3 row-start-1 md:col-start-auto md:row-span-1 md:row-start-auto">
                <CompanyDialog company={company} />
              </span>
            </li>
          ))}
          {!companies.length && <li className="px-4 py-6 text-center text-muted-foreground">No companies yet.</li>}
        </ul>
      </div>
    </AppShell>
  );
}
