"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { send } from "@/lib/client-api";

type Props = { date: string; signedUp: boolean; className: string; label?: string; children: ReactNode };

export function LunchToggle({ date, signedUp, className, label, children }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [refreshing, startRefresh] = useTransition();

  async function toggle() {
    setSaving(true);
    const { error } = signedUp
      ? await send("DELETE", `/api/lunches?date=${date}`)
      : await send("POST", "/api/lunches", { date });
    if (error) window.alert(error);
    startRefresh(() => router.refresh());
    setSaving(false);
  }

  return (
    <button type="button" onClick={toggle} disabled={saving || refreshing} aria-pressed={signedUp} aria-label={label} className={`${className} disabled:opacity-60`}>
      {children}
    </button>
  );
}
