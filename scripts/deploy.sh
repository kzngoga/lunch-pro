#!/usr/bin/env bash
set -euo pipefail
hidden="$(mktemp -d)"
# Keep local secrets out of the uploaded bundle
restore() { find "$hidden" -type f -exec mv {} . \; ; rmdir "$hidden"; }
trap restore EXIT
for f in .env .env.local .env.production .env.production.local .dev.vars; do [ -f "$f" ] && mv "$f" "$hidden/"; done
pnpm exec opennextjs-cloudflare build
pnpm exec opennextjs-cloudflare deploy
