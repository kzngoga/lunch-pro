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
      <span className={busy ? "invisible contents" : "contents"}>{children}</span>
      {busy && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Loader2Icon role="img" aria-label="Saving" className="size-6 animate-spin" />
        </span>
      )}
    </button>
  );
}
