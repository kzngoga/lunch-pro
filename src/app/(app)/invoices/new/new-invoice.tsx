"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BigButton, ErrorText, Field } from "@/components/form";
import { send } from "@/lib/client-api";
import { dayList, lunchCount, money } from "@/lib/format";
import { control } from "@/lib/styles";

type Line = { userId: string; name: string; date: string; price: number };
type Props = { lines: Line[]; currency: string; lastClosed: string; suggested: { from: string; to: string }; person?: string };

const sum = (lines: Line[]) => lines.reduce((total, line) => total + line.price, 0);

export function NewInvoice({ lines, currency, lastClosed, suggested, person }: Props) {
  const router = useRouter();
  const [opening, startOpening] = useTransition();
  const [from, setFrom] = useState(suggested.from);
  const [to, setTo] = useState(suggested.to);
  const [chosen, setChosen] = useState<string[]>(person ? [person] : []);
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  const people = [...Map.groupBy(lines.filter((line) => line.date >= from && line.date <= to), (line) => line.userId)]
    .map(([id, lunches]) => ({ id, name: lunches[0].name, lunches }));
  const shown = people.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()));
  const selected = people.filter((p) => chosen.includes(p.id));
  const billed = selected.flatMap((p) => p.lunches);
  const allShown = shown.length > 0 && shown.every((p) => chosen.includes(p.id));
  const problem = !from || !to ? "Choose both dates." : to < from ? "The end date is before the start date." : null;

  const toggle = (id: string) => setChosen((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));
  const toggleAll = () => setChosen((ids) => {
    const visible = shown.map((p) => p.id);
    return allShown ? ids.filter((id) => !visible.includes(id)) : [...new Set([...ids, ...visible])];
  });

  async function create() {
    const { data, error } = await send<{ id: number }>("POST", "/api/invoices", { userIds: selected.map((p) => p.id), title, from, to });
    setError(error);
    if (!data) return router.refresh();
    startOpening(() => {
      router.push(`/invoices/${data.id}`);
      // Menu pages loaded earlier are now out of date
      router.refresh();
    });
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex min-w-0 flex-col gap-1.5 text-[15px] font-semibold">From<input type="date" value={from} max={lastClosed} onChange={(e) => setFrom(e.target.value)} className={`${control} font-normal`} /></label>
        <label className="flex min-w-0 flex-col gap-1.5 text-[15px] font-semibold">To<input type="date" value={to} max={lastClosed} onChange={(e) => setTo(e.target.value)} className={`${control} font-normal`} /></label>
      </div>
      {problem && <ErrorText>{problem}</ErrorText>}
      {!problem && !people.length && <p className="rounded-2xl border px-4 py-6 text-center text-muted-foreground">No lunches to invoice in these dates.</p>}
      {people.length > 0 && (
        <>
          {people.length > 8 && <input type="search" aria-label="Search for a person" placeholder="Search for a person" value={search} onChange={(e) => setSearch(e.target.value)} className={control} />}
          <ul className="flex flex-col divide-y overflow-hidden rounded-2xl border">
            <li>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 bg-muted px-4 font-semibold">
                <input type="checkbox" checked={allShown} onChange={toggleAll} className="size-5 shrink-0 accent-link" />
                Select everyone
              </label>
            </li>
            {shown.map((p) => (
              <li key={p.id}>
                <label className="flex cursor-pointer items-center gap-3 px-4 py-3 has-checked:bg-primary/15">
                  <input type="checkbox" checked={chosen.includes(p.id)} onChange={() => toggle(p.id)} className="size-5 shrink-0 accent-link" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{p.name}</span>
                    <span className="block text-sm text-muted-foreground">{lunchCount(p.lunches.length)}: {dayList(p.lunches.map((line) => line.date))}</span>
                  </span>
                  <strong className="whitespace-nowrap tabular-nums">{money(currency, sum(p.lunches))}</strong>
                </label>
              </li>
            ))}
            {!shown.length && <li className="px-4 py-6 text-center text-muted-foreground">No one found.</li>}
          </ul>
          <Field id="title" label="Invoice for (optional)" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} hint="A company or team name. Left empty, it shows the people’s names." />
          <div className="flex justify-between gap-3 rounded-2xl bg-foreground px-5 py-4 font-bold text-background">
            <span>{selected.length} {selected.length === 1 ? "person" : "people"}, {lunchCount(billed.length)}</span>
            <span className="whitespace-nowrap text-highlight tabular-nums">{money(currency, sum(billed))}</span>
          </div>
          {error && <ErrorText>{error}</ErrorText>}
          <BigButton busy={opening} disabled={!billed.length || problem !== null} onClick={create}>Create invoice</BigButton>
        </>
      )}
      <Link href="/invoices" className="self-center font-semibold text-link underline">Cancel</Link>
    </>
  );
}
