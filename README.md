# Lunch Pro

Office lunch sign-ups and invoices. Features and phases are in [docs/plan.md](docs/plan.md).

## Run locally

Needs Node 22, pnpm and PostgreSQL.

1. `pnpm install`
2. Copy `.env.example` to `.env.local` and fill it in.
3. `createdb lunch_pro_dev` if you use a local database.
4. `pnpm db:migrate`
5. `pnpm db:seed --sample` (leave out `--sample` for real data).
6. `pnpm dev`

## Checks

- `pnpm typecheck` and `pnpm lint`
- `pnpm test` runs the API tests against a throwaway local database, `lunch_pro_test`.
- `pnpm preview` runs the app in Cloudflare's runtime. It reads `.dev.vars`.

## Branches and hosting

`develop` is the default branch. There is one Cloudflare app, `app`, at https://app.lunch-pro.workers.dev, deployed with `pnpm run deploy` and follows `staging`. It is the app people use; `production` is not deployed for now.

To migrate or seed another database, point `ENV_FILE` at its env file: `ENV_FILE=.env.staging pnpm db:migrate`.

## Lost recovery code

`pnpm recovery-code <manager phone number>` prints a new one.
