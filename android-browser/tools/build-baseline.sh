#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
. "$script_dir/env.sh"

src_dir="$ANYKARAOKE_CHROMIUM_ROOT/src"
cd "$src_dir"
jobs="${ANYKARAOKE_BUILD_JOBS:-1}"
autoninja -j "$jobs" -C out/AnyKaraokeArm chrome_public_apk
