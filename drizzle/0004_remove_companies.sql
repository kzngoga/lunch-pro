UPDATE "invoices" SET "title" = "companies"."name" FROM "companies" WHERE "companies"."id" = "invoices"."company_id" AND "invoices"."title" = '';--> statement-breakpoint
UPDATE "user" SET "status" = 'active' WHERE "status" = 'pending';--> statement-breakpoint
ALTER TABLE "lunches" DROP CONSTRAINT "lunches_company_payer";--> statement-breakpoint
ALTER TABLE "invoices" DROP CONSTRAINT "invoices_company_id_companies_id_fk";--> statement-breakpoint
ALTER TABLE "invoices" DROP CONSTRAINT "invoices_user_id_user_id_fk";--> statement-breakpoint
ALTER TABLE "lunches" DROP CONSTRAINT "lunches_company_id_companies_id_fk";--> statement-breakpoint
ALTER TABLE "user" DROP CONSTRAINT "user_company_id_companies_id_fk";--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "status" SET DEFAULT 'active'::text;--> statement-breakpoint
DROP TYPE "public"."user_status";--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('active', 'inactive');--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "status" SET DEFAULT 'active'::"public"."user_status";--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "status" SET DATA TYPE "public"."user_status" USING "status"::"public"."user_status";--> statement-breakpoint
ALTER TABLE "invoices" DROP COLUMN "company_id";--> statement-breakpoint
ALTER TABLE "invoices" DROP COLUMN "user_id";--> statement-breakpoint
ALTER TABLE "invoices" DROP COLUMN "sent_at";--> statement-breakpoint
ALTER TABLE "lunches" DROP COLUMN "billed_to";--> statement-breakpoint
ALTER TABLE "lunches" DROP COLUMN "company_id";--> statement-breakpoint
ALTER TABLE "user" DROP COLUMN "company_id";--> statement-breakpoint
ALTER TABLE "user" DROP COLUMN "billed_to";--> statement-breakpoint
DROP TABLE "companies";--> statement-breakpoint
DROP TYPE "public"."billed_to";--> statement-breakpoint
DROP TYPE "public"."pay_period";