import { z } from "zod";
import { body, handle } from "@/lib/api";
import { createInvoice, invoiceRequest, listInvoices } from "@/lib/invoices";
import { requireManager } from "@/lib/session";

const status = z.enum(["paid", "unpaid"]).optional();

export const GET = handle(async (request) => {
  await requireManager(request);
  const wanted = status.parse(new URL(request.url).searchParams.get("status") ?? undefined);
  const list = await listInvoices(wanted);
  const unpaid = list.filter((invoice) => invoice.status === "unpaid");
  return {
    outstanding: { invoices: unpaid.length, amount: unpaid.reduce((total, i) => total + i.total, 0) },
    invoices: list,
  };
});

export const POST = handle(async (request) => {
  await requireManager(request);
  const invoice = await createInvoice(await body(request, invoiceRequest));
  return Response.json(invoice, { status: 201 });
});
