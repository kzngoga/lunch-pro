import { DAYS_AHEAD, dayStatus, loadSettings } from "@/lib/lunches";
import { addDays, weekday } from "@/lib/dates";
import { myLunchDates } from "@/lib/my-lunches";
import type { Viewer } from "@/lib/viewer";
import { MyLunchDays } from "./my-lunch-days";

export async function MyLunchToday({ viewer }: { viewer: Viewer }) {
  const [status, { lunchDays }, dates] = await Promise.all([dayStatus(), loadSettings(), myLunchDates(viewer.id)]);
  const coming = Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(status.today, i + 1))
    .filter((date) => lunchDays.includes(weekday(date)))
    .slice(0, 4);
  return (
    <MyLunchDays
      status={status}
      dates={dates}
      coming={coming}
      manager={viewer.role === "manager"}
      paidBy={viewer.billedTo === "company" ? `Paid by ${viewer.companyName}` : "You pay for your lunches"}
    />
  );
}
