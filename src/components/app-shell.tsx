import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Countdown } from "./countdown";
import { Logo } from "./logo";

const tabs = [
  { href: "/", label: "Lunch" },
  { href: "/lunches", label: "My lunches" },
  { href: "/account", label: "Account" },
] as const;

type Props = { active: (typeof tabs)[number]["href"]; secondsLeft?: number | null; children: ReactNode };

export function AppShell({ active, secondsLeft, children }: Props) {
  const links = (idle: string, current: string) =>
    tabs.map(({ href, label }) => (
      <Link
        key={href}
        href={href}
        aria-current={href === active ? "page" : undefined}
        className={cn("flex min-h-12 items-center justify-center rounded-lg px-3 text-[15px]", href === active ? current : idle)}
      >
        {label}
      </Link>
    ));

  return (
    <div className="flex flex-1 flex-col">
      <header className="bg-foreground text-background">
        <div className="mx-auto flex min-h-16 w-full max-w-5xl items-center gap-4 px-4">
          <Logo />
          <nav aria-label="Main" className="ml-4 hidden gap-1 sm:flex">
            {links("", "bg-primary font-bold text-primary-foreground")}
          </nav>
          {Boolean(secondsLeft) && (
            <span className="ml-auto rounded-lg bg-highlight px-3 py-2 text-sm font-semibold text-foreground tabular-nums">
              Closes in <Countdown seconds={secondsLeft!} />
            </span>
          )}
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
      <nav aria-label="Main" className="sticky bottom-0 grid grid-cols-3 border-t bg-background px-2 py-1 sm:hidden">
        {links("text-muted-foreground", "font-bold text-link")}
      </nav>
    </div>
  );
}
