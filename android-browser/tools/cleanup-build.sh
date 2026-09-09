#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/env.sh"
SRC_DIR="$ANYKARAOKE_CHROMIUM_ROOT/src"

PIDS=()
while read -r pid comm; do
  [[ "$pid" == "$$" ]] && continue
  [[ -r "/proc/$pid/cmdline" ]] || continue
  args="$(tr '\0' ' ' < "/proc/$pid/cmdline")"
  cwd="$(readlink -f "/proc/$pid/cwd" 2>/dev/null || true)"

  # Siso can be killed by the OOM killer while its Java/Python children survive.
  # Some of those children do not include the checkout path in their command line,
  # so also identify them by their actual working directory.
  if [[ "$cwd" != "$SRC_DIR" && "$cwd" != "$SRC_DIR/"* && "$args" != *"$SRC_DIR"* ]]; then
    continue
  fi

  case "$comm $args" in
    *siso*|*autoninja*|*ninja*|*java*|*javac*|*errorprone.py*|*compile_java.py*|*lint.py*|*fast_local_dev_server.py*)
      PIDS+=("$pid")
      ;;
  esac
done < <(ps -eo pid=,comm=)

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
