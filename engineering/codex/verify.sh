#!/usr/bin/env bash
# Run the same application build/test commands used by CI.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."

scope="${1:-all}"
if [[ $# -gt 1 ]]; then
  echo "Usage: bash engineering/codex/verify.sh [all|backend|frontend|prototype]" >&2
  exit 2
fi
case "$scope" in
  all|backend|frontend|prototype) ;;
  *) echo "Unknown verification scope: $scope" >&2; exit 2 ;;
esac
bash engineering/codex/start.sh
if [[ "$scope" == all || "$scope" == backend ]]; then
  # No production connection is accepted: only the isolated Compose service.
  unset DOCKER_CONTEXT DOCKER_HOST DOCKER_TLS_VERIFY DOCKER_CERT_PATH
  if ! POSTGRES_PASSWORD=synthetic-codex-only docker --host unix:///var/run/docker.sock compose \
    --env-file /dev/null -p opensusty-codex -f compose.yaml exec -T postgres pg_isready -U opensusty -d opensusty; then
    echo "Start the local database with start.sh --postgres, or use GitHub Actions." >&2
    exit 1
  fi
  (
    cd backend
    export DATABASE_URL=jdbc:postgresql://localhost:5432/opensusty
    export DATABASE_USER=opensusty
    export DATABASE_PASSWORD=synthetic-codex-only
    bash ./mvnw -B -ntp clean verify
  )
fi
if [[ "$scope" == all || "$scope" == frontend ]]; then
  (
    cd frontend
    npm run lint
    npm run typecheck
    npm run test
    npm run build
    npm run test:e2e
  )
fi
if [[ "$scope" == all || "$scope" == prototype ]]; then
  (
    cd prototype
    npm test
    npm run build
    npm run test:e2e
  )
fi
echo "Requested verification passed: $scope"
