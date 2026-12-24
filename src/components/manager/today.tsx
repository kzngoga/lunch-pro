import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { addDays, dateIn } from "@/lib/dates";
import { longDate, lunchCount } from "@/lib/format";
import { listCompanies } from "@/lib/company-list";
import { countByCompany, DAYS_AHEAD, dayStatus, listLunches, loadSettings } from "@/lib/lunches";
import { listPeople } from "@/lib/users";
import { isoDate } from "@/lib/validation";
import { ApproveButton } from "./approve-button";
import { AddPerson, ChangeClosing, RemoveLunch } from "./today-actions";

export async function ManagerToday({ date }: { date?: string }) {
  const todayStatus = await dayStatus();
  const { today } = todayStatus;
  // A manager can open another day to fix a forgotten lunch
  const asked = isoDate.safeParse(date);
  const day = asked.success && asked.data <= addDays(today, DAYS_AHEAD) ? asked.data : today;
  const isToday = day === today;
  const status = isToday ? todayStatus : await dayStatus(day);
  const { timeZone } = await loadSettings();
  const lunches = await listLunches({ from: day, to: day });
  const everyone = await listPeople();
  const companies = await listCompanies();
  const pending = everyone.filter((p) => p.status === "pending");
  const booked = new Set(lunches.map((l) => l.userId));
  const candidates = everyone.filter((p) => p.status === "active")
    .map(({ id, name, companyName }) => ({ id, name, companyName, added: booked.has(id) }));

  const signedUp = (lunch: (typeof lunches)[number]) => {
    if (lunch.addedByManager) return "Added by manager";
    const on = dateIn(timeZone, lunch.signedUpAt);
    if (on === day) return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }).format(lunch.signedUpAt);
    return on === addDays(day, -1) ? "The day before" : longDate(on);
  };

  const waiting = isToday && pending.length > 0 && (
    <section className="flex flex-col gap-2 rounded-2xl border p-4">
      <h2 className="text-lg font-bold">Waiting for approval</h2>
      <ul className="flex flex-col divide-y">
        {pending.map((person) => (
          <li key={person.id} className="flex items-center justify-between gap-3 py-2">
            <span><span className="block font-semibold">{person.name}</span><span className="text-sm text-muted-foreground">{person.companyName ?? "No company"}</span></span>
            <ApproveButton person={person} companies={companies} />
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <AppShell active={isToday ? "/" : "/history"} manager secondsLeft={todayStatus.open ? todayStatus.secondsLeft : null}>
      <div className="mx-auto grid w-full max-w-5xl gap-5 px-4 py-6 md:grid-cols-[1fr_300px] md:grid-rows-[auto_1fr] md:items-start">
          <div className="md:col-start-1">
            <h1 className="text-3xl font-extrabold">{isToday ? "Today’s lunches" : longDate(day)}</h1>
            <p className="text-muted-foreground">
              {isToday ? `${longDate(day)}. ${status.isLunchDay ? `Sign-up ${status.open ? "closes" : "closed"} at ${status.closingTime}.` : "Not a lunch day."}` : <Link href="/" className="font-semibold text-link underline">Back to today</Link>}
            </p>
          </div>
        <div className="order-last flex flex-col gap-4 md:order-none md:col-start-1">
          <div className="flex flex-wrap gap-2">
            <AddPerson date={day} title={isToday ? "Add to today’s lunch" : `Add to ${longDate(day)}`} people={candidates} />
            {isToday && status.isLunchDay && <ChangeClosing current={status.closingTime} usual={status.usualClosingTime} />}
          </div>
          <ul className="flex flex-col divide-y rounded-2xl border">
            {lunches.map((lunch) => (
              <li key={lunch.userId} className="grid grid-cols-[1fr_auto] items-center gap-x-3 px-4 py-2 sm:grid-cols-[2fr_2fr_1.2fr_1.4fr_auto]">
                <span className="font-semibold">{lunch.name}</span>
                <span className="col-start-1 text-sm text-muted-foreground sm:col-start-auto sm:text-base sm:text-foreground">{lunch.companyName ?? "No company"}</span>
                <span className="hidden sm:block">{lunch.billedTo === "company" ? "Company" : "Themselves"}</span>
                <span className="hidden text-muted-foreground sm:block">{signedUp(lunch)}</span>
                <span className="col-start-2 row-span-2 row-start-1 sm:col-start-auto sm:row-span-1 sm:row-start-auto">
                  {lunch.invoiceId === null ? <RemoveLunch date={day} userId={lunch.userId} name={lunch.name} /> : <span className="text-sm text-muted-foreground">Invoiced</span>}
                </span>
              </li>
            ))}
            {!lunches.length && <li className="px-4 py-6 text-center text-muted-foreground">No one has signed up yet.</li>}
          </ul>
        </div>
        <aside className="flex flex-col gap-4 md:col-start-2 md:row-span-2 md:row-start-1">
          <section className="rounded-2xl bg-foreground p-5 text-background">
            <h2 className="font-semibold">{isToday ? "Lunches to cook today" : "Lunches that day"}</h2>
            <p className="text-6xl font-extrabold text-highlight tabular-nums">{lunches.length}</p>
            <ul className="mt-2">
              {countByCompany(lunches).map(({ name, count }) => (
                <li key={name} className="flex justify-between gap-3"><span>{name}</span><span aria-label={lunchCount(count)}>{count}</span></li>
              ))}
            </ul>
            {isToday && status.open && <p className="mt-3 text-sm">This can change until {status.closingTime}.</p>}
          </section>
          {waiting}
        </aside>
      </div>
    </AppShell>
  );
}
