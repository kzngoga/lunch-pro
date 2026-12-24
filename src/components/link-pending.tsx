"use client";

import { useLinkStatus } from "next/link";
import type { ReactNode } from "react";

export function LinkPending({ children }: { children: ReactNode }) {
  const { pending } = useLinkStatus();
  return <span data-pending={pending || undefined} className={pending ? "animate-pulse opacity-50" : undefined}>{children}</span>;
}
