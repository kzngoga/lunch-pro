import { handle } from "@/lib/api";
import { listUnbilled } from "@/lib/invoices";
import { requireManager } from "@/lib/session";

export const GET = handle(async (request) => {
  await requireManager(request);
  return listUnbilled();
});
