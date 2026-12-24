"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { Countdown } from "./countdown";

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

function TabLabel({ label, on, className }: { label: string; on: boolean; className: string }) {
  // Highlights the tapped tab before its page arrives
  const { pending } = useLinkStatus();
  return (
    <span data-pending={pending || undefined} className={cn("flex min-h-12 w-full items-center justify-center rounded-lg px-2.5 text-[15px] whitespace-nowrap", (on || pending) && className, pending && "animate-pulse")}>
      {label}
    </span>
  );
}

export function Tabs({ manager, place }: { manager: boolean; place: "top" | "bottom" }) {
  const pathname = usePathname();
  const top = place === "top";
  const tabs = !manager ? employeeTabs : top ? managerTabs : managerPhoneTabs;
  const section = manager && pathname === "/lunches" ? "/my-lunch" : `/${pathname.split("/")[1]}`;
  const active = tabs.some(({ href }) => href === section) ? section : "/more";
  return tabs.map(({ href, label }) => (
    <Link key={href} href={href} aria-current={href === active ? "page" : undefined} className={cn("flex rounded-lg", !top && "text-muted-foreground")}>
      <TabLabel label={label} on={href === active} className={top ? "bg-primary font-bold text-primary-foreground" : "font-bold text-link"} />
    </Link>
  ));
}

export function ClosingPill({ secondsLeft, manager }: { secondsLeft: number | null; manager: boolean }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Phones keep tabs open for days, so refresh after a long break
    let hiddenAt = 0;
    const onChange = () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt > 300_000) router.refresh();
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [router]);

  // The employee home already shows a large countdown
  if (!secondsLeft || (!manager && pathname === "/")) return null;
  return (
    <span className="ml-auto rounded-lg bg-highlight px-3 py-2 text-sm font-semibold whitespace-nowrap text-foreground tabular-nums max-[359px]:px-2 max-[359px]:text-xs">
      Closes in <Countdown seconds={secondsLeft} />
    </span>
  );
}
