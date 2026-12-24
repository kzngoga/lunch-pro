import type { InvoicePdfData } from "./invoice-pdf";

export async function downloadInvoice(invoice: InvoicePdfData) {
  // Loaded on demand to keep pages light
  const { invoicePdf } = await import("./invoice-pdf");
  const file = new Blob([new Uint8Array(await invoicePdf(invoice))], { type: "application/pdf" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = `invoice-${invoice.number}.pdf`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
