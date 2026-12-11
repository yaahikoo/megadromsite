#!/usr/bin/env bash
set -euo pipefail

: "${AMVERA_USERNAME:?Add the AMVERA_USERNAME GitHub Actions secret}"
: "${AMVERA_PASSWORD:?Add the AMVERA_PASSWORD GitHub Actions secret}"

askpass=$(mktemp)
trap 'rm -f "$askpass"' EXIT
cat > "$askpass" <<'ASKPASS'
#!/bin/sh
case "$1" in
  *Username*) printf '%s\n' "$AMVERA_USERNAME" ;;
  *Password*) printf '%s\n' "$AMVERA_PASSWORD" ;;
  *) exit 1 ;;
esac
ASKPASS
chmod 700 "$askpass"
export GIT_ASKPASS="$askpass" GIT_TERMINAL_PROMPT=0

# Never embed credentials in the remote URL or overwrite server history.
git remote add amvera https://git.msk1.amvera.ru/yahiko/megadromsites
git -c credential.helper= fetch amvera master
if ! git merge-base --is-ancestor amvera/master HEAD; then
  echo 'Amvera has commits absent from main. Merge amvera/master into main before deploying.' >&2
  exit 1
fi
git -c credential.helper= push amvera HEAD:refs/heads/master
