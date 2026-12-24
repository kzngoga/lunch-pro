import { z } from "zod";
import { handle } from "@/lib/api";
import { requireManager } from "@/lib/session";
import { listPeople } from "@/lib/users";

const filters = z.object({
  status: z.enum(["pending", "active", "inactive"]).optional(),
  companyId: z.coerce.number().int().positive().optional(),
  q: z.string().trim().max(100).optional(),
});

export const GET = handle(async (request) => {
  await requireManager(request);
  return listPeople(filters.parse(Object.fromEntries(new URL(request.url).searchParams)));
});
