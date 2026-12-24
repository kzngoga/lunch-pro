import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Countdown } from "./countdown";
import { Logo } from "./logo";

const employeeTabs = [
  { href: "/", label: "Lunch" },
  { href: "/lunches", label: "My lunches" },
  { href: "/account", label: "Account" },
];

const managerTabs = [
  { href: "/", label: "Today" },
  { href: "/history", label: "History" },
  { href: "/people", label: "People" },
  { href: "/companies", label: "Companies" },
  { href: "/invoices", label: "Invoices" },
  { href: "/settings", label: "Settings" },
  { href: "/my-lunch", label: "My lunch" },
  { href: "/account", label: "Account" },
];

// Phones show fewer tabs and keep the rest under More
const managerPhoneTabs = [
  ...managerTabs.filter(({ href }) => ["/", "/history", "/invoices"].includes(href)),
  { href: "/more", label: "More" },
];

type Props = { active: string; manager?: boolean; secondsLeft?: number | null; children: ReactNode };

export function AppShell({ active, manager, secondsLeft, children }: Props) {
  const wide = manager ? managerTabs : employeeTabs;
  const phone = manager ? managerPhoneTabs : employeeTabs;
  const phoneActive = phone.some((tab) => tab.href === active) ? active : "/more";
  const links = (tabs: typeof employeeTabs, selected: string, idle: string, current: string) =>
    tabs.map(({ href, label }) => (
      <Link
        key={href}
        href={href}
        aria-current={href === selected ? "page" : undefined}
        className={cn("flex min-h-12 items-center justify-center rounded-lg px-2.5 text-[15px] whitespace-nowrap", href === selected ? current : idle)}
      >
        {label}
      </Link>
    ));

  return (
    <div className="flex flex-1 flex-col">
      <header className="bg-foreground text-background">
        <div className="mx-auto flex min-h-16 w-full max-w-5xl items-center gap-4 px-4">
          <Logo />
          <nav aria-label="Main" className={cn("hidden gap-1", manager ? "lg:flex" : "ml-4 sm:flex")}>
            {links(wide, active, "", "bg-primary font-bold text-primary-foreground")}
          </nav>
          {Boolean(secondsLeft) && (
            <span className="ml-auto rounded-lg bg-highlight px-3 py-2 text-sm font-semibold whitespace-nowrap text-foreground tabular-nums max-[359px]:px-2 max-[359px]:text-xs">
              Closes in <Countdown seconds={secondsLeft!} />
            </span>
          )}
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
      <nav aria-label="Main" className={cn("sticky bottom-0 grid border-t bg-background px-2 py-1", manager ? "grid-cols-4 lg:hidden" : "grid-cols-3 sm:hidden")}>
        {links(phone, phoneActive, "text-muted-foreground", "font-bold text-link")}
      </nav>
    </div>
  );
}
