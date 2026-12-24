import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { invoices } from "@/db/schema";
import { ApiError, body, handle, numericId } from "@/lib/api";
import { getInvoice } from "@/lib/invoices";
import { requireManager } from "@/lib/session";

type Context = RouteContext<"/api/invoices/[id]">;

export const GET = handle(async (request, context: Context) => {
  await requireManager(request);
  return getInvoice(numericId((await context.params).id));
});

const input = z.object({ status: z.enum(["paid", "unpaid"]) });

export const PATCH = handle(async (request, context: Context) => {
  await requireManager(request);
  const id = numericId((await context.params).id);
  const { status } = await body(request, input);
  const [invoice] = await getDb().update(invoices)
    .set({ status, paidAt: status === "paid" ? new Date() : null })
    .where(eq(invoices.id, id)).returning();
  if (!invoice) throw new ApiError(404, "Invoice not found.");
  return invoice;
});

// Cancels a mistaken invoice and frees its lunches
export const DELETE = handle(async (request, context: Context) => {
  await requireManager(request);
  const id = numericId((await context.params).id);
  const removed = await getDb().delete(invoices)
    .where(and(eq(invoices.id, id), eq(invoices.status, "unpaid"))).returning({ id: invoices.id });
  if (!removed.length) throw new ApiError(409, "Only an unpaid invoice can be cancelled.");
});
