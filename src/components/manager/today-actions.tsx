"use client";

import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, useState, useTransition } from "react";
import { BigButton, ErrorText, Field } from "@/components/form";
import { Modal } from "@/components/modal";
import { send } from "@/lib/client-api";
import { toSeconds } from "@/lib/dates";

export function RemoveLunch({ date, userId, name }: { date: string; userId: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [removed, showRemoved] = useOptimistic(false);
  return (
    <button
      type="button"
      disabled={busy || removed}
      aria-label={`Remove ${name}`}
      className="min-h-11 cursor-pointer rounded-lg px-3 font-semibold text-link disabled:opacity-60"
      onClick={async () => {
        if (!window.confirm(`Remove ${name} from this lunch?`)) return;
        setBusy(true);
        const { error } = await send("DELETE", `/api/lunches?date=${date}&userId=${userId}`);
        if (error) window.alert(error);
        startTransition(() => {
          if (!error) showRemoved(true);
          router.refresh();
        });
        setBusy(false);
      }}
    >
      {removed ? "Removed" : busy ? "Removing…" : "Remove"}
    </button>
  );
}

type Candidate = { id: string; name: string; companyName: string | null; added: boolean };

export function AddPerson({ date, title, people }: { date: string; title: string; people: Candidate[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState<string[]>([]);
  const [added, showAdded] = useOptimistic<string[], string>([], (ids, id) => [...ids, id]);
  const [error, setError] = useState<string | null>(null);
  const found = people.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()));

  async function add(userId: string) {
    setAdding((ids) => [...ids, userId]);
    const result = await send("POST", "/api/lunches", { date, userId });
    setError(result.error);
    startTransition(() => {
      if (!result.error) showAdded(userId);
      router.refresh();
    });
    setAdding((ids) => ids.filter((id) => id !== userId));
  }

  return (
    <Modal trigger="Add a person" title={title} className="min-h-12 rounded-xl bg-primary px-5 font-bold text-primary-foreground">
      {(close) => (
        <>
          <Field id="search" label="Search for a person" type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
          {error && <ErrorText>{error}</ErrorText>}
          <ul className="flex max-h-72 flex-col divide-y overflow-y-auto">
            {found.map((person) => (
              <li key={person.id} className="flex min-h-14 shrink-0 items-center justify-between gap-3 py-2">
                <span><span className="block font-semibold">{person.name}</span><span className="text-sm text-muted-foreground">{person.companyName ?? "No company"}</span></span>
                {person.added || added.includes(person.id) ? <span className="text-sm text-muted-foreground">Already in</span> : (
                  <button type="button" onClick={() => add(person.id)} disabled={adding.includes(person.id)} className="min-h-11 cursor-pointer rounded-xl border px-4 font-semibold disabled:opacity-60">
                    {adding.includes(person.id) ? "Adding…" : "Add"}
                  </button>
                )}
              </li>
            ))}
            {!found.length && <li className="py-3 text-muted-foreground">No one found.</li>}
          </ul>
          <BigButton variant="outline" onClick={close}>Done</BigButton>
        </>
      )}
    </Modal>
  );
}

const asTime = (seconds: number) => `${String(Math.floor(seconds / 3600)).padStart(2, "0")}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}`;

const duration = (minutes: number) => [minutes >= 60 && `${Math.floor(minutes / 60)} h`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(" ");

function ClosingForm({ current, usual, onSaved }: { current: string; usual: string; onSaved: () => void }) {
  const [time, setTime] = useState(current);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const shift = (minutes: number) => setTime((t) => asTime(Math.min(86_340, Math.max(0, toSeconds(t || usual) + minutes * 60))));
  const difference = Math.round((toSeconds(time || usual) - toSeconds(usual)) / 60);

  async function save(method: "PUT" | "DELETE") {
    setBusy(true);
    const result = await send(method, "/api/today/closing", method === "PUT" ? { closingTime: time } : undefined);
    setBusy(false);
    if (result.error) return setError(result.error);
    onSaved();
  }

  return (
    <>
      <p className="text-center">
        Sign-up closes at <strong className="block text-4xl tabular-nums">{time || "--:--"}</strong>
        <span className="text-sm text-muted-foreground">{difference === 0 ? "The usual time" : `${duration(Math.abs(difference))} ${difference > 0 ? "later" : "earlier"} than usual`}</span>
      </p>
      <div className="grid grid-cols-4 gap-2">
        {[-30, -15, 15, 30].map((minutes) => (
          <button key={minutes} type="button" onClick={() => shift(minutes)} className="min-h-12 cursor-pointer rounded-xl border font-semibold">
            {minutes > 0 ? `+${minutes}` : `−${-minutes}`} min
          </button>
        ))}
      </div>
      <Field id="closingTime" label="Or set your own time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      <p className="text-sm text-muted-foreground">This is for today only. Tomorrow, sign-up closes at {usual} again.</p>
      {error && <ErrorText>{error}</ErrorText>}
      <BigButton disabled={busy || !time} onClick={() => save("PUT")}>Save for today</BigButton>
      {current !== usual && <BigButton variant="outline" disabled={busy} onClick={() => save("DELETE")}>Back to {usual}</BigButton>}
    </>
  );
}

export function ChangeClosing({ current, usual }: { current: string; usual: string }) {
  const router = useRouter();
  const [updating, startUpdate] = useTransition();
  return (
    <Modal trigger="Change closing time" busy={updating} title="Change today’s closing time" className="min-h-12 rounded-xl border bg-background px-5 font-semibold text-foreground">
      {(close) => <ClosingForm current={current} usual={usual} onSaved={() => { close(); startUpdate(() => router.refresh()); }} />}
    </Modal>
  );
}
