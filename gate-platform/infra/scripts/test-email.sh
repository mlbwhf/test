#!/usr/bin/env bash
# Send a test email from the server and say what is wrong if it does not go out.
#   cd /opt/gate && sudo ./test-email.sh you@yourcompany.com
set -euo pipefail
to=${1:?your own email address, e.g. you@yourcompany.com}
case "$to" in *"<"*|*">"*|*example.com) echo "Use your real email address, without < > around it." >&2; exit 1;; esac
envfile=${GATE_ENV_FILE:-$(dirname "$0")/.env}
[ -r "$envfile" ] || { echo "Can't read $envfile. Run it with sudo:  sudo ./test-email.sh $to" >&2; exit 1; }
envval() { sed -nE "s/^$1=([^#]*).*/\\1/p" "$envfile" 2>/dev/null | head -n1 | sed -E 's/^[[:space:]]+|[[:space:]]+$//g'; }
GATE_DOMAIN=${GATE_DOMAIN:-$(envval GATE_DOMAIN)}
GATE_ADMIN_KEY=${GATE_ADMIN_KEY:-$(envval GATE_ADMIN_KEY)}
: "${GATE_DOMAIN:?set GATE_DOMAIN}" "${GATE_ADMIN_KEY:?set GATE_ADMIN_KEY}"
res=$(curl -sS -X POST "https://api.${GATE_DOMAIN}/v1/email/test" \
  -H "x-admin-key: ${GATE_ADMIN_KEY}" -H 'content-type: application/json' -d "$(jq -n --arg to "$to" '{to: $to}')")
if [ "$(echo "$res" | jq -r '.sent // empty' 2>/dev/null)" = true ]; then
  echo "Sent. Check the inbox (and spam) of $to. Sign-in and confirmation emails work now."
else
  echo "Not sent." >&2
  echo "  Reason: $(echo "$res" | jq -r '.reason // .error.message // .' 2>/dev/null || echo "$res")" >&2
  echo "  Fix:    $(echo "$res" | jq -r '.fix // "see the reason above"' 2>/dev/null)" >&2
  exit 1
fi
