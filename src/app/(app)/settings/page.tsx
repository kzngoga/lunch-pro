import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { longDate, money } from "@/lib/format";
import { dayStatus, loadSettingsWithPrices } from "@/lib/lunches";
import { requireManagerViewer } from "@/lib/viewer";
import { SettingsForm } from "./form";

export const metadata: Metadata = { title: "Settings · Lunch Pro" };

export default async function SettingsPage() {
  await requireManagerViewer();
  const day = await dayStatus();
  const settings = await loadSettingsWithPrices();
  const current = settings.prices.find((p) => p.effectiveFrom <= day.today) ?? settings.prices.at(-1);
  const coming = settings.prices.filter((p) => p.effectiveFrom > day.today).reverse();
  return (
    <AppShell active="/settings" manager secondsLeft={day.open ? day.secondsLeft : null}>
      <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
        <div>
          <h1 className="text-3xl font-extrabold">Settings</h1>
          <p className="text-muted-foreground">These apply to everyone who takes lunch.</p>
        </div>
        {coming.map((p) => (
          <p key={p.effectiveFrom} className="rounded-xl bg-primary/15 px-4 py-3">From {longDate(p.effectiveFrom)}: {money(settings.currency, p.amount)}</p>
        ))}
        <SettingsForm
          today={day.today}
          amount={current?.amount ?? null}
          currency={settings.currency}
          closingTime={settings.closingTime}
          lunchDays={settings.lunchDays}
          businessName={settings.businessName}
          paymentDetails={settings.paymentDetails}
        />
      </div>
    </AppShell>
  );
}
