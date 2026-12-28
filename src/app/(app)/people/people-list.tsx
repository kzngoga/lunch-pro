"use client";

import { useState } from "react";
import { ApproveButton } from "@/components/manager/approve-button";
import { SelectField } from "@/components/select-field";
import { control } from "@/lib/styles";
import { showPhone } from "@/lib/phone";
import type { Person } from "@/lib/users";
import { EditPerson } from "./forms";

const statusNames = { pending: "Pending", active: "Active", inactive: "Inactive" };

export function PeopleList({ people, companies }: { people: Person[]; companies: { id: number; name: string }[] }) {
  const [search, setSearch] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState("");
  const term = search.trim().toLowerCase();
  const digits = /^[\d\s+]+$/.test(term) ? term.replace(/\D/g, "") : "";
  const found = people
    .filter((p) => (status ? p.status === status : p.status !== "inactive"))
    .filter((p) => !company || String(p.companyId ?? "none") === company)
    .filter((p) => !term || p.name.toLowerCase().includes(term) || (digits && `${showPhone(p.phone)}${p.phone}`.replace(/\D/g, "").includes(digits)))
    .sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));

  return (
    <>
      <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-3">
        <label className="col-span-2 flex min-w-0 flex-col gap-1.5 text-[15px] font-semibold md:col-span-1">Search<input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or phone" className={`${control} font-normal`} /></label>
        <SelectField id="company" label="Company" value={company} onChange={(e) => setCompany(e.target.value)} options={[["", "All companies"], ...companies.map((c) => [c.id, c.name] as [number, string]), ["none", "No company"]]} />
        <SelectField id="status" label="Status" value={status} onChange={(e) => setStatus(e.target.value)} options={[["", "Current"], ["active", "Active"], ["pending", "Pending"], ["inactive", "Inactive"]]} />
      </div>
      <ul className="flex flex-col divide-y rounded-2xl border">
        {found.map((person) => (
          <li key={person.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 px-4 py-3 md:grid-cols-[2fr_1.6fr_1.2fr_1fr_1fr_auto]">
            <span><span className="block font-semibold">{person.name}</span><a href={`tel:${person.phone}`} className="text-sm text-link">{showPhone(person.phone)}</a></span>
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
        {!found.length && <li className="px-4 py-6 text-center text-muted-foreground">No one found.</li>}
      </ul>
    </>
  );
}
