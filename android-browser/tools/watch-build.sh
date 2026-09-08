#!/bin/sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
. "$script_dir/env.sh"

src_dir="$ANYKARAOKE_CHROMIUM_ROOT/src"
out_dir="out/AnyKaraokeArm"
apk="$src_dir/$out_dir/apks/ChromePublic.apk"

cd "$src_dir"

if pgrep -af '[s]iso ninja .*chrome_public_apk' | grep -Fq "$src_dir/third_party/siso/cipd/siso"; then
  echo "[완료/전체]와 남은 작업을 5초마다 표시합니다. 종료: Ctrl+C"
  third_party/siso/cipd/siso ps -C "$out_dir" -interval 5s -n 4
elif pgrep -f '[n]inja .*out/AnyKaraokeArm.*chrome_public_apk' >/dev/null; then
  echo "일반 Ninja 빌드가 실행 중입니다. 빌드 터미널에 [완료/전체]가 표시됩니다."
  pgrep -af '[a]utoninja|[n]inja .*chrome_public_apk'
elif [ -f "$apk" ]; then
  echo "빌드 완료"
  ls -lh "$apk"
else
  echo "빌드 프로세스가 없고 APK도 생성되지 않았습니다."
  exit 1
fi
