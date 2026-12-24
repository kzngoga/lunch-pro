#!/usr/bin/env bash
set -euo pipefail
# Tests always use a throwaway local database
export DATABASE_URL="postgresql://$(whoami)@localhost:5432/lunch_pro_test"
export BETTER_AUTH_URL="http://localhost:3100" BASE_URL="http://localhost:3100"
export BETTER_AUTH_SECRET="local-test-secret-not-used-anywhere-else"
export MANAGER_NAME="Test Manager" MANAGER_EMAIL="manager@example.test" MANAGER_PASSWORD="manager-password-1"
export ENV_FILE=/dev/null
dropdb --if-exists --force lunch_pro_test
createdb lunch_pro_test
pnpm --silent db:migrate >/dev/null
pnpm --silent db:seed
pnpm exec next dev --port 3100 > .next-test.log 2>&1 &
server=$!
trap 'kill $server 2>/dev/null || true' EXIT
for _ in $(seq 1 60); do curl -sf "$BASE_URL/api/health" >/dev/null && break; sleep 1; done
pnpm exec tsx --test --test-concurrency=1 tests/*.test.ts
