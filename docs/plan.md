# Lunch Pro plan

A coffee shop cooks lunch for an office. Lunches are recorded daily and paid later.

## Features

- People create an account (name, phone number, password, company); a manager approves it.
- Roles: employee and manager. The first manager is created by the seed script.
- The last manager cannot be removed. People who leave are made inactive, not deleted.
- Employees sign up for today or days ahead, and cancel until closing time.
- A signed-up lunch is charged, even if not taken.
- Managers add or remove anyone, and can change the closing time for today only.
- A lunch is paid by the person's company or by the person. A person may have no company.
- One lunch price for all, in RWF. A new price applies from its start date.
- Invoices per company and period, bills per self-paying person, downloaded as PDF and marked paid or unpaid.
- A mistaken invoice can be cancelled while unpaid, which frees its lunches.
- The app sends no email. Managers send invoices themselves; there is no send button.
- A manager resets an employee's password to a temporary one, which must be changed at the next login.
- Each manager gets a recovery code, shown once, to reset their own password. Using it creates a new one; another manager or a script can reissue it.
- Managers manage companies, people and settings.
- Footer: "© Lunch Pro" and "Powered by Imperium Ltd." (imperium.rw).

Later: notifications, usual days, daily menu, guests, automatic invoices.

The chef has no access; the manager passes on the daily number.

## Stack

Next.js, TypeScript, Tailwind, shadcn/ui, Drizzle, Better Auth, PostgreSQL on Neon, Cloudflare Workers.

Design: https://claude.ai/artifact/8Rsr3BqWhb5nHiPySNrmBt

## Phases

1. Setup and foundation
2. API: 2.1 accounts and people, 2.2 lunches, 2.3 invoices
3. Frontend: 3.1 access and employee, 3.2 manager daily work, 3.3 manager invoices
4. Deployment and testing: 4.1 staging, 4.2 fixes, 4.3 production

At the last check (4.3), collect: the manager's real name and phone number (and a second manager if possible), the companies and how often each pays, the real lunch price, and the coffee shop's name and payment details.

Hosting: one Cloudflare app at app.lunch-pro.workers.dev. It deploys from `staging` and is the app people use; nothing goes to `production` for now.
