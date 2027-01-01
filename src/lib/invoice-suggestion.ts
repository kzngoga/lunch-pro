import { monthRange } from "./dates";

// The month holding the oldest unbilled lunch, never past the last closed day
export function suggestPeriod(oldest: string | undefined, lastClosed: string) {
  const { from, to } = monthRange((oldest && oldest <= lastClosed ? oldest : lastClosed).slice(0, 7));
  return { from, to: to < lastClosed ? to : lastClosed };
}
