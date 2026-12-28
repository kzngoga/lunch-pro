"use client";

import { useSearchParams } from "next/navigation";
import { LunchToggle } from "@/components/lunch-toggle";
import { useMyLunches } from "@/components/use-my-lunches";
import { addDays, monthRange, weekday } from "@/lib/dates";
import { longDate, lunchCount, monthName } from "@/lib/format";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const arrow = "flex size-11 items-center justify-center rounded-lg border text-xl";

type Props = { dates: string[]; lunchDays: number[]; today: string; todayOpen: boolean; lastDay: string; paidBy: string };

export function MyCalendar({ dates, lunchDays, today, todayOpen, lastDay, paidBy }: Props) {
  const wanted = useSearchParams().get("month");
  const month = wanted && /^\d{4}-(0[1-9]|1[0-2])$/.test(wanted) ? wanted : today.slice(0, 7);
  const { from, to } = monthRange(month);
  const { booked: all, toggle } = useMyLunches(dates);
  const booked = new Set([...all].filter((date) => date >= from && date <= to));
  const days = Array.from({ length: Number(to.slice(8)) }, (_, i) => addDays(from, i));
  const columns = [1, 2, 3, 4, 5, 6, 7].filter((d) => lunchDays.includes(d) || [...booked].some((date) => weekday(date) === d));
  const shown = days.filter((date) => columns.includes(weekday(date)));
  const blanks = shown.length ? columns.indexOf(weekday(shown[0])) : 0;
  // Changes the address without asking the server for the page again
  const open = (date: string) => window.history.pushState(null, "", `?month=${date.slice(0, 7)}`);

  return (
    <>
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => open(addDays(from, -1))} aria-label="Previous month" className={arrow}>‹</button>
        <h2 aria-live="polite" className="text-lg font-bold">{monthName(month)}</h2>
        <button type="button" onClick={() => open(addDays(to, 1))} aria-label="Next month" className={arrow}>›</button>
      </div>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
        {columns.map((d) => <div key={d} className="text-center text-sm text-muted-foreground">{WEEK[d - 1]}</div>)}
        {Array.from({ length: blanks }, (_, i) => <div key={i} />)}
        {shown.map((date) => {
          const on = booked.has(date);
          const changeable = date >= today && date <= lastDay && lunchDays.includes(weekday(date)) && (date > today || todayOpen);
          const look = `flex h-11 items-center justify-center rounded-lg ${on ? (date <= today ? "bg-primary font-bold" : "border-2 border-ring bg-primary/15 font-bold") : "bg-muted"}`;
          const label = `${longDate(date)}: ${on ? (date <= today ? "had lunch" : "signed up") : "no lunch"}`;
          return changeable ? (
            <LunchToggle key={date} signedUp={on} onToggle={() => toggle(date)} label={label} className={`${look} ring-1 ring-border`}>
              {Number(date.slice(8))}
            </LunchToggle>
          ) : (
            <div key={date} role="img" aria-label={label} className={look}>{Number(date.slice(8))}</div>
          );
        })}
      </div>
      <p className="text-sm text-muted-foreground">Tap a coming day to sign up or cancel.</p>
      <div className="rounded-2xl bg-accent px-5 py-4">
        <p className="text-2xl font-extrabold">{lunchCount(booked.size)}</p>
        <p className="text-sm">In {monthName(month)}. {paidBy}</p>
      </div>
    </>
  );
}
