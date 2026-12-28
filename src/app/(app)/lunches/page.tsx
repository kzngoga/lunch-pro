import type { Metadata } from "next";
import { MyCalendar } from "@/components/my-calendar";
import { addDays } from "@/lib/dates";
import { lunchCount, money } from "@/lib/format";
import { DAYS_AHEAD, dayStatus, loadSettings } from "@/lib/lunches";
import { myBalance, myLunchDates } from "@/lib/my-lunches";
import { requireViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "My lunches · Lunch Pro" };

export default async function MyLunchesPage() {
  const viewer = await requireViewer();
  const [status, { currency, lunchDays }, dates, { unbilled, unpaidBills }] = await Promise.all([
    dayStatus(), loadSettings(), myLunchDates(viewer.id), myBalance(viewer.id),
  ]);
  const owed = unbilled.amount + unpaidBills;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
      <h1 className="text-3xl font-extrabold">My lunches</h1>
      {owed > 0 && (
        <div className="rounded-2xl bg-accent px-5 py-4">
          <p>To pay</p>
          <p className="text-4xl font-extrabold">{money(currency, owed)}</p>
          <p className="text-sm">
            {unpaidBills > 0 && `${money(currency, unpaidBills)} billed and unpaid. `}
            {unbilled.lunches > 0 && `${lunchCount(unbilled.lunches)} not billed yet.`}
          </p>
        </div>
      )}
      <MyCalendar
        dates={dates}
        lunchDays={lunchDays}
        today={status.today}
        todayOpen={status.open}
        lastDay={addDays(status.today, DAYS_AHEAD)}
        paidBy={viewer.billedTo === "company" ? `Paid by ${viewer.companyName}.` : "You pay for your lunches."}
      />
    </div>
  );
}
