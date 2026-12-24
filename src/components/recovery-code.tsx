"use client";

import { useState } from "react";
import { BigButton } from "./form";

export function RecoveryCode({ code, onDone }: { code: string; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">Save your recovery code</h2>
      <p className="rounded-2xl bg-foreground px-4 py-5 text-center text-2xl font-extrabold tracking-wide break-all text-highlight">{code}</p>
      <p>You need it if you forget your password. It won’t be shown again.</p>
      <BigButton variant="outline" onClick={() => navigator.clipboard.writeText(code).then(() => setCopied(true), () => setCopied(false))}>
        {copied ? "Copied" : "Copy code"}
      </BigButton>
      <BigButton onClick={onDone}>I’ve saved it</BigButton>
    </div>
  );
}
