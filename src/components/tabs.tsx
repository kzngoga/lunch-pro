"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { send } from "@/lib/client-api";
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
    <Link key={href} href={href} prefetch aria-current={href === active ? "page" : undefined} className={cn("flex rounded-lg", !top && "text-muted-foreground")}>
      <TabLabel label={label} on={href === active} className={top ? "bg-primary font-bold text-primary-foreground" : "font-bold text-link"} />
    </Link>
  ));
}

let renewedAt = 0;

// Only a request from the browser can extend the login, so this asks once a day
async function renewLogin() {
  if (Date.now() - renewedAt < 86_400_000) return;
  renewedAt = Date.now();
  const { error } = await send("GET", "/api/auth/get-session");
  if (error) renewedAt = 0;
}

// Menu pages open from memory, then this updates them if they are old
export function KeepFresh() {
  const pathname = usePathname();
  const router = useRouter();
  const loadedAt = useRef(0);

  useEffect(() => {
    void renewLogin();
    const refreshIfOld = () => {
      void renewLogin();
      if (document.hidden || Date.now() - loadedAt.current < 15_000) return;
      loadedAt.current = Date.now();
      router.refresh();
    };
    if (loadedAt.current) refreshIfOld();
    else loadedAt.current = Date.now();
    document.addEventListener("visibilitychange", refreshIfOld);
    return () => document.removeEventListener("visibilitychange", refreshIfOld);
  }, [pathname, router]);

  return null;
}

export function ClosingPill({ secondsLeft, manager }: { secondsLeft: number | null; manager: boolean }) {
  const pathname = usePathname();

  // The employee home already shows a large countdown
  if (!secondsLeft || (!manager && pathname === "/")) return null;
  return (
    <span className="ml-auto rounded-lg bg-highlight px-3 py-2 text-sm font-semibold whitespace-nowrap text-foreground tabular-nums max-[359px]:px-2 max-[359px]:text-xs">
      Closes in <Countdown seconds={secondsLeft} />
    </span>
  );
}
