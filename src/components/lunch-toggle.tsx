"use client";

import { Loader2Icon } from "lucide-react";
import { useState, type ReactNode } from "react";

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
      {busy && <Loader2Icon role="img" aria-label="Saving" className="absolute top-1.5 right-1.5 size-3.5 animate-spin" />}
    </button>
  );
}
