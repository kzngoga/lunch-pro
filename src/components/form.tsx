"use client";

import { useState, type ComponentProps, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { control } from "@/lib/styles";
import { cn } from "@/lib/utils";

export function Field({ label, hint, id, className, ...props }: ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-[15px] font-semibold">{label}</Label>
      <Input id={id} name={id} className={cn(control, className)} {...props} />
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

type BigButtonProps = Omit<ComponentProps<typeof Button>, "onClick"> & { busy?: boolean; onClick?: (event: MouseEvent) => unknown };

// Shows a spinner for as long as its click handler is working
export function BigButton({ className, busy, disabled, onClick, children, ...props }: BigButtonProps) {
  const [running, setRunning] = useState(false);
  const waiting = busy || running;

  async function handle(event: MouseEvent) {
    const result = onClick?.(event);
    if (!(result instanceof Promise)) return;
    setRunning(true);
    await result.finally(() => setRunning(false));
  }

  return (
    <Button className={cn("h-12 w-full gap-2 rounded-xl px-5 text-base font-bold", className)} disabled={disabled || waiting} aria-busy={waiting} onClick={handle} {...props}>
      {waiting && <Spinner />}
      {children}
    </Button>
  );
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
      <BigButton type="submit" busy={busy}>{submit}</BigButton>
    </form>
  );
}
