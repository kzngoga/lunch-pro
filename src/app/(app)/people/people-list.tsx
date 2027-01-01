"use client";

import { useState } from "react";
import { SelectField } from "@/components/select-field";
import { control } from "@/lib/styles";
import { showPhone } from "@/lib/phone";
import type { Person } from "@/lib/users";
import { EditPerson } from "./forms";

export function PeopleList({ people }: { people: Person[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("active");
  const term = search.trim().toLowerCase();
  const digits = /^[\d\s+]+$/.test(term) ? term.replace(/\D/g, "") : "";
  const found = people
    .filter((p) => p.status === status)
    .filter((p) => !term || p.name.toLowerCase().includes(term) || (digits && `${showPhone(p.phone)}${p.phone}`.replace(/\D/g, "").includes(digits)));

  return (
    <>
      <div className="grid grid-cols-[3fr_2fr] items-end gap-3">
        <label className="flex min-w-0 flex-col gap-1.5 text-[15px] font-semibold">Search<input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or phone" className={`${control} font-normal`} /></label>
        <SelectField id="show" label="Show" value={status} onChange={(e) => setStatus(e.target.value)} options={[["active", "Active"], ["inactive", "Inactive"]]} />
      </div>
      <ul className="flex flex-col divide-y rounded-2xl border">
        {found.map((person) => (
          <li key={person.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 px-4 py-3 md:grid-cols-[2fr_1.5fr_1fr_auto]">
            <span className="font-semibold">{person.name}{person.role === "manager" && <span className="font-normal text-muted-foreground md:hidden"> (manager)</span>}</span>
            <a href={`tel:${person.phone}`} className="col-start-1 justify-self-start text-sm text-link md:col-start-auto md:text-base">{showPhone(person.phone)}</a>
            <span className="hidden md:block">{person.role === "manager" ? "Manager" : "Employee"}</span>
            <span className="col-start-2 row-span-2 row-start-1 md:col-start-auto md:row-span-1 md:row-start-auto"><EditPerson person={person} /></span>
          </li>
        ))}
        {!found.length && <li className="px-4 py-6 text-center text-muted-foreground">No one found.</li>}
      </ul>
    </>
  );
}
