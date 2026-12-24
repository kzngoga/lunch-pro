import { handle } from "@/lib/api";
import { countByCompany, dayStatus, listLunches } from "@/lib/lunches";
import { requireManager } from "@/lib/session";
import { isoDate } from "@/lib/validation";

export const GET = handle(async (request) => {
  await requireManager(request);
  const date = new URL(request.url).searchParams.get("date");
  const status = await dayStatus(date ? isoDate.parse(date) : undefined);
  const people = await listLunches({ from: status.date, to: status.date });
  return {
    ...status,
    total: people.length,
    companies: countByCompany(people),
    people,
  };
});
