"use client";

import { useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Props = { trigger: ReactNode; className: string; label?: string; title: string; children: (close: () => void) => ReactNode };

export function Modal({ trigger, className, label, title, children }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={cn("cursor-pointer", className)} aria-label={label}>{trigger}</DialogTrigger>
      <DialogContent aria-describedby={undefined} className="max-h-[90dvh] gap-4 overflow-y-auto p-5 text-base sm:max-w-md">
        <DialogTitle className="pr-8 text-xl font-bold">{title}</DialogTitle>
        <DialogDescription className="sr-only">{title}</DialogDescription>
        {children(() => setOpen(false))}
      </DialogContent>
    </Dialog>
  );
}
