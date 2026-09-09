# Chromecast baseline checklist

Target: Chromecast with Google TV (`sabrina`), Android 14 / API 34,
`armeabi-v7a`. Build Chromium with GN `target_cpu = "arm"`.

Record build success separately from runtime audio success.

- [x] Unmodified `chrome_public_apk` builds (`Build Succeeded: 17 steps`).
- [x] APK installs and starts on the target.
- [x] Relaunch closes the previous session and opens one normal tab at the base URL.
- [x] Chromium controls and Android system bars are hidden in the browsing screen.
- [x] AnyKaraoke main page loads and a remotely queued first song starts without
  pressing the YouTube player on the main screen.
- [x] Android extensions core, MV3 service worker, offscreen document and
  `tabCapture` stream creation are confirmed on the target.
- [x] Captured tab audio suppresses its original local output in the short device test.
- [ ] Unprocessed captured audio plays continuously for at least 10 minutes.
- [ ] No gaps, repeats, speed-up, accumulated latency, or duplicate audio occur.
- [ ] TV remote volume works down to zero.
- [x] Back/launch creates a fresh room and reconnects capture to the new page document.
- [ ] ARMv7·ARM64에서 normal 앱과 동일한 런처 아이콘이 표시된다.
- [ ] 앱 데이터를 지운 최초 실행에서도 Chromium 알림 권한 안내창과 Android 알림 권한 요청이 표시되지 않는다.
- [ ] 앱 데이터를 지운 최초 세로 실행에서도 Chromium 주소·탭 컨트롤이 다시 나타나지 않는다.
- [ ] 최초 일반 페이지 로드에서 Page Zoom 안내 말풍선이 나타나지 않고, 숨겨진 툴바의 회색 옴니박스 합성 화면도 남지 않는다.
- [ ] 최초 설치와 완전 종료 후 콜드 스타트에서 Google 새 탭 화면이 한 프레임도 나타나지 않고 AnyKaraoke가 한 번만 로드된다.
- [ ] Song change, background/restore, and capture shutdown clean up correctly over a long run.

## Baseline observations

- Build APK: `out/AnyKaraokeArm/apks/ChromePublic.apk`
- Distribution APK: `android-browser/dist/AnyKaraoke_experimental-armv7.apk`
- ARM64 distribution APK: `android-browser/dist/AnyKaraoke_experimental-arm64.apk`
- Extension-core APK SHA-256:
  `de34a2d430078b7a3b4646f9d753514d17a40e2c072b6cacaeb6d6c2b77b0c49`
- Target: Chromecast with Google TV (`sabrina`), Android 14 / API 34
- Launch arguments: `--disable-fre --no-first-run --no-default-browser-check`
- `https://AnyKaraoke.pages.dev/` loaded and generated a room on the device.
- The dedicated startup behavior was verified after force-stop/relaunch: the room ID
  changed and DevTools reported exactly one page target. A 1920x1080 screenshot
  confirmed that the address bar, bottom toolbar, status bar, and navigation bar
  were absent.
- On the target device, unpacked MV3 extension loading, a content script, service
  worker, offscreen document, and `tabCapture.getMediaStreamId()` were confirmed.
- Passthrough audio was heard normally with a live capture track. The initial
  short test had no audible duplication or interruption; the 10-minute test is
  still pending.
- The Sabrina Vulkan hardware video path repeatedly disconnected because its
  sync fence was invalid. `--disable-accelerated-video-decode` produced stable
  software-decoded video in the short test while tab capture remained active.
- The extension-core build uses `is_desktop_android = true`, which enables
  `enable_extensions_core`. The PoC unpacked extension ID is
  `gkgmpdihpjpjjoeehnhhkeclmjeplfek`.
- Launch uses `--load-extension` and Chromium's existing
  `--allowlisted-extension-id` development switch. Without the allowlist,
  `tabCapture` rejects a content-page click because it is not an extension action
  invocation.
- Runtime inspection confirmed an offscreen `AudioContext` in `running` state and
  an active, live, unmuted audio capture track. Audible output, original-output
  suppression and stability are deliberately not marked successful yet.
- Installation initially conflicted with the installed `com.jio.web.androidtv`
  package's `org.chromium.chrome.permission.DEBUG` ownership. The conflicting app
  was removed with user authorization before installation.
