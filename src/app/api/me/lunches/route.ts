import { z } from "zod";
import { handle } from "@/lib/api";
import { dayStatus } from "@/lib/lunches";
import { myMonth } from "@/lib/my-lunches";
import { requireUser } from "@/lib/session";

const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Enter a month such as 2027-01.");

export const GET = handle(async (request) => {
  const me = await requireUser(request);
  const { today } = await dayStatus();
  return myMonth(me.id, month.parse(new URL(request.url).searchParams.get("month") ?? today.slice(0, 7)));
});
