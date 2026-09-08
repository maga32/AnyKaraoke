#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/env.sh"
SRC_DIR="$ANYKARAOKE_CHROMIUM_ROOT/src"

mapfile -t PIDS < <(
  ps -eo pid=,args= | awk -v src="$SRC_DIR" '
    index($0, src) && ($0 ~ /siso ninja/ || $0 ~ /siso.*server/ ||
                       $0 ~ /autoninja/ || $0 ~ /errorprone\.py/ ||
                       $0 ~ /fast_local_dev_server\.py/ || $0 ~ /java\.chromium/) {
      print $1
    }'
)

if ((${#PIDS[@]} == 0)); then
  echo "No leftover AnyKaraoke Chromium build processes."
  exit 0
fi

echo "Stopping leftover AnyKaraoke Chromium build processes: ${PIDS[*]}"
kill "${PIDS[@]}" 2>/dev/null || true
for _ in 1 2 3 4 5; do
  remaining=()
  for pid in "${PIDS[@]}"; do
    kill -0 "$pid" 2>/dev/null && remaining+=("$pid")
  done
  ((${#remaining[@]} == 0)) && exit 0
  sleep 1
done
kill -9 "${remaining[@]}" 2>/dev/null || true
