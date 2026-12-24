import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import type { Invoice } from "./invoices";

// Built in the browser from the invoice the API returns
export type InvoicePdfData = Pick<
  Invoice,
  "number" | "currency" | "businessName" | "paymentDetails" | "payer" | "periodStart" | "periodEnd" | "issuedOn" | "rows" | "total"
>;

const INK = rgb(0.067, 0.067, 0.067);
const CYAN = rgb(0, 0.812, 0.863);
const MUTED = rgb(0.333, 0.349, 0.353);
const LINE = rgb(0.875, 0.898, 0.898);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const [WIDTH, HEIGHT, MARGIN] = [595, 842, 48];
const RIGHT = WIDTH - MARGIN;
const FORK = "M9.5 17H26.5V18.5A8.5 8.5 0 0 1 21 26.4V34.5H36.5A3 3 0 0 1 36.5 40.5H18A3 3 0 0 1 15 37.5V26.4A8.5 8.5 0 0 1 9.5 18.5Z";

const day = (date: string) => `${Number(date.slice(8))} ${MONTHS[Number(date.slice(5, 7)) - 1]}`;
const fullDay = (date: string) => `${day(date)} ${date.slice(0, 4)}`;

// The built-in fonts cannot draw every character
function printable(font: PDFFont, text: string) {
  return Array.from(text.normalize("NFC"), (char) => {
    try {
      font.encodeText(char);
      return char;
    } catch {
      return "?";
    }
  }).join("");
}

function wrap(font: PDFFont, text: string, size: number, width: number) {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    let line = "";
    for (const word of printable(font, paragraph).split(" ")) {
      let next = line ? `${line} ${word}` : word;
      if (line && font.widthOfTextAtSize(next, size) > width) {
        lines.push(line);
        next = word;
      }
      line = next;
    }
    lines.push(line);
  }
  return lines;
}

export async function invoicePdf(invoice: InvoicePdfData) {
  const doc = await PDFDocument.create();
  doc.setTitle(`Invoice ${invoice.number}`);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const money = (amount: number) => `${invoice.currency} ${amount.toLocaleString("en-US")}`;
  let page: PDFPage;
  let y = 0;

  type Style = { size?: number; font?: PDFFont; color?: typeof INK; right?: boolean };
  const text = (value: string, x: number, top: number, { size = 10, font = regular, color = INK, right }: Style = {}) => {
    const clean = printable(font, value);
    page.drawText(clean, { x: right ? x - font.widthOfTextAtSize(clean, size) : x, y: top, size, font, color });
  };
  const rule = (top: number) =>
    page.drawLine({ start: { x: MARGIN, y: top }, end: { x: RIGHT, y: top }, thickness: 0.8, color: LINE });

  const tableHeader = () => {
    const style = { size: 9, color: MUTED };
    text("Name", MARGIN, y, style);
    text("Days", 185, y, style);
    text("Lunches", 400, y, { ...style, right: true });
    text("Price", 460, y, { ...style, right: true });
    text("Amount", RIGHT, y, { ...style, right: true });
    rule(y - 8);
    y -= 26;
  };

  const newPage = () => {
    page = doc.addPage([WIDTH, HEIGHT]);
    text("Lunch Pro · Powered by Imperium Ltd. · imperium.rw", MARGIN, 30, { size: 8, color: MUTED });
    y = HEIGHT - MARGIN;
  };

  newPage();
  const top = y;
  page!.drawRectangle({ x: MARGIN, y: top - 30, width: 30, height: 30, color: CYAN });
  const scale = 30 / 48;
  for (const x of [9.5, 16, 22.5]) {
    page!.drawRectangle({ x: MARGIN + x * scale, y: top - 21 * scale, width: 4 * scale, height: 14 * scale, color: INK });
  }
  page!.drawSvgPath(FORK, { x: MARGIN, y: top, scale, color: INK });
  text("Lunch Pro", MARGIN + 40, top - 21, { size: 15, font: bold });
  text("INVOICE", RIGHT, top - 14, { size: 20, font: bold, right: true });
  text(invoice.number, RIGHT, top - 30, { color: MUTED, right: true });

  y = top - 70;
  text("From", MARGIN, y, { size: 9, color: MUTED });
  text("To", 300, y, { size: 9, color: MUTED });
  text(invoice.businessName || "Coffee shop", MARGIN, y - 16, { size: 12, font: bold });
  text(invoice.payer, 300, y - 16, { size: 12, font: bold });
  y -= 46;
  text(`Period: ${fullDay(invoice.periodStart)} to ${fullDay(invoice.periodEnd)}`, MARGIN, y);
  text(`Issued: ${fullDay(invoice.issuedOn)}`, 300, y);
  y -= 34;
  tableHeader();

  for (const row of invoice.rows) {
    const names = wrap(bold, row.name, 10, 125);
    const days = wrap(regular, row.dates.map(day).join(", "), 10, 165);
    const height = Math.max(names.length, days.length) * 13 + 12;
    if (y - height < 90) {
      newPage();
      tableHeader();
    }
    names.forEach((line, i) => text(line, MARGIN, y - i * 13, { font: bold }));
    days.forEach((line, i) => text(line, 185, y - i * 13));
    text(String(row.lunches), 400, y, { right: true });
    text(row.price.toLocaleString("en-US"), 460, y, { right: true });
    text(money(row.amount), RIGHT, y, { right: true });
    rule(y - height + 17);
    y -= height;
  }

  const notes = invoice.paymentDetails ? wrap(regular, invoice.paymentDetails, 10, RIGHT - MARGIN) : [];
  if (y - 60 - notes.length * 14 < 60) newPage();
  y -= 8;
  text("Total", 300, y, { size: 13, font: bold });
  text(money(invoice.total), RIGHT, y, { size: 15, font: bold, right: true });
  if (notes.length) {
    y -= 40;
    text("How to pay", MARGIN, y, { size: 9, color: MUTED });
    notes.forEach((line, i) => text(line, MARGIN, y - 16 - i * 14));
  }
  return doc.save();
}
