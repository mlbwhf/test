#!/usr/bin/env bash
# Change the email on an EnrollClass account, without a confirmation email.
# For the operator, e.g. while email delivery is down. The old address stops signing in.
#   ./change-email.sh your-email@example.com you@yourcompany.com
# (In the app, people change their own email under Account; that sends a confirmation link.)
set -euo pipefail
from=${1:?current email on the account, e.g. your-email@example.com}
to=${2:?new email, e.g. you@yourcompany.com}
case "$to" in *"<"*|*">"*|*example.com) echo "Use your real email address, without < > around it." >&2; exit 1;; esac
envfile=${GATE_ENV_FILE:-$(dirname "$0")/.env}
[ -r "$envfile" ] || { echo "Can't read $envfile. Run it with sudo:  sudo ./change-email.sh $from $to" >&2; exit 1; }
envval() { sed -nE "s/^$1=([^#]*).*/\\1/p" "$envfile" 2>/dev/null | head -n1 | sed -E 's/^[[:space:]]+|[[:space:]]+$//g'; }
GATE_DOMAIN=${GATE_DOMAIN:-$(envval GATE_DOMAIN)}
GATE_ADMIN_KEY=${GATE_ADMIN_KEY:-$(envval GATE_ADMIN_KEY)}
: "${GATE_DOMAIN:?set GATE_DOMAIN}" "${GATE_ADMIN_KEY:?set GATE_ADMIN_KEY}"
body=$(jq -n --arg from "$from" --arg to "$to" '{from: $from, to: $to}')
res=$(curl -sS -X POST "https://api.${GATE_DOMAIN}/v1/users/change-email" \
  -H "x-admin-key: ${GATE_ADMIN_KEY}" -H 'content-type: application/json' -d "$body")
if echo "$res" | jq -e .email >/dev/null 2>&1; then
  echo "Done: the account now uses $(echo "$res" | jq -r .email). Sign in with that address from now on."
else
  echo "Not changed: $(echo "$res" | jq -r '.error.message // .' 2>/dev/null || echo "$res")" >&2
  exit 1
fi
