import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { test } from "node:test";
import { addDays, today } from "../src/lib/dates";
import { invoicePdf } from "../src/lib/invoice-pdf";
import { client } from "./client";

test("invoices", async (t) => {
  const manager = client();
  const worker = client();
  const solo = client();
  const day = today("Africa/Kigali");
  const from = addDays(day, -3);
  const past = [from, addDays(day, -2), addDays(day, -1)];
  let companyId = 0;
  let workerId = "";
  let soloId = "";
  let invoiceId = 0;

  const signUp = async (who: ReturnType<typeof client>, name: string, company: number | null) => {
    await who("POST", "/api/auth/sign-up/email", {
      name, email: `${name.normalize("NFD").replace(/[^A-Za-z]/g, "").toLowerCase()}@example.test`, password: "password-123", companyId: company,
    });
    const id = (await who("GET", "/api/me")).body.id;
    const billedTo = company === null ? "self" : "company";
    await manager("POST", `/api/users/${id}/approve`, { companyId: company, billedTo });
    return id;
  };

  await t.test("setup", async () => {
    await manager("POST", "/api/auth/sign-in/email", {
      email: process.env.MANAGER_EMAIL, password: process.env.MANAGER_PASSWORD,
    });
    await manager("PATCH", "/api/settings", { businessName: "Test Coffee", paymentDetails: "Pay at the counter." });
    const company = await manager("POST", "/api/companies", {
      name: "Kite", invoiceEmail: "billing@kite.example", payPeriod: "weekly",
    });
    companyId = company.body.id;
    workerId = await signUp(worker, "Hanna", companyId);
    soloId = await signUp(solo, "Joël", null);
    for (const date of past) await manager("POST", "/api/lunches", { date, userId: workerId });
    await manager("POST", "/api/lunches", { date: from, userId: soloId });
  });

  await t.test("preview lists only what the company pays", async () => {
    const preview = await manager("GET", `/api/invoices/preview?companyId=${companyId}&from=${from}&to=${past[2]}`);
    assert.equal(preview.body.total, 9000);
    assert.deepEqual(preview.body.rows.map((r: { name: string; lunches: number }) => [r.name, r.lunches]), [["Hanna", 3]]);
    assert.equal((await worker("GET", "/api/invoices")).status, 403);
  });

  await t.test("periods that can still change are refused", async () => {
    const future = { companyId, from, to: addDays(day, 1) };
    assert.equal((await manager("POST", "/api/invoices", future)).status, 400);
    await manager("PUT", "/api/today/closing", { closingTime: "23:59" });
    assert.equal((await manager("POST", "/api/invoices", { companyId, from, to: day })).status, 409);
    assert.equal((await manager("POST", "/api/invoices", { from, to: day })).status, 400);
    await manager("DELETE", "/api/today/closing");
  });

  await t.test("a lunch is billed once and then locked", async () => {
    const data = { companyId, from, to: past[2] };
    const created = await manager("POST", "/api/invoices", data);
    assert.equal(created.status, 201);
    assert.equal(created.body.total, 9000);
    invoiceId = created.body.id;
    assert.equal((await manager("POST", "/api/invoices", data)).status, 400);
    assert.equal((await manager("DELETE", `/api/lunches?date=${from}&userId=${workerId}`)).status, 409);
    await manager("PATCH", `/api/settings`, { price: { amount: 5000, effectiveFrom: day } });
    const detail = await manager("GET", `/api/invoices/${invoiceId}`);
    assert.equal(detail.body.total, 9000);
    assert.equal(detail.body.payer, "Kite");
    assert.equal(detail.body.lunches, 3);
  });

  await t.test("PDF is built from the invoice details", async () => {
    const detail = await manager("GET", `/api/invoices/${invoiceId}`);
    const file = Buffer.from(await invoicePdf(detail.body));
    assert.equal(file.subarray(0, 4).toString(), "%PDF");
    if (process.env.PDF_OUT) writeFileSync(process.env.PDF_OUT, file);
  });

  await t.test("paid, unpaid and cancelling", async () => {
    assert.equal((await manager("GET", "/api/invoices")).body.outstanding.amount, 9000);
    await manager("PATCH", `/api/invoices/${invoiceId}`, { status: "paid" });
    assert.equal((await manager("GET", "/api/invoices")).body.outstanding.amount, 0);
    assert.equal((await manager("DELETE", `/api/invoices/${invoiceId}`)).status, 409);
    await manager("PATCH", `/api/invoices/${invoiceId}`, { status: "unpaid" });
    assert.equal((await manager("DELETE", `/api/invoices/${invoiceId}`)).status, 200);
    const unbilled = (await manager("GET", "/api/invoices/unbilled")).body;
    assert.equal(unbilled.find((r: { name: string }) => r.name === "Kite").amount, 9000);
  });

  await t.test("a self-paying person sees their bill", async () => {
    const bill = await manager("POST", "/api/invoices", { userId: soloId, from, to: past[2] });
    assert.equal(bill.status, 201);
    const mine = (await solo("GET", "/api/me/lunches")).body;
    assert.equal(mine.unpaidBills, 3000);
    assert.equal(mine.unbilled.amount, 0);
  });
});
