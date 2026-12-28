import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import { send } from "@/lib/client-api";

export function useMyLunches(dates: string[]) {
  const router = useRouter();
  const [booked, show] = useOptimistic(dates, (current, change: { date: string; on: boolean }) =>
    change.on ? [...current, change.date] : current.filter((date) => date !== change.date));

  async function toggle(date: string) {
    const on = !booked.includes(date);
    const { error } = on ? await send("POST", "/api/lunches", { date }) : await send("DELETE", `/api/lunches?date=${date}`);
    if (error) window.alert(error);
    // Shows the saved lunch now while the page updates behind it
    startTransition(() => {
      if (!error) show({ date, on });
      router.refresh();
    });
  }

  return { booked: new Set(booked), toggle };
}
