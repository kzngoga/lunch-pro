"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, Form } from "@/components/form";
import { send } from "@/lib/client-api";

type Props = {
  today: string;
  amount: number | null;
  currency: string;
  closingTime: string;
  lunchDays: number[];
  businessName: string;
  paymentDetails: string;
};

const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function SettingsForm({ today, amount, currency, closingTime, lunchDays, businessName, paymentDetails }: Props) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  return (
    <Form
      submit="Save changes"
      onSubmit={async (values) => {
        setSaved(false);
        const price = Number(values.price);
        const { error } = await send("PATCH", "/api/settings", {
          closingTime: values.closingTime,
          lunchDays: dayNames.flatMap((_, i) => (values[`day${i + 1}`] ? [i + 1] : [])),
          businessName: values.businessName,
          paymentDetails: values.paymentDetails,
          ...(price !== amount ? { price: { amount: price, effectiveFrom: values.effectiveFrom } } : {}),
        });
        if (!error) {
          setSaved(true);
          router.refresh();
        }
        return error;
      }}
    >
      <h2 className="text-lg font-bold">Lunch price</h2>
      <Field id="price" label={`Price per lunch (${currency})`} type="number" inputMode="numeric" min={1} step={1} defaultValue={amount ?? ""} required />
      <Field id="effectiveFrom" label="New price starts on" type="date" min={today} defaultValue={today} required hint="Earlier lunches keep the old price." />
      <h2 className="pt-2 text-lg font-bold">Daily sign-up</h2>
      <Field id="closingTime" label="Sign-up closes at" type="time" defaultValue={closingTime} required hint="After this, only a manager can add or remove someone. To change one day, use Today." />
      <fieldset>
        <legend className="mb-1.5 text-[15px] font-semibold">Days with lunch</legend>
        <div className="grid grid-cols-7 gap-1">
          {dayNames.map((name, i) => (
            <label key={name} className="flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border text-sm has-checked:border-ring has-checked:bg-primary/15">
              <input type="checkbox" name={`day${i + 1}`} defaultChecked={lunchDays.includes(i + 1)} className="size-4 accent-link" />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
      <h2 className="pt-2 text-lg font-bold">Invoices</h2>
      <Field id="businessName" label="Coffee shop name on invoices" defaultValue={businessName} maxLength={200} />
      <label htmlFor="paymentDetails" className="flex flex-col gap-1.5 text-[15px] font-semibold">
        How to pay
        <textarea id="paymentDetails" name="paymentDetails" rows={4} maxLength={1000} defaultValue={paymentDetails} className="rounded-xl border border-input p-3 text-base font-normal" />
      </label>
      {saved && <p role="status" className="font-medium text-link">Saved.</p>}
    </Form>
  );
}
