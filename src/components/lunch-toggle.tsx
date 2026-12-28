"use client";

import { useState, type ReactNode } from "react";
import { Spinner } from "@/components/spinner";

type Props = { signedUp: boolean; onToggle: () => Promise<void>; className: string; label?: string; children: ReactNode };

export function LunchToggle({ signedUp, onToggle, className, label, children }: Props) {
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    await onToggle();
    setBusy(false);
  }

  return (
    <button type="button" onClick={toggle} disabled={busy} aria-busy={busy} aria-pressed={signedUp} aria-label={label} className={`relative ${className}`}>
      {children}
      {busy && <Spinner className="absolute top-1.5 right-1.5 size-3.5" />}
    </button>
  );
}
