#!/usr/bin/env bash
# Put one setting in /opt/gate/.env and restart the app so it takes effect.
# The value is typed hidden: it never shows on screen or lands in your shell history.
#   cd /opt/gate && sudo ./set-secret.sh RESEND_API_KEY
set -euo pipefail
cd "$(dirname "$0")"
name=${1:-}
allowed="RESEND_API_KEY EMAIL_FROM STRIPE_SECRET_KEY STRIPE_PUBLISHABLE_KEY STRIPE_WEBHOOK_SECRET TURNSTILE_SECRET_KEY TURNSTILE_SITE_KEY ANTHROPIC_API_KEY GATE_ORG_API_KEY"
case " $allowed " in *" $name "*) ;; *) echo "Usage: sudo ./set-secret.sh NAME    where NAME is one of:" >&2; echo "  $allowed" >&2; exit 1;; esac
[ -f .env ] || { echo "No .env file here. Run this in /opt/gate." >&2; exit 1; }
[ -w .env ] || { echo "Run it with sudo:  sudo ./set-secret.sh $name" >&2; exit 1; }
docker ps >/dev/null 2>&1 || { echo "Docker needs sudo here:  sudo ./set-secret.sh $name" >&2; exit 1; }

read -r -s -p "Paste the value for $name, then press Enter (nothing will show): " value; echo
value=$(printf '%s' "$value" | tr -d '\r' | sed -E 's/^[[:space:]]+|[[:space:]]+$//g')
[ -n "$value" ] || { echo "Nothing entered; .env is unchanged." >&2; exit 1; }
if [ "$name" != EMAIL_FROM ]; then
  case "$value" in *[[:space:]]*|*'"'*|*"'"*) echo "That value has spaces or quotes in it, which a key never has. Copy it again; .env is unchanged." >&2; exit 1;; esac
fi

tmp=$(mktemp .env.XXXXXX)
trap 'rm -f "$tmp"' EXIT
grep -v "^${name}=" .env >"$tmp" || true
printf '%s=%s\n' "$name" "$value" >>"$tmp"
unset value
chmod 600 "$tmp"; chown --reference=.env "$tmp" 2>/dev/null || true
cp -p .env ".env.before-$(date +%Y%m%d-%H%M%S)"
mv -f "$tmp" .env
echo "Saved $name in .env (the previous file is kept beside it as .env.before-...)."

# Restart on the versions that are running now; a plain "docker compose up" would not know them.
running() { docker ps --filter "label=com.docker.compose.project.working_dir=$PWD" --filter "label=com.docker.compose.service=$1" --format '{{.Image}}' | head -n1; }
api=$(running api); web=$(running web)
[ -n "$api" ] && [ -n "$web" ] || { echo "Saved, but the app is not running here, so nothing was restarted. Start it with a deploy." >&2; exit 1; }
echo "Restarting the app (about a minute)…"
GATE_API_IMAGE=$api GATE_WEB_IMAGE=$web ./deploy.sh
echo "Done: $name is in use."
case "$name" in RESEND_API_KEY|EMAIL_FROM) echo "Now check email:  sudo ./test-email.sh you@yourcompany.com";; esac
