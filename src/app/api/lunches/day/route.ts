import { handle } from "@/lib/api";
import { dayStatus, listLunches } from "@/lib/lunches";
import { requireManager } from "@/lib/session";
import { isoDate } from "@/lib/validation";

export const GET = handle(async (request) => {
  await requireManager(request);
  const date = new URL(request.url).searchParams.get("date");
  const status = await dayStatus(date ? isoDate.parse(date) : undefined);
  const people = await listLunches({ from: status.date, to: status.date });
  const counts = new Map<string, number>();
  for (const { companyName } of people) {
    const name = companyName ?? "No company";
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return {
    ...status,
    total: people.length,
    companies: [...counts].map(([name, count]) => ({ name, count })),
    people,
  };
});
