"use client";

import { useFormStatus } from "react-dom";
import { Spinner } from "@/components/spinner";
import { cn } from "@/lib/utils";

export function SubmitButton({ children, className }: { children: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cn("flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl font-bold disabled:opacity-60", className)}>
      {pending && <Spinner />}
      {children}
    </button>
  );
}
