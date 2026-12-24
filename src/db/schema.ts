import { sql } from "drizzle-orm";
import { bigint, boolean, check, date, index, integer, pgEnum, pgTable, serial, text, time, timestamp, unique } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["employee", "manager"]);
export const statusEnum = pgEnum("user_status", ["pending", "active", "inactive"]);
export const billedToEnum = pgEnum("billed_to", ["company", "self"]);
export const payPeriodEnum = pgEnum("pay_period", ["weekly", "biweekly", "monthly", "custom"]);
export const invoiceStatusEnum = pgEnum("invoice_status", ["unpaid", "paid"]);

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date());
const moment = (name: string) => timestamp(name, { withTimezone: true });

export const companies = pgTable("companies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  invoiceEmail: text("invoice_email").notNull(),
  payPeriod: payPeriodEnum("pay_period").notNull().default("monthly"),
  createdAt: createdAt(),
});

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  phone: text("phone"),
  companyId: integer("company_id").references(() => companies.id, { onDelete: "restrict" }),
  billedTo: billedToEnum("billed_to").notNull().default("company"),
  role: roleEnum("role").notNull().default("employee"),
  status: statusEnum("status").notNull().default("pending"),
  mustChangePassword: boolean("must_change_password").notNull().default(false),
  recoveryCodeHash: text("recovery_code_hash"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: moment("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("session_user_idx").on(t.userId)]);

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: moment("access_token_expires_at"),
  refreshTokenExpiresAt: moment("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("account_user_idx").on(t.userId)]);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: moment("expires_at").notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("verification_identifier_idx").on(t.identifier)]);

export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

// A single row holds the app settings
export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  closingTime: time("closing_time").notNull().default("10:00"),
  lunchDays: integer("lunch_days").array().notNull().default(sql`'{1,2,3,4,5}'`),
  timeZone: text("time_zone").notNull().default("Africa/Kigali"),
  currency: text("currency").notNull().default("RWF"),
  businessName: text("business_name").notNull().default(""),
  paymentDetails: text("payment_details").notNull().default(""),
  updatedAt: updatedAt(),
}, (t) => [check("settings_single_row", sql`${t.id} = 1`)]);

export const lunchPrices = pgTable("lunch_prices", {
  effectiveFrom: date("effective_from").primaryKey(),
  amount: integer("amount").notNull(),
  createdAt: createdAt(),
}, (t) => [check("lunch_prices_positive", sql`${t.amount} > 0`)]);

export const closingOverrides = pgTable("closing_overrides", {
  date: date("date").primaryKey(),
  closingTime: time("closing_time").notNull(),
  changedBy: text("changed_by").notNull().references(() => user.id),
  updatedAt: updatedAt(),
});

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").references(() => companies.id, { onDelete: "restrict" }),
  userId: text("user_id").references(() => user.id, { onDelete: "restrict" }),
  periodStart: date("period_start").notNull(),
  periodEnd: date("period_end").notNull(),
  total: integer("total").notNull(),
  status: invoiceStatusEnum("status").notNull().default("unpaid"),
  sentAt: moment("sent_at"),
  paidAt: moment("paid_at"),
  createdAt: createdAt(),
}, (t) => [
  check("invoices_one_payer", sql`num_nonnulls(${t.companyId}, ${t.userId}) = 1`),
  check("invoices_period_order", sql`${t.periodEnd} >= ${t.periodStart}`),
]);

// Price and payer are copied so later changes never alter past lunches
export const lunches = pgTable("lunches", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "restrict" }),
  date: date("date").notNull(),
  price: integer("price").notNull(),
  billedTo: billedToEnum("billed_to").notNull(),
  companyId: integer("company_id").references(() => companies.id, { onDelete: "restrict" }),
  addedBy: text("added_by").references(() => user.id),
  invoiceId: integer("invoice_id").references(() => invoices.id, { onDelete: "set null" }),
  createdAt: createdAt(),
}, (t) => [
  unique("lunches_one_per_day").on(t.userId, t.date),
  index("lunches_date_idx").on(t.date),
  index("lunches_invoice_idx").on(t.invoiceId),
  check("lunches_company_payer", sql`${t.billedTo} <> 'company' or ${t.companyId} is not null`),
]);
