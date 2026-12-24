import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { SelectField } from "@/components/select-field";
import { addDays } from "@/lib/dates";
import { listCompanies } from "@/lib/company-list";
import { longDate, lunchCount, shortWeekday } from "@/lib/format";
import { dayStatus, listLunches } from "@/lib/lunches";
import { control } from "@/lib/styles";
import { listPeople } from "@/lib/users";
import { isoDate } from "@/lib/validation";
import { requireManagerViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "History · Lunch Pro" };

const dayLabel = (date: string) => `${shortWeekday(date)} ${Number(date.slice(8))}`;

export default async function HistoryPage({ searchParams }: PageProps<"/history">) {
  await requireManagerViewer();
  const query = await searchParams;
  const text = (key: string) => (typeof query[key] === "string" ? query[key] : "");
  const status = await dayStatus();
  const date = (key: string, fallback: string) => {
    const parsed = isoDate.safeParse(text(key));
    return parsed.success ? parsed.data : fallback;
  };
  const from = date("from", `${status.today.slice(0, 7)}-01`);
  const to = date("to", status.today);
  const problem = to < from || to > addDays(from, 92) ? "Choose a period of up to three months." : null;
  const company = text("company");
  const person = text("person");
  const rows = problem ? [] : await listLunches({
    from, to,
    userId: person || undefined,
    companyId: company === "none" ? "none" : Number(company) || undefined,
  });
  const companies = await listCompanies();
  const people = await listPeople();

  const days = [...new Set(rows.map((r) => r.date))];
  const groups = [...Map.groupBy(rows, (r) => `${r.userId}:${r.companyId}`)]
    .map(([key, lunches]) => ({ key, name: lunches[0].name, company: lunches[0].companyName ?? "No company", dates: new Set(lunches.map((l) => l.date)) }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <AppShell active="/history" manager secondsLeft={status.open ? status.secondsLeft : null}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6">
        <div>
          <h1 className="text-3xl font-extrabold">Lunch history</h1>
          <p className="text-muted-foreground">{lunchCount(rows.length)} from {longDate(from)} to {longDate(to)}</p>
        </div>
        <form className="grid grid-cols-2 items-end gap-3 md:grid-cols-5">
          <label className="flex flex-col gap-1.5 text-[15px] font-semibold">From<input type="date" name="from" defaultValue={from} className={`${control} font-normal`} /></label>
          <label className="flex flex-col gap-1.5 text-[15px] font-semibold">To<input type="date" name="to" defaultValue={to} className={`${control} font-normal`} /></label>
          <SelectField id="company" label="Company" defaultValue={company} options={[["", "All companies"], ...companies.map((c) => [c.id, c.name] as [number, string]), ["none", "No company"]]} />
          <SelectField id="person" label="Person" defaultValue={person} options={[["", "Everyone"], ...people.filter((p) => p.status !== "pending").map((p) => [p.id, p.name] as [string, string])]} />
          <button type="submit" className="col-span-2 h-12 cursor-pointer rounded-xl bg-primary font-bold text-primary-foreground md:col-span-1">Show</button>
        </form>
        {problem && <p role="alert" className="font-medium text-destructive">{problem}</p>}
        {!problem && !rows.length && <p className="rounded-2xl border px-4 py-6 text-center text-muted-foreground">No lunches in this period.</p>}
        {rows.length > 0 && (
          <>
            <ul className="flex flex-col divide-y rounded-2xl border lg:hidden">
              {groups.map((group) => (
                <li key={group.key} className="flex items-center justify-between gap-3 px-4 py-3">
                  <span>
                    <span className="block font-semibold">{group.name}</span>
                    <span className="block text-sm text-muted-foreground">{group.company}</span>
                    <span className="block text-sm">{[...group.dates].map(dayLabel).join(", ")}</span>
                  </span>
                  <strong className="text-xl">{group.dates.size}</strong>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto rounded-2xl border lg:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="p-3">Name</th><th className="p-3">Company</th>
                    {days.map((day) => (
                      <th key={day} className="p-1 text-center whitespace-nowrap">
                        <Link href={`/?date=${day}`} className="block rounded px-1 py-2 text-link underline">{dayLabel(day)}</Link>
                      </th>
                    ))}
                    <th className="p-3 text-right">Lunches</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.map((group) => (
                    <tr key={group.key} className="border-t">
                      <th scope="row" className="p-3 whitespace-nowrap">{group.name}</th>
                      <td className="p-3 whitespace-nowrap">{group.company}</td>
                      {days.map((day) => <td key={day} className="text-center">{group.dates.has(day) ? <span aria-label="Lunch" className="inline-block size-3 rounded-full bg-ring" /> : null}</td>)}
                      <td className="p-3 text-right font-bold">{group.dates.size}</td>
                    </tr>
                  ))}
                  <tr className="border-t bg-muted font-bold">
                    <th scope="row" colSpan={2} className="p-3">Total</th>
                    {days.map((day) => <td key={day} className="text-center">{rows.filter((r) => r.date === day).length}</td>)}
                    <td className="p-3 text-right">{rows.length}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
        <form action="/" className="flex flex-wrap items-end gap-3 rounded-2xl border p-4">
          <label className="flex flex-col gap-1.5 text-[15px] font-semibold">Fix a day<input type="date" name="date" required max={addDays(status.today, 31)} className={`${control} font-normal`} /></label>
          <button type="submit" className="h-12 cursor-pointer rounded-xl border px-5 font-semibold">Open day</button>
          <p className="w-full text-sm text-muted-foreground">Add or remove someone who forgot.</p>
        </form>
      </div>
    </AppShell>
  );
}
