#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
. "$script_dir/env.sh"

target="${ANYKARAOKE_ANDROID_TARGET:-armv7}"
case "$target" in
  armv7) out_dir="out/AnyKaraokeArm" ;;
  arm64) out_dir="out/AnyKaraokeArm64" ;;
  *) echo "Unsupported target: $target (use armv7 or arm64)" >&2; exit 1 ;;
esac
src_dir="$ANYKARAOKE_CHROMIUM_ROOT/src"
cd "$src_dir"
jobs="${ANYKARAOKE_BUILD_JOBS:-1}"
autoninja -j "$jobs" -C "$out_dir" chrome_public_apk
