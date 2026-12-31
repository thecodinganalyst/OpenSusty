#!/usr/bin/env bash
# Prepare the isolated development workspace; do not start services.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."

# Prefer the cloud environment's Java 21 runtime. On Ubuntu, try the
# distribution JDK if it is missing; never silently use a different major.
if ! java -version 2>&1 | grep -E 'version "21([."]|$)' >/dev/null; then
  if ! command -v apt-get >/dev/null; then
    echo "Select/install JDK 21 in the environment before running setup." >&2
    exit 1
  fi
  elevate=()
  if [[ $(id -u) != 0 ]]; then
    if ! command -v sudo >/dev/null || ! sudo -n true; then
      echo "JDK 21 installation requires root or passwordless sudo; select the supplied JDK 21 runtime." >&2
      exit 1
    fi
    elevate=(sudo -n)
  fi
  "${elevate[@]}" apt-get update
  "${elevate[@]}" apt-get install -y openjdk-21-jdk
fi

# A conflicting JAVA_HOME can make Maven use a different JDK from java.
bash engineering/codex/start.sh
(
  cd backend
  bash ./mvnw -B -ntp dependency:go-offline
)
for app in frontend prototype; do
  (
    cd "$app"
    npm ci --no-audit --no-fund
    # Each lockfile pins its own Playwright release/browser revision.
    npx --no-install playwright install --with-deps chromium
  )
done
echo "OpenSusty dependencies installed."
