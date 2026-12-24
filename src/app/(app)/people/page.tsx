import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { ApproveButton } from "@/components/manager/approve-button";
import { SelectField } from "@/components/select-field";
import { listCompanies } from "@/lib/company-list";
import { dayStatus } from "@/lib/lunches";
import { control } from "@/lib/styles";
import { listPeople } from "@/lib/users";
import { requireManagerViewer } from "@/lib/viewer";
import { CopyLink, EditPerson } from "./forms";

export const metadata: Metadata = { title: "People · Lunch Pro" };

const statusNames = { pending: "Pending", active: "Active", inactive: "Inactive" };

export default async function PeoplePage({ searchParams }: PageProps<"/people">) {
  await requireManagerViewer();
  const query = await searchParams;
  const text = (key: string) => (typeof query[key] === "string" ? query[key].slice(0, 100) : "");
  const [q, company, wanted] = [text("q"), text("company"), text("status")];
  const status = wanted === "pending" || wanted === "active" || wanted === "inactive" ? wanted : undefined;
  const found = await listPeople({ q, status, companyId: company === "none" ? "none" : Number(company) || undefined });
  const people = (status ? found : found.filter((p) => p.status !== "inactive"))
    .sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));
  const everyone = await listPeople();
  const count = (state: string) => everyone.filter((p) => p.status === state).length;
  const companies = await listCompanies();
  const day = await dayStatus();

  return (
    <AppShell active="/people" manager secondsLeft={day.open ? day.secondsLeft : null}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold">People</h1>
            <p className="text-muted-foreground">{count("active")} active, {count("pending")} waiting for approval</p>
          </div>
          <CopyLink />
        </div>
        <form className="grid grid-cols-2 items-end gap-3 md:grid-cols-4">
          <label className="col-span-2 flex flex-col gap-1.5 text-[15px] font-semibold md:col-span-1">Search<input type="search" name="q" defaultValue={q} placeholder="Name or email" className={`${control} font-normal`} /></label>
          <SelectField id="company" label="Company" defaultValue={company} options={[["", "All companies"], ...companies.map((c) => [c.id, c.name] as [number, string]), ["none", "No company"]]} />
          <SelectField id="status" label="Status" defaultValue={wanted} options={[["", "Current"], ["active", "Active"], ["pending", "Pending"], ["inactive", "Inactive"]]} />
          <button type="submit" className="col-span-2 h-12 cursor-pointer rounded-xl bg-primary font-bold text-primary-foreground md:col-span-1">Show</button>
        </form>
        <ul className="flex flex-col divide-y rounded-2xl border">
          {people.map((person) => (
            <li key={person.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 px-4 py-3 md:grid-cols-[2fr_1.6fr_1.2fr_1fr_1fr_auto]">
              <span className="font-semibold">{person.name}</span>
              <span className="col-start-1 text-sm text-muted-foreground md:col-start-auto md:text-base md:text-foreground">
                {person.companyName ?? "No company"}
                <span className="md:hidden">{person.role === "manager" ? ", manager" : ""}{person.status === "active" ? "" : `, ${statusNames[person.status].toLowerCase()}`}</span>
              </span>
              <span className="hidden md:block">{person.billedTo === "company" ? "Company" : "Themselves"}</span>
              <span className="hidden md:block">{person.role === "manager" ? "Manager" : "Employee"}</span>
              <span className="hidden md:block">{statusNames[person.status]}</span>
              <span className="col-start-2 row-span-2 row-start-1 justify-self-end md:col-start-auto md:row-span-1 md:row-start-auto">
                {person.status === "pending" ? <ApproveButton person={person} companies={companies} /> : <EditPerson person={person} companies={companies} />}
              </span>
            </li>
          ))}
          {!people.length && <li className="px-4 py-6 text-center text-muted-foreground">No one found.</li>}
        </ul>
      </div>
    </AppShell>
  );
}
