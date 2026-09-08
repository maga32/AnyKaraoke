#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd -- "$SCRIPT_DIR/.." && pwd)"
ADB="${ANYKARAOKE_ADB:-$HOME/.local/share/anykaraoke-tools/platform-tools/adb}"
DEVICE="${ANYKARAOKE_DEVICE:?Set ANYKARAOKE_DEVICE to the current wireless ADB address}"
PACKAGE="dev.pages.anykaraoke.experimental"
APP_DIR="files/anykaraoke-audio-poc"
REMOTE_DIR="/sdcard/Download/anykaraoke-audio-poc"

"$ADB" -s "$DEVICE" push "$PROJECT_DIR/extension" "$REMOTE_DIR"
"$ADB" -s "$DEVICE" shell run-as "$PACKAGE" mkdir -p "$APP_DIR"
for file in manifest.json service-worker.js start-capture.js pitch-control.js offscreen.html offscreen.js pitch-worklet.js; do
  "$ADB" -s "$DEVICE" shell \
    "run-as $PACKAGE sh -c 'cat > $APP_DIR/$file'" < "$PROJECT_DIR/extension/$file"
done
echo "Extension copied to $DEVICE:/data/user/0/$PACKAGE/$APP_DIR"
