import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { LunchToggle } from "@/components/lunch-toggle";
import { addDays, weekday } from "@/lib/dates";
import { longDate, lunchCount, money, monthName } from "@/lib/format";
import { DAYS_AHEAD, dayStatus } from "@/lib/lunches";
import { myMonth } from "@/lib/my-lunches";
import { requireViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "My lunches · Lunch Pro" };

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function MyLunchesPage({ searchParams }: PageProps<"/lunches">) {
  const viewer = await requireViewer();
  const status = await dayStatus();
  const { today } = status;
  const wanted = (await searchParams).month;
  const month = typeof wanted === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(wanted) ? wanted : today.slice(0, 7);
  const data = await myMonth(viewer.id, month);
  const booked = new Set(data.lunches.map((l) => l.date));
  const days = Array.from({ length: Number(data.to.slice(8)) }, (_, i) => addDays(data.from, i));
  const columns = [1, 2, 3, 4, 5, 6, 7].filter((d) => data.lunchDays.includes(d) || [...booked].some((date) => weekday(date) === d));
  const shown = days.filter((date) => columns.includes(weekday(date)));
  const blanks = shown.length ? columns.indexOf(weekday(shown[0])) : 0;
  const owed = data.unbilled.amount + data.unpaidBills;
  const step = (by: number) => addDays(by < 0 ? data.from : data.to, by).slice(0, 7);

  return (
    <AppShell active={viewer.role === "manager" ? "/my-lunch" : "/lunches"} manager={viewer.role === "manager"} secondsLeft={status.open ? status.secondsLeft : null}>
      <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
        <h1 className="text-3xl font-extrabold">My lunches</h1>
        {owed > 0 && (
          <div className="rounded-2xl bg-accent px-5 py-4">
            <p>To pay</p>
            <p className="text-4xl font-extrabold">{money(data.currency, owed)}</p>
            <p className="text-sm">
              {data.unpaidBills > 0 && `${money(data.currency, data.unpaidBills)} billed and unpaid. `}
              {data.unbilled.lunches > 0 && `${lunchCount(data.unbilled.lunches)} not billed yet.`}
            </p>
          </div>
        )}
        <div className="flex items-center justify-between">
          <Link href={`/lunches?month=${step(-1)}`} aria-label="Previous month" className="flex size-11 items-center justify-center rounded-lg border text-xl">‹</Link>
          <h2 className="text-lg font-bold">{monthName(month)}</h2>
          <Link href={`/lunches?month=${step(1)}`} aria-label="Next month" className="flex size-11 items-center justify-center rounded-lg border text-xl">›</Link>
        </div>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
          {columns.map((d) => <div key={d} className="text-center text-sm text-muted-foreground">{WEEK[d - 1]}</div>)}
          {Array.from({ length: blanks }, (_, i) => <div key={i} />)}
          {shown.map((date) => {
            const on = booked.has(date);
            const changeable = date >= today && date <= addDays(today, DAYS_AHEAD) && data.lunchDays.includes(weekday(date)) && (date > today || status.open);
            const look = `flex h-11 items-center justify-center rounded-lg ${on ? (date <= today ? "bg-primary font-bold" : "border-2 border-ring bg-primary/15 font-bold") : "bg-muted"}`;
            const label = `${longDate(date)}: ${on ? (date <= today ? "had lunch" : "signed up") : "no lunch"}`;
            return changeable ? (
              <LunchToggle key={date} date={date} signedUp={on} label={label} className={`${look} ring-1 ring-border`}>
                {Number(date.slice(8))}
              </LunchToggle>
            ) : (
              <div key={date} role="img" aria-label={label} className={look}>{Number(date.slice(8))}</div>
            );
          })}
        </div>
        <p className="text-sm text-muted-foreground">Tap a coming day to sign up or cancel.</p>
        <div className="rounded-2xl bg-accent px-5 py-4">
          <p className="text-2xl font-extrabold">{lunchCount(data.lunches.length)}</p>
          <p className="text-sm">
            In {monthName(month)}. {viewer.billedTo === "company" ? `Paid by ${viewer.companyName}.` : "You pay for your lunches."}
          </p>
        </div>
      </div>
    </AppShell>
  );
}
