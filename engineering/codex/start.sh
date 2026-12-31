#!/usr/bin/env bash
# Check the prepared toolchain; optionally start only a disposable local DB.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."

if [[ $# -gt 1 || (${1:-} != "" && ${1:-} != --postgres) ]]; then
  echo "Usage: bash engineering/codex/start.sh [--postgres]" >&2
  exit 2
fi
java_version=$(java -version 2>&1)
printf '%s\n' "$java_version"
if ! grep -E 'version "21([."]|$)' <<<"$java_version" >/dev/null; then
  echo "Select JDK 21 (check JAVA_HOME and PATH)." >&2
  exit 1
fi
javac_version=$(javac -version)
printf '%s\n' "$javac_version"
if ! grep -E '^javac 21([. ]|$)' <<<"$javac_version" >/dev/null; then
  echo "Expected javac 21; check JAVA_HOME and PATH." >&2
  exit 1
fi
if [[ $(node -p 'process.versions.node.split(".")[0]') != 22 ]]; then
  echo "Select Node.js 22 in the environment." >&2
  exit 1
fi
node --version
npm --version
maven_version=$(cd backend && bash ./mvnw --version)
printf '%s\n' "$maven_version"
if ! grep -F 'Apache Maven 3.9.11' <<<"$maven_version" >/dev/null ||
   ! grep -E 'Java version: 21([., ]|$)' <<<"$maven_version" >/dev/null; then
  echo "Expected Maven Wrapper 3.9.11 on Java 21; check JAVA_HOME." >&2
  exit 1
fi

if [[ ${1:-} == --postgres ]]; then
  if ! command -v docker >/dev/null || ! docker compose version >/dev/null 2>&1; then
    echo "Docker/Compose unavailable. Use GitHub Actions for PostgreSQL tests." >&2
    exit 1
  fi
  # Force the local daemon: do not honor a remote Docker context/host.
  unset DOCKER_CONTEXT DOCKER_HOST DOCKER_TLS_VERIFY DOCKER_CERT_PATH
  if ! docker --host unix:///var/run/docker.sock info >/dev/null 2>&1; then
    echo "Local Docker socket unavailable; use GitHub Actions." >&2
    exit 1
  fi
  POSTGRES_PASSWORD=synthetic-codex-only docker --host unix:///var/run/docker.sock compose \
    --env-file /dev/null -p opensusty-codex -f compose.yaml up -d --wait --wait-timeout 90 postgres
fi
echo "OpenSusty toolchain ready."
