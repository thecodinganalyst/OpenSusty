#!/usr/bin/env bash
set -euo pipefail
script="$(dirname "$0")/maven-verify.sh"
log=$(mktemp)
trap 'rm -f "$log"' EXIT
printf '%s\n' 'Non-resolvable parent POM: status code: 429' > "$log"
bash "$script" --classify "$log"
printf '%s\n' 'Could not resolve dependencies: status code: 503' > "$log"
bash "$script" --classify "$log"
for line in 'Non-resolvable parent POM: status code: 401' 'COMPILATION ERROR: status code: 429' 'Tests run: 5, Failures: 1' 'Non-resolvable parent POM: status code: 404'; do
  printf '%s\n' "$line" > "$log"
  if bash "$script" --classify "$log"; then exit 1; fi
done
printf '%s\n' 'Could not resolve dependencies: status code: 429' 'Tests run: 5, Failures: 1' > "$log"
if bash "$script" --classify "$log"; then exit 1; fi
