#!/usr/bin/env bash
# Run Wrangler (Cloudflare's CLI) with the Cloudflare API token from the macOS
# Keychain (the same token LIFT uses). The token is passed to this one process
# only: never written to a file, never exported to your shell.
#
#   scripts/cf.sh whoami
#   scripts/cf.sh deploy
set -euo pipefail
cd "$(dirname "$0")/.."
token="$(security find-generic-password -s cloudflare-lift-pwa -w 2>/dev/null)" || {
  echo "No Cloudflare token in the Keychain (service: cloudflare-lift-pwa)." >&2
  exit 1
}
CLOUDFLARE_API_TOKEN="$token" exec npx --no-install wrangler "$@"
