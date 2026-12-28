import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, today, weekday } from "../src/lib/dates";
import { client } from "./client";

test("lunches", async (t) => {
  const manager = client();
  const person = client();
  const day = today("Africa/Kigali");
  const tomorrow = addDays(day, 1);
  const yesterday = addDays(day, -1);
  const month = day.slice(0, 7);
  let companyId = 0;
  let personId = "";

  const closeAt = (closingTime: string) => manager("PUT", "/api/today/closing", { closingTime });
  const dayList = async (date = day) => (await manager("GET", `/api/lunches/day?date=${date}`)).body;

  await t.test("setup", async () => {
    await manager("POST", "/api/auth/sign-in/email", {
      phone: process.env.MANAGER_PHONE, password: process.env.MANAGER_PASSWORD,
    });
    assert.equal((await manager("PATCH", "/api/settings", { lunchDays: [1, 2, 3, 4, 5, 6, 7] })).status, 200);
    const company = await manager("POST", "/api/companies", {
      name: "Baobab", payPeriod: "monthly",
    });
    companyId = company.body.id;
    await person("POST", "/api/auth/sign-up/email", {
      name: "Amina", phone: "0700000003", password: "password-123", companyId,
    });
    personId = (await person("GET", "/api/me")).body.id;
    assert.equal((await person("GET", "/api/today")).status, 403);
    await manager("POST", `/api/users/${personId}/approve`, { companyId, billedTo: "company" });
  });

  await t.test("sign up and cancel before closing", async () => {
    await closeAt("23:59");
    assert.equal((await person("POST", "/api/lunches", { date: day })).status, 200);
    assert.equal((await person("POST", "/api/lunches", { date: day })).status, 200);
    assert.equal((await person("GET", "/api/today")).body.signedUp, true);
    assert.equal((await dayList()).total, 1);
    assert.equal((await person("DELETE", `/api/lunches?date=${day}`)).status, 200);
    assert.equal((await dayList()).total, 0);
  });

  await t.test("after closing only a manager can change today", async () => {
    await closeAt("00:00");
    const status = (await person("GET", "/api/today")).body;
    assert.equal(status.open, false);
    assert.equal(status.secondsLeft, 0);
    assert.equal((await person("POST", "/api/lunches", { date: day })).status, 409);
    assert.equal((await manager("POST", "/api/lunches", { date: day, userId: personId })).status, 200);
    assert.equal((await person("DELETE", `/api/lunches?date=${day}`)).status, 409);
    const list = await dayList();
    assert.equal(list.people[0].addedByManager, true);
    assert.deepEqual(list.companies, [{ name: "Baobab", count: 1 }]);
  });

  await t.test("today's time can be reset to the usual one", async () => {
    const reset = await manager("DELETE", "/api/today/closing");
    assert.equal(reset.body.closingTime, reset.body.usualClosingTime);
    assert.equal((await person("PUT", "/api/today/closing", { closingTime: "12:00" })).status, 403);
  });

  await t.test("days ahead, past days and other people", async () => {
    assert.equal((await person("POST", "/api/lunches", { date: tomorrow })).status, 200);
    assert.equal((await person("POST", "/api/lunches", { date: yesterday })).status, 409);
    assert.equal((await person("POST", "/api/lunches", { date: addDays(day, 60) })).status, 409);
    const me = (await manager("GET", "/api/me")).body;
    assert.equal((await person("POST", "/api/lunches", { date: tomorrow, userId: me.id })).status, 403);
    assert.equal((await person("GET", `/api/lunches?from=${day}&to=${tomorrow}`)).status, 403);
    assert.equal((await manager("POST", "/api/lunches", { date: yesterday, userId: personId })).status, 200);
  });

  await t.test("closed weekdays", async () => {
    const others = [1, 2, 3, 4, 5, 6, 7].filter((d) => d !== weekday(tomorrow));
    await manager("PATCH", "/api/settings", { lunchDays: others });
    assert.equal((await person("DELETE", `/api/lunches?date=${tomorrow}`)).status, 409);
    await manager("PATCH", "/api/settings", { lunchDays: [1, 2, 3, 4, 5, 6, 7] });
  });

  await t.test("a new price applies from its date only", async () => {
    await manager("PATCH", "/api/settings", { price: { amount: 4000, effectiveFrom: tomorrow } });
    const rows = (await manager("GET", `/api/lunches?from=${yesterday}&to=${tomorrow}&companyId=${companyId}`)).body;
    assert.deepEqual(rows.map((r: { price: number }) => r.price), [3000, 3000, 4000]);
  });

  await t.test("a new company pays from today only", async () => {
    const other = (await manager("POST", "/api/companies", { name: "Acacia", payPeriod: "monthly" })).body.id;
    const move = (to: number | null) => person("PATCH", "/api/me", { name: "Amina", phone: "0700000003", companyId: to });
    const payers = async () => (await manager("GET", `/api/lunches?from=${yesterday}&to=${tomorrow}`)).body.map((r: { companyId: number | null }) => r.companyId);
    assert.equal((await move(9999)).status, 400);
    assert.equal((await move(other)).status, 200);
    assert.deepEqual(await payers(), [companyId, other, other]);
    assert.equal((await move(null)).status, 200);
    assert.equal((await person("GET", "/api/me")).body.billedTo, "self");
    assert.equal((await move(companyId)).status, 200);
    assert.equal((await person("GET", "/api/me")).body.billedTo, "company");
    assert.deepEqual(await payers(), [companyId, companyId, companyId]);
  });

  await t.test("own lunches and what is owed", async () => {
    assert.equal((await person("GET", `/api/me/lunches?month=${month}`)).body.unbilled.amount, 0);
    await manager("PATCH", `/api/users/${personId}`, { billedTo: "self" });
    const mine = (await person("GET", "/api/me/lunches")).body;
    assert.deepEqual(mine.unbilled, { lunches: 2, amount: 7000 });
  });

  await t.test("leaving cancels coming lunches but keeps past ones", async () => {
    await manager("PATCH", `/api/users/${personId}`, { status: "inactive" });
    assert.equal((await dayList(tomorrow)).total, 0);
    assert.equal((await dayList(day)).total, 1);
    assert.equal((await dayList(yesterday)).total, 1);
  });
});
