import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import { send } from "@/lib/client-api";

export function useMyLunches(dates: string[]) {
  const router = useRouter();
  const [booked, show] = useOptimistic(dates, (current, change: { date: string; on: boolean }) =>
    [...current.filter((date) => date !== change.date), ...(change.on ? [change.date] : [])]);

  // Shows the change at once and takes it back if saving fails
  const toggle = (date: string) => new Promise<void>((saved) => {
    const on = !booked.includes(date);
    startTransition(async () => {
      show({ date, on });
      const { error } = on ? await send("POST", "/api/lunches", { date }) : await send("DELETE", `/api/lunches?date=${date}`);
      saved();
      startTransition(() => router.refresh());
      if (error) window.alert(error);
    });
  });

  return { booked: new Set(booked), toggle };
}
