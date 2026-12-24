import { z } from "zod";
import { ApiError, body, handle } from "@/lib/api";
import { addDays } from "@/lib/dates";
import { addLunch, listLunches, removeLunch } from "@/lib/lunches";
import { requireManager, requireUser } from "@/lib/session";
import { isoDate } from "@/lib/validation";

const filters = z.object({
  from: isoDate,
  to: isoDate,
  userId: z.string().max(100).optional(),
  companyId: z.union([z.literal("none"), z.coerce.number().int().positive()]).optional(),
});

const target = z.object({ date: isoDate, userId: z.string().max(100).optional() });

const query = (request: Request) => Object.fromEntries(new URL(request.url).searchParams);

export const GET = handle(async (request) => {
  await requireManager(request);
  const range = filters.parse(query(request));
  if (range.to < range.from || range.to > addDays(range.from, 366)) {
    throw new ApiError(400, "Choose a period of up to one year.");
  }
  return listLunches(range);
});

export const POST = handle(async (request) => {
  const me = await requireUser(request);
  const { date, userId } = await body(request, target);
  await addLunch(me, userId ?? me.id, date);
});

export const DELETE = handle(async (request) => {
  const me = await requireUser(request);
  const { date, userId } = target.parse(query(request));
  await removeLunch(me, userId ?? me.id, date);
});
