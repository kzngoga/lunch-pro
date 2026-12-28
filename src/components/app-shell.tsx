import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ClosingPill, KeepFresh, Tabs } from "./tabs";

export function AppShell({ manager, secondsLeft, children }: { manager: boolean; secondsLeft: number | null; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <KeepFresh />
      <header className="bg-foreground text-background">
        <div className="mx-auto flex min-h-16 w-full max-w-5xl items-center gap-4 px-4">
          <Logo />
          <nav aria-label="Main" className={cn("hidden gap-1", manager ? "lg:flex" : "ml-4 sm:flex")}>
            <Tabs manager={manager} place="top" />
          </nav>
          <ClosingPill secondsLeft={secondsLeft} manager={manager} />
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
      <nav aria-label="Main" data-tabs={manager ? "manager" : "employee"} className={cn("fixed inset-x-0 bottom-0 z-40 grid border-t bg-background px-2 py-1", manager ? "grid-cols-4 lg:hidden" : "grid-cols-3 sm:hidden")}>
        <Tabs manager={manager} place="bottom" />
      </nav>
    </div>
  );
}
