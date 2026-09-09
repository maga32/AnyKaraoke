# AnyKaraoke Android normal

AnyKaraoke의 Android 기본 배포판이다. Android 10(API 29) 이상에서 동작하며 시스템 WebView로 `https://AnyKaraoke.pages.dev/`를 연다.

Android 패키지명은 normal이 `dev.pages.anykaraoke`, experimental이 `dev.pages.anykaraoke.experimental`이다. 두 버전을 한 기기에 함께 설치할 수 있으며 앱 데이터와 권한은 서로 분리된다.

- 앱 실행 직후 안내창에서 확인하면 Android 화면·오디오 캡처 승인을 요청한다.
- Android 14 이상에서는 전체 화면 캡처만 요청한다.
- `AudioPlaybackCapture`로 이 앱의 WebView 오디오를 받고 `AudioTrack` `PlaybackParams`로 속도를 유지하며 키를 변경한다.
- 처리 중에는 원음을 음소거하고, 변환음은 재캡처되지 않는 접근성 오디오 경로로 출력한다.
- 휴대폰 화면에 앱이 활성화되어 있는 동안 하드웨어 음량 키를 직접 받아 변환음의 크기를 0부터 조절한다. Samsung DeX가 `MediaSession` 원격 음량 콜백을 전달하지 않는 경우에도 같은 방식으로 동작한다.
- 캡처 시작 시 미디어 음량을 변환음 시작 음량으로 사용한다. 미디어 스트림이 이미 음소거되어 0으로 읽히면 마지막 변환음 음량을 복원한다.
- 처리 중 Samsung 시스템이 원음 음소거를 풀면 다시 음소거해 원음과 변환음의 중복 재생을 막는다. 정상 중지 시 앱이 바꾼 음량과 음소거 상태를 복구하고, 비정상 종료로 음소거가 남으면 다음 실행 시 복구한다.
- 네이티브 ABI별 라이브러리가 없으므로 `AnyKaraoke_normal.apk` 하나가 ARMv7, ARM64 및 x86 계열 Android 기기에 공통으로 설치된다.
- Chromium 엔진을 포함하지 않아 experimental 배포판보다 용량이 훨씬 작다.

Samsung 실기기에서 휴대폰 자체 재생, HDMI 화면 공유, DeX의 정상 속도 재생·출력·키 변경·음량 조절을 확인했다. Bluetooth A2DP 이어폰 연결 시에는 변환음과 일반 미디어 모두 이어폰으로 선택되는 것도 확인했다. 다른 제조사의 캡처 정책이나 오디오 구현에 따라 키 변경이 작동하지 않을 수 있으며, 그 경우 `/android-browser`의 기기 ABI에 맞는 experimental APK를 사용한다.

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

실기기 확인 시에는 휴대폰 자체 재생, Bluetooth 이어폰, HDMI 화면 공유, Samsung DeX를 각각 확인한다. 각 환경에서 정상 속도, 원음 중복 없음, 키 변경, 음량 0까지 내리기와 다시 올리기, 앱 종료 후 다른 앱의 미디어 음량 복구를 확인한다.
