#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
browser_dir=$(CDPATH= cd -- "$script_dir/.." && pwd)
. "$script_dir/env.sh"

src_dir="$ANYKARAOKE_CHROMIUM_ROOT/src"
target="${ANYKARAOKE_ANDROID_TARGET:-armv7}"
case "$target" in
  armv7) args_file="$browser_dir/args.gn"; out_dir="$src_dir/out/AnyKaraokeArm" ;;
  arm64) args_file="$browser_dir/args.arm64.gn"; out_dir="$src_dir/out/AnyKaraokeArm64" ;;
  *) echo "Unsupported target: $target (use armv7 or arm64)" >&2; exit 1 ;;
esac

if [ ! -d "$src_dir" ]; then
  echo "Chromium checkout not found: $src_dir" >&2
  exit 1
fi

mkdir -p "$out_dir"
cp "$args_file" "$out_dir/args.gn"
cd "$src_dir"
gn gen "$out_dir"
