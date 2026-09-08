# AnyKaraoke Android normal

AnyKaraoke의 Android 기본 배포판이다. Android 10(API 29) 이상에서 동작하며 시스템 WebView로 `https://AnyKaraoke.pages.dev/`를 연다.

Android 패키지명은 normal이 `dev.pages.anykaraoke`, experimental이 `dev.pages.anykaraoke.experimental`이다. 두 버전을 한 기기에 함께 설치할 수 있으며 앱 데이터와 권한은 서로 분리된다.

- 앱 실행 직후 안내창에서 확인하면 Android 화면·오디오 캡처 승인을 요청한다.
- Android 14 이상에서는 전체 화면 캡처만 요청한다.
- `AudioPlaybackCapture`로 미디어 오디오를 받고 `AudioTrack` `PlaybackParams`로 속도를 유지하며 키를 변경한다.
- 처리 중에는 원음을 음소거하고, 중지하면 앱이 바꾼 음량과 음소거 상태를 복구한다.
- 네이티브 ABI별 라이브러리가 없으므로 `AnyKaraoke_normal.apk` 하나가 ARMv7, ARM64 및 x86 계열 Android 기기에 공통으로 설치된다.
- Chromium 엔진을 포함하지 않아 experimental 배포판보다 용량이 훨씬 작다.

기기 제조사의 캡처 정책이나 오디오 구현에 따라 키 변경이 작동하지 않을 수 있다. 그 경우 `/android-browser`의 `AnyKaraoke_experimental-armv7.apk`를 사용한다.

## 빌드

JDK 17과 Android SDK 35가 필요하다. 저장소를 내려받은 후 다음 명령 하나로 release APK와 SHA-256 파일을 만든다.

```bash
cd android
./tools/build.sh
```

산출물:

- `android/dist/AnyKaraoke_normal.apk`
- `android/dist/AnyKaraoke_normal.apk.sha256`

`release` 빌드는 현재 재현 가능한 개발 서명을 사용한다. 스토어 배포 시에는 저장소 밖의 배포용 키로 교체해야 한다.

## 설치·진단

```bash
adb install -r dist/AnyKaraoke_normal.apk
adb logcat -s AnyKaraokeCapture
```

화면 캡처 승인 창에서 오디오 공유를 허용해야 한다.
