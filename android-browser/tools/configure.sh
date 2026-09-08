#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
browser_dir=$(CDPATH= cd -- "$script_dir/.." && pwd)
. "$script_dir/env.sh"

src_dir="$ANYKARAOKE_CHROMIUM_ROOT/src"
out_dir="$src_dir/out/AnyKaraokeArm"

if [ ! -d "$src_dir" ]; then
  echo "Chromium checkout not found: $src_dir" >&2
  exit 1
fi

mkdir -p "$out_dir"
cp "$browser_dir/args.gn" "$out_dir/args.gn"
cd "$src_dir"
gn gen "$out_dir"
