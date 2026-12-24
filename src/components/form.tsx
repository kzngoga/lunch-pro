"use client";

import { useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const control = "h-12 w-full rounded-xl border border-input bg-background px-3 text-base disabled:bg-muted";

export function Field({ label, hint, id, className, ...props }: ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-[15px] font-semibold">{label}</Label>
      <Input id={id} name={id} className={cn(control, className)} {...props} />
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function BigButton({ className, ...props }: ComponentProps<typeof Button>) {
  return <Button className={cn("h-12 w-full rounded-xl px-5 text-base font-bold", className)} {...props} />;
}

export function ErrorText({ children }: { children: ReactNode }) {
  return <p role="alert" className="text-[15px] font-medium text-destructive">{children}</p>;
}

type FormProps = {
  submit: string;
  onSubmit: (values: Record<string, string>, form: HTMLFormElement) => Promise<string | null>;
  children: ReactNode;
};

export function Form({ submit, onSubmit, children }: FormProps) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError(null);
    setError(await onSubmit(Object.fromEntries(new FormData(form)) as Record<string, string>, form));
    setBusy(false);
  }

  return (
    <form method="post" onSubmit={handle} className="flex flex-col gap-4">
      {children}
      {error && <ErrorText>{error}</ErrorText>}
      <BigButton type="submit" disabled={busy}>{busy ? "Please wait…" : submit}</BigButton>
    </form>
  );
}
