"use client";

import { Loader2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { send } from "@/lib/client-api";

type Props = { date: string; signedUp: boolean; className: string; label?: string; children: ReactNode };

export function LunchToggle({ date, signedUp, className, label, children }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const busy = saving || refreshing;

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
    <button type="button" onClick={toggle} disabled={busy} aria-busy={busy} aria-pressed={signedUp} aria-label={label} className={`relative ${className}`}>
      <span className={busy ? "invisible contents" : "contents"}>{children}</span>
      {busy && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Loader2Icon role="img" aria-label="Saving" className="size-6 animate-spin" />
        </span>
      )}
    </button>
  );
}
