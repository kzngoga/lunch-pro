import { addDays, weekday } from "./dates";

type PayPeriod = "weekly" | "biweekly" | "monthly" | "custom";

// The pay period holding the oldest unbilled lunch, never past the last closed day
export function suggestPeriod(payPeriod: PayPeriod, oldest: string | null, lastClosed: string) {
  const start = oldest && oldest <= lastClosed ? oldest : lastClosed;
  const monday = addDays(start, 1 - weekday(start));
  const month = `${start.slice(0, 7)}-01`;
  const monthEnd = addDays(`${addDays(month, 31).slice(0, 7)}-01`, -1);
  const [from, end] = {
    weekly: [monday, addDays(monday, 6)],
    biweekly: [monday, addDays(monday, 13)],
    monthly: [month, monthEnd],
    custom: [start, lastClosed],
  }[payPeriod];
  return { from, to: end < lastClosed ? end : lastClosed };
}
