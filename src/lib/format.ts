const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(date));

export const longDate = (date: string) => format(date, { weekday: "long", day: "numeric", month: "long" });
export const shortWeekday = (date: string) => format(date, { weekday: "short" });
export const monthName = (month: string) => format(`${month}-01`, { month: "long", year: "numeric" });
export const money = (currency: string, amount: number) => `${currency} ${amount.toLocaleString("en-US")}`;
export const lunchCount = (count: number) => `${count} ${count === 1 ? "lunch" : "lunches"}`;
