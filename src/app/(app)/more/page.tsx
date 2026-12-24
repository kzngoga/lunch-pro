import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { LogoutButton } from "@/components/logout-button";
import { dayStatus } from "@/lib/lunches";
import { requireManagerViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "More · Lunch Pro" };

const links = [
  { href: "/people", title: "People", detail: "Approve and edit accounts" },
  { href: "/companies", title: "Companies", detail: "Who pays, and how often" },
  { href: "/settings", title: "Settings", detail: "Price, closing time, invoices" },
  { href: "/my-lunch", title: "My lunch", detail: "Sign up or cancel your own" },
  { href: "/account", title: "Account", detail: "Your details and password" },
];

export default async function MorePage() {
  await requireManagerViewer();
  const day = await dayStatus();
  return (
    <AppShell active="/more" manager secondsLeft={day.open ? day.secondsLeft : null}>
      <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
        <h1 className="text-3xl font-extrabold">More</h1>
        <ul className="flex flex-col divide-y rounded-2xl border">
          {links.map(({ href, title, detail }) => (
            <li key={href}>
              <Link href={href} className="block px-4 py-3">
                <span className="block font-semibold">{title}</span>
                <span className="text-sm text-muted-foreground">{detail}</span>
              </Link>
            </li>
          ))}
        </ul>
        <LogoutButton />
      </div>
    </AppShell>
  );
}
