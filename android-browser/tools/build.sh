#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
browser_dir=$(CDPATH= cd -- "$script_dir/.." && pwd)
. "$script_dir/env.sh"

"$script_dir/cleanup-build.sh"
"$script_dir/apply-patches.sh"
"$script_dir/configure.sh"
"$script_dir/build-baseline.sh"

src_apk="$ANYKARAOKE_CHROMIUM_ROOT/src/out/AnyKaraokeArm/apks/ChromePublic.apk"
dist_dir="$browser_dir/dist"
mkdir -p "$dist_dir"
cp "$src_apk" "$dist_dir/AnyKaraoke_experimental-armv7.apk"
sha256sum "$dist_dir/AnyKaraoke_experimental-armv7.apk" > "$dist_dir/AnyKaraoke_experimental-armv7.apk.sha256"
echo "APK: $dist_dir/AnyKaraoke_experimental-armv7.apk"
