#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
browser_dir=$(CDPATH= cd -- "$script_dir/.." && pwd)
. "$script_dir/env.sh"

target="${1:-${ANYKARAOKE_ANDROID_TARGET:-armv7}}"
case "$target" in
  armv7) out_name="AnyKaraokeArm"; artifact="AnyKaraoke_experimental-armv7.apk" ;;
  arm64) out_name="AnyKaraokeArm64"; artifact="AnyKaraoke_experimental-arm64.apk" ;;
  *) echo "Usage: $0 [armv7|arm64]" >&2; exit 1 ;;
esac
export ANYKARAOKE_ANDROID_TARGET="$target"

"$script_dir/cleanup-build.sh"
"$script_dir/apply-patches.sh"
"$script_dir/configure.sh"
"$script_dir/build-baseline.sh"

src_apk="$ANYKARAOKE_CHROMIUM_ROOT/src/out/$out_name/apks/ChromePublic.apk"
dist_dir="$browser_dir/dist"
mkdir -p "$dist_dir"
cp "$src_apk" "$dist_dir/$artifact"
(cd "$dist_dir" && sha256sum "$artifact" > "$artifact.sha256")
echo "APK: $dist_dir/$artifact"
