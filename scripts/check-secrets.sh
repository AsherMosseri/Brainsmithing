#!/usr/bin/env bash
# Fails if a secret-looking string is committed: Anthropic keys, private
# Google Calendar iCal addresses, or a server secret behind a VITE_ prefix.
set -euo pipefail
hits=$(git ls-files -z | xargs -0 grep -nIE \
  -e 'sk-ant-[A-Za-z0-9_-]{8,}' \
  -e 'calendar\.google\.com/calendar/ical/[^ ]*/private-' \
  -e 'VITE_[A-Z_]*(ANTHROPIC|SECRET|ICS|TOKEN)' \
  -- ':!scripts/check-secrets.sh' 2>/dev/null || true)
if [ -n "$hits" ]; then
  echo "Possible secret committed:"; echo "$hits"; exit 1
fi
echo "No secrets found."
