#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
android_dir=$(CDPATH= cd -- "$script_dir/.." && pwd)
dist_dir="$android_dir/dist"

if ! command -v java >/dev/null 2>&1; then
  echo "JDK 17 is required. Set JAVA_HOME and add its bin directory to PATH." >&2
  exit 1
fi
if [ -z "${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}" ] && [ ! -f "$android_dir/local.properties" ]; then
  echo "Android SDK 35 is required. Set ANDROID_HOME or create android/local.properties." >&2
  exit 1
fi

cd "$android_dir"
./gradlew assembleRelease
mkdir -p "$dist_dir"
cp app/build/outputs/apk/release/app-release.apk "$dist_dir/AnyKaraoke_normal.apk"
(cd "$dist_dir" && sha256sum AnyKaraoke_normal.apk > AnyKaraoke_normal.apk.sha256)
echo "APK: $dist_dir/AnyKaraoke_normal.apk"
