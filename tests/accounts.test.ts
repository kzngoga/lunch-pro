import assert from "node:assert/strict";
import { test } from "node:test";
import { client } from "./client";

test("accounts and people", async (t) => {
  const manager = client();
  const person = client();
  const stranger = client();
  const phone = "0700 000 002";
  let companyId = 0;
  let personId = "";
  let managerId = "";

  await t.test("manager logs in and saves a recovery code", async () => {
    const login = await manager("POST", "/api/auth/sign-in/email", {
      phone: process.env.MANAGER_PHONE, password: process.env.MANAGER_PASSWORD,
    });
    assert.equal(login.status, 200);
    const me = await manager("GET", "/api/me");
    assert.equal(me.body.role, "manager");
    assert.equal(me.body.needsRecoveryCode, true);
    managerId = me.body.id;
    assert.equal((await manager("POST", "/api/me/recovery-code", {})).status, 200);
    assert.equal((await manager("POST", "/api/me/recovery-code", {})).status, 400);
  });

  await t.test("companies", async () => {
    const data = { name: "Northline", payPeriod: "weekly" };
    assert.equal((await stranger("POST", "/api/companies", data)).status, 401);
    const created = await manager("POST", "/api/companies", data);
    assert.equal(created.status, 201);
    companyId = created.body.id;
    assert.equal((await manager("POST", "/api/companies", data)).status, 409);
    const open = await stranger("GET", "/api/companies");
    assert.deepEqual(Object.keys(open.body[0]), ["id", "name"]);
  });

  await t.test("sign up starts pending and cannot choose a role", async () => {
    const data = { name: "Grace", phone, password: "password-123", companyId };
    const attempt = await stranger("POST", "/api/auth/sign-up/email", { ...data, role: "manager" });
    assert.equal(attempt.status, 400);
    assert.equal((await person("POST", "/api/auth/sign-up/email", data)).status, 200);
    const me = await person("GET", "/api/me");
    assert.equal(me.body.status, "pending");
    assert.equal(me.body.role, "employee");
    assert.equal(me.body.billedTo, "company");
    assert.equal(me.body.phone, "+250700000002");
    personId = me.body.id;
    assert.equal((await person("GET", "/api/users")).status, 403);
  });

  await t.test("blocked auth endpoints", async () => {
    assert.equal((await person("POST", "/api/auth/update-user", { companyId: null })).status, 404);
    assert.equal((await person("POST", "/api/auth/change-password", {})).status, 404);
  });

  await t.test("other sites cannot act for a manager", async () => {
    const result = await manager("POST", `/api/users/${personId}/approve`, {}, "https://evil.example");
    assert.equal(result.status, 403);
  });

  await t.test("approval", async () => {
    const found = await manager("GET", "/api/users?status=pending&q=grace");
    assert.equal(found.body.length, 1);
    assert.equal((await manager("PATCH", `/api/users/${personId}`, { role: "manager" })).status, 400);
    const bad = await manager("POST", `/api/users/${personId}/approve`, { companyId: null, billedTo: "company" });
    assert.equal(bad.status, 400);
    const ok = await manager("POST", `/api/users/${personId}/approve`, { companyId, billedTo: "company" });
    assert.equal(ok.status, 200);
    assert.equal((await person("GET", "/api/me")).body.status, "active");
    assert.equal((await person("GET", "/api/users")).status, 403);
    assert.equal((await manager("DELETE", `/api/users/${personId}`)).status, 404);
  });

  await t.test("own profile", async () => {
    assert.equal((await person("PATCH", "/api/me", { name: "Grace M", phone, role: "manager" })).status, 200);
    const me = await person("GET", "/api/me");
    assert.equal(me.body.name, "Grace M");
    assert.equal(me.body.role, "employee");
  });

  await t.test("phone numbers", async () => {
    const save = (value: string) => person("PATCH", "/api/me", { name: "Grace", phone: value });
    assert.equal((await save("12345")).status, 400);
    const taken = await save("+250 700 000 001");
    assert.equal(taken.status, 409);
    assert.equal(taken.body.error, "That phone number is already used.");
    assert.equal((await save("0700000009")).status, 200);
    const logIn = (value: string) => client()("POST", "/api/auth/sign-in/email", { phone: value, password: "password-123" });
    assert.equal((await logIn("+250700000009")).status, 200);
    const old = await logIn(phone);
    assert.equal(old.status, 401);
    assert.equal(old.body.error, "The phone number or password is wrong.");
    const again = { name: "Copy", phone: "250700000009", password: "password-123", companyId };
    assert.equal((await client()("POST", "/api/auth/sign-up/email", again)).body.error, "That phone number already has an account.");
    assert.equal((await manager("PATCH", `/api/users/${personId}`, { phone })).status, 200);
    assert.equal((await logIn(phone)).status, 200);
  });

  await t.test("temporary password must be changed", async () => {
    const reset = await manager("POST", `/api/users/${personId}/reset-password`);
    assert.equal(reset.status, 200);
    assert.equal((await person("GET", "/api/me")).status, 401);
    const password = reset.body.password;
    assert.equal((await person("POST", "/api/auth/sign-in/email", { phone, password })).status, 200);
    assert.equal((await person("PATCH", "/api/me", { name: "Grace", phone })).status, 403);
    const changed = await person("POST", "/api/me/password", { currentPassword: password, newPassword: "new-password-1" });
    assert.equal(changed.status, 200);
    assert.equal((await person("PATCH", "/api/me", { name: "Grace", phone })).status, 200);
  });

  await t.test("last manager stays, a second one can be added and removed", async () => {
    assert.equal((await manager("PATCH", `/api/users/${managerId}`, { role: "employee" })).status, 409);
    assert.equal((await manager("PATCH", `/api/users/${managerId}`, { status: "inactive" })).status, 409);
    assert.equal((await manager("PATCH", `/api/users/${personId}`, { role: "manager" })).status, 200);
    assert.equal((await manager("POST", `/api/users/${personId}/reset-password`)).status, 400);
    const issued = await manager("POST", `/api/users/${personId}/recovery-code`);
    const recover = { phone, code: issued.body.code.toLowerCase(), newPassword: "recovered-pass-1" };
    assert.equal((await stranger("POST", "/api/recover", { ...recover, code: "AAAA-AAAA-AAAA-AAAA" })).status, 400);
    const recovered = await stranger("POST", "/api/recover", recover);
    assert.equal(recovered.status, 200);
    assert.notEqual(recovered.body.code, issued.body.code);
    assert.equal((await stranger("POST", "/api/recover", recover)).status, 400);
    assert.equal((await person("GET", "/api/me")).status, 401);
    assert.equal((await manager("PATCH", `/api/users/${personId}`, { role: "employee" })).status, 200);
  });

  await t.test("inactive people are locked out", async () => {
    assert.equal((await manager("PATCH", `/api/users/${personId}`, { status: "inactive" })).status, 200);
    const login = await person("POST", "/api/auth/sign-in/email", { phone, password: "recovered-pass-1" });
    assert.equal(login.status, 403);
  });

  await t.test("settings", async () => {
    assert.equal((await stranger("GET", "/api/settings")).status, 401);
    const saved = await manager("PATCH", "/api/settings", {
      closingTime: "10:30", lunchDays: [5, 1, 1], price: { amount: 3500, effectiveFrom: "2099-01-01" },
    });
    assert.equal(saved.status, 200);
    assert.equal(saved.body.closingTime, "10:30");
    assert.deepEqual(saved.body.lunchDays, [1, 5]);
    assert.equal(saved.body.prices[0].amount, 3500);
    const past = await manager("PATCH", "/api/settings", { price: { amount: 1, effectiveFrom: "2000-01-01" } });
    assert.equal(past.status, 400);
  });
});
