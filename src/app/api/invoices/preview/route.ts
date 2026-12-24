import { handle } from "@/lib/api";
import { invoiceRequest, previewInvoice } from "@/lib/invoices";
import { requireManager } from "@/lib/session";

export const GET = handle(async (request) => {
  await requireManager(request);
  return previewInvoice(invoiceRequest.parse(Object.fromEntries(new URL(request.url).searchParams)));
});
