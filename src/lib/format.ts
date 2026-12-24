const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(date));

export const longDate = (date: string) => format(date, { weekday: "long", day: "numeric", month: "long" });
export const shortWeekday = (date: string) => format(date, { weekday: "short" });
export const monthName = (month: string) => format(`${month}-01`, { month: "long", year: "numeric" });
export const money = (currency: string, amount: number) => `${currency} ${amount.toLocaleString("en-US")}`;
export const lunchCount = (count: number) => `${count} ${count === 1 ? "lunch" : "lunches"}`;

const thisYear = (date: string) => format(date, { day: "numeric", month: "short", year: "numeric" });

export const period = (from: string, to: string) => (from === to ? thisYear(from) : `${format(from, { day: "numeric", month: "short" })} to ${thisYear(to)}`);

export const dayList = (dates: string[]) =>
  [...Map.groupBy(dates, (date) => date.slice(0, 7))]
    .map(([month, days]) => `${days.map((d) => Number(d.slice(8))).join(", ")} ${format(`${month}-01`, { month: "short" })}`)
    .join("; ");
