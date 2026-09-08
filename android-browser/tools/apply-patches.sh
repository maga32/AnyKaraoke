#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
browser_dir=$(CDPATH= cd -- "$script_dir/.." && pwd)
. "$script_dir/env.sh"

src_dir="$ANYKARAOKE_CHROMIUM_ROOT/src"
expected_revision=$(sed -n '/^[0-9a-f][0-9a-f]*$/p' "$browser_dir/VERSION" | head -n 1)
actual_revision=$(git -C "$src_dir" rev-parse HEAD)

if [ "$actual_revision" != "$expected_revision" ]; then
  echo "Chromium revision mismatch" >&2
  echo "expected: $expected_revision" >&2
  echo "actual:   $actual_revision" >&2
  exit 1
fi

for patch in "$browser_dir"/patches/*.patch; do
  if git -C "$src_dir" apply --check "$patch" 2>/dev/null; then
    git -C "$src_dir" apply "$patch"
    echo "Applied $(basename "$patch")"
  elif git -C "$src_dir" apply --reverse --check "$patch" 2>/dev/null; then
    echo "Already applied $(basename "$patch")"
  else
    echo "Patch cannot be applied cleanly: $patch" >&2
    exit 1
  fi
done
