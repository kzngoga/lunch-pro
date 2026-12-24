"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

export function SubmitButton({ children, className }: { children: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cn("h-12 cursor-pointer rounded-xl font-bold disabled:opacity-60", className)}>
      {pending ? "Loading…" : children}
    </button>
  );
}
