"use client";

import Link from "next/link";
import { Countdown } from "@/components/countdown";
import { LunchToggle } from "@/components/lunch-toggle";
import { Plate } from "@/components/plate";
import { useMyLunches } from "@/components/use-my-lunches";
import { longDate, lunchCount, shortWeekday } from "@/lib/format";
import type { dayStatus } from "@/lib/lunches";

type Props = { status: Awaited<ReturnType<typeof dayStatus>>; dates: string[]; coming: string[]; manager: boolean; paidBy: string };

export function MyLunchDays({ status, dates, coming, manager, paidBy }: Props) {
  const { booked, toggle } = useMyLunches(dates);
  const { today } = status;
  const signedUp = booked.has(today);
  const eaten = [...booked].filter((date) => date >= `${today.slice(0, 7)}-01` && date <= today).length;

  const headline = signedUp ? "You’re in for lunch" : status.open ? "Lunch today?" : status.isLunchDay ? "Sign-up is closed" : "No lunch today";
  const detail = signedUp
    ? status.open ? `You can cancel until ${status.closingTime}.` : "Enjoy your meal."
    : status.open ? `Sign up before ${status.closingTime}.`
    : status.isLunchDay ? "If you still want lunch, ask the manager to add you." : "You can sign up for the coming days.";

  return (
    <>
      <section className="bg-foreground px-4 pt-2 pb-8 text-background">
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 text-center">
          <p className="text-[15px]">{longDate(today)}</p>
          <Plate full={signedUp} />
          <div>
            <h1 className="text-3xl leading-tight font-extrabold">{headline}</h1>
            <p className="mt-1">{detail}</p>
          </div>
          {status.open && (
            <>
              <div className="flex w-full items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                <span>Sign-up closes in</span>
                <strong className="text-2xl tabular-nums"><Countdown seconds={status.secondsLeft!} /></strong>
              </div>
              <LunchToggle signedUp={signedUp} onToggle={() => toggle(today)} className="min-h-14 w-full rounded-2xl bg-primary text-lg font-bold text-primary-foreground">
                {signedUp ? "Cancel today’s lunch" : "I’m in for lunch"}
              </LunchToggle>
            </>
          )}
        </div>
      </section>
      <section className="mx-auto flex w-full max-w-md flex-col gap-3 px-4 py-6">
        <h2 className="text-lg font-bold">Coming days</h2>
        <div className="grid grid-cols-4 gap-2">
          {coming.map((date) => {
            const on = booked.has(date);
            return (
              <LunchToggle key={date} signedUp={on} onToggle={() => toggle(date)} label={`${longDate(date)}: ${on ? "signed up" : "not signed up"}`}
                className={`flex min-h-24 flex-col items-center justify-center rounded-2xl border-2 ${on ? "border-ring bg-primary/15" : "border-border"}`}>
                <span className="text-sm">{shortWeekday(date)}</span>
                <span className="text-2xl font-bold">{Number(date.slice(8))}</span>
                <span className="text-[13px] font-semibold">{on ? "I’m in" : "Add"}</span>
              </LunchToggle>
            );
          })}
        </div>
        <div className="pt-2">
          <p className="font-semibold">{lunchCount(eaten)} this month</p>
          {manager && <Link href="/lunches" className="font-semibold text-link underline">See my lunches</Link>}
          <p className="text-sm text-muted-foreground">{paidBy}</p>
        </div>
      </section>
    </>
  );
}
