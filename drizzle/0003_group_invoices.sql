ALTER TABLE "invoices" DROP CONSTRAINT "invoices_one_payer";--> statement-breakpoint
ALTER TABLE "lunches" ALTER COLUMN "billed_to" SET DEFAULT 'self';--> statement-breakpoint
ALTER TABLE "invoices" ADD COLUMN "title" text DEFAULT '' NOT NULL;