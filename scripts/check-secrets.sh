#!/usr/bin/env bash
# Fails if a secret-looking string is committed: Anthropic keys, private
# Google Calendar iCal addresses, or a server secret behind a VITE_ prefix.
# Usage: bash scripts/check-secrets.sh [--self-test]
set -euo pipefail

if [ "${1:-}" = "--self-test" ]; then
  # In a scratch repo: a planted key is caught, and this script is skipped even
  # when its own comments hold an example key.
  here=$(cd "$(dirname "$0")" && pwd)
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  key="sk-ant-""example0000"
  mkdir -p "$tmp/scripts"
  { cat "$here/check-secrets.sh"; echo "# For example: $key"; } > "$tmp/scripts/check-secrets.sh"
  echo "ANTHROPIC_KEY=$key" > "$tmp/leak.txt"
  (cd "$tmp" && git init -q && git add . )
  if out=$(cd "$tmp" && bash scripts/check-secrets.sh); then
    echo "Self-test failed: the planted key wasn't caught."; exit 1
  fi
  if ! grep -q '^leak.txt:' <<<"$out" || grep -q 'check-secrets.sh:' <<<"$out"; then
    echo "Self-test failed: expected only leak.txt, got:"; echo "$out"; exit 1
  fi
  echo "check-secrets self-test passed."
  exit 0
fi

# The pathspec belongs to git ls-files: grep would read it as a file name.
hits=$(git ls-files -z -- . ':!scripts/check-secrets.sh' | xargs -0 grep -HnIE \
  -e 'sk-ant-[A-Za-z0-9_-]{8,}' \
  -e 'calendar\.google\.com/calendar/ical/[^ ]*/private-' \
  -e 'VITE_[A-Z_]*(ANTHROPIC|SECRET|ICS|TOKEN)' \
  2>/dev/null || true)
if [ -n "$hits" ]; then
  echo "Possible secret committed:"; echo "$hits"; exit 1
fi
echo "No secrets found."
