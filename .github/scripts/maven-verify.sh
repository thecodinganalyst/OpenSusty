#!/usr/bin/env bash
# Retry only model/dependency resolution failures before compilation or tests.
set -euo pipefail
retryable() {
  grep -Eq 'Non-resolvable parent POM|Could not resolve dependencies|Plugin .* could not be resolved' "$1" &&
  grep -Eq 'status code: (429|502|503|504)|status: (429|502|503|504)|429 Too Many Requests' "$1" &&
  ! grep -Eq 'COMPILATION ERROR|Tests run:|There are test failures|maven-surefire-plugin:.*:test|maven-failsafe-plugin:.*:integration-test|--- .*:(compile|test|integration-test) ' "$1"
}
if [[ ${1:-} == --classify ]]; then
  retryable "$2"
  exit
fi
log=$(mktemp)
trap 'rm -f "$log"' EXIT
for attempt in 1 2 3; do
  if mvn -B -ntp -Dmaven.repo.local=/root/.m2/repository clean verify 2>&1 | tee "$log"; then
    exit 0
  fi
  if [[ "$attempt" == 3 ]] || ! retryable "$log"; then
    exit 1
  fi
  echo "Transient dependency resolution failure; retry $attempt of 2"
  sleep "$((attempt * 30))"
done
