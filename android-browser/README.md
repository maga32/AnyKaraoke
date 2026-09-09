# AnyKaraoke Android experimental

`../android`의 normal 배포판에서 기기 제조사 제한으로 키 변경이 작동하지 않을 때 사용하는 Chromium 기반 대체 배포판이다. 기본 배포판은 `AnyKaraoke_normal.apk`이며 이 디렉터리의 산출물은 `AnyKaraoke_experimental-armv7.apk`다. Android 패키지명은 `dev.pages.anykaraoke.experimental`이므로 `dev.pages.anykaraoke`인 normal과 한 기기에 함께 설치할 수 있다.

탭 캡처, AudioWorklet 피치 변환, 자동재생, 새 방 시작, Chromium UI 숨김과 뒤로가기 후 재실행 오디오 재연결을 Chromecast with Google TV(Sabrina, Android 14)에서 확인했다. 10분 이상 장시간 안정성 검증은 별도로 남아 있다. Chromium checkout 기본 위치는 `$HOME/chromium-anykaraoke`이며 `ANYKARAOKE_CHROMIUM_ROOT`로 바꿀 수 있다.

ARMv7과 ARM64는 normal 앱과 동일한 런처 아이콘을 사용한다. 전용 앱은 브라우저 알림을 사용하지 않으므로 Chromium 최초 실행의 알림 권한 안내창과 알림 권한 요청을 표시하지 않는다.

태블릿 compositor 초기화는 유지하되 별도로 합성되는 탭 스트립 scene overlay는 표시하지 않는다. 주소·탭 컨트롤은 Chromium이 다시 표시하더라도 실제 컨트롤과 화면 합성기에 예약된 상단 높이를 모두 0으로 유지하고 최상위 레이아웃 변경 시 재차 숨긴다. Android View 툴바를 숨긴 뒤에도 캐시된 옴니박스를 그리는 `TopToolbarSceneLayer`도 항상 억제한다. 숨겨진 메뉴 버튼을 기준으로 생성되는 Page Zoom IPH(`PageZoomIphController`)는 호출하지 않는다. 메인 화면의 리모컨 URL은 웹에서 새 창 링크로 제공되지만, experimental Chromium이 이를 시스템 브라우저로 넘기는 범용 외부 탐색 연결은 현재 적용하지 않는다.

콜드 스타트에서는 Chromium 새 탭을 만든 뒤 AnyKaraoke로 이동하지 않고, `createInitialTab()`이 처음부터 AnyKaraoke URL을 연다. 이후 native 초기화 단계에서는 URL을 다시 로드하지 않으므로 Google 새 탭 화면 노출과 방의 중복 생성을 막는다.

`args.gn`은 32비트 `armeabi-v7a`용 `target_cpu = "arm"`, `args.arm64.gn`은 ARMv8 64비트 `arm64-v8a`용 `target_cpu = "arm64"`를 사용한다. 빌드 전 `VERSION`을 실제 Chromium commit으로 고정한다.

빌드는 `ANYKARAOKE_BUILD_JOBS=4`로 병렬도 4를 사용한다. 메모리가 부족해 프로세스가 종료되면 병렬도를 낮추고 충분한 swap을 준비한다. ARMv7과 ARM64 빌드는 동시에 실행하지 않는다.

14GiB 메모리 환경에서 Chromium의 Android Lint와 ErrorProne이 각각 수 GB를 동시에 사용해 `-j1`에서도 OOM이 발생하므로 배포 GN 설정은 `android_static_analysis = "off"`를 사용한다. 이는 정적 분석 단계만 제외하며 APK 컴파일과 R8 최종 DEX·리소스 축소는 그대로 수행한다.

진행 순서:
1. 저장소 외부 Chromium checkout과 공식 Android 빌드 환경 구성
2. 수정 없는 chrome_public_apk 빌드 및 대상 기기 기본 실행 (완료)
3. 선택 revision의 Android extensions/tabCapture 지원과 권한 확인 (완료)
4. AnyKaraoke 탭 원키 재출력 및 Chromecast 10분 테스트 (진행 중)
5. gain AudioWorklet, 템포 유지 pitch shift, PitchControl 브리지
6. 전용 TV UI와 배포 구성

소스 전체는 이 디렉터리에 넣지 않는다. 구현 요구사항은 루트 AGENTS.md의 12절을 따른다.

## 새 Linux 환경에서 빌드

Chromium Android 공식 빌드 요구사항을 충족하는 x86-64 Linux, 충분한 디스크 공간(소스와 산출물에 100GB 이상 권장), Git, Python 3, Java 도구와 Android 빌드 의존성이 필요하다. 14GiB RAM 환경에서는 4GiB 이상의 swap을 준비한다.

```bash
git clone https://chromium.googlesource.com/chromium/tools/depot_tools.git ~/depot_tools
export PATH="$HOME/depot_tools:$PATH"
mkdir -p ~/chromium-anykaraoke
cd ~/chromium-anykaraoke
fetch --no-history android
cd src
git checkout 99bfad839a73c8e464f97c0a439c62df17df0e2d
gclient sync -D
```

AnyKaraoke 저장소로 돌아와 checkout 위치를 지정하고 빌드한다.

```bash
cd /path/to/AnyKaraoke
export ANYKARAOKE_CHROMIUM_ROOT="$HOME/chromium-anykaraoke"
export ANYKARAOKE_DEPOT_TOOLS="$HOME/depot_tools"
export ANYKARAOKE_BUILD_JOBS=4
android-browser/tools/build.sh armv7
android-browser/tools/build.sh arm64
```

스크립트는 남은 AnyKaraoke 빌드 프로세스 정리, revision 확인, 패치 적용, GN 설정, APK 빌드와 `android-browser/dist` 복사 및 SHA-256 생성을 차례로 수행한다. `armv7`은 `AnyKaraoke_experimental-armv7.apk`, `arm64`는 `AnyKaraoke_experimental-arm64.apk`를 만든다. `install-poc-extension.sh`는 과거 개발판을 확인하기 위한 보조 도구이며 최종 내장판에는 필요하지 않다.

## 장시간 빌드 실행과 진행 상황

Chromium 다운로드·동기화·빌드와 장시간 실기기 테스트는 사용자의 데스크톱에 보이는 실제 외부 터미널에서 실행한다. Codex 내부 실행 세션이나 보이지 않는 백그라운드 프로세스에서 실행하지 않는다. 외부 터미널을 열었다고 보고하기 전에는 그 터미널의 고유 작업 프로세스가 실제로 생성됐는지 확인한다.

빌드를 시작하기 전 `tools/cleanup-build.sh`가 이 Chromium checkout에 남아 있는 Siso, Ninja, Java 빌드 서버와 분석 프로세스를 정리한다. 다른 checkout이나 다른 작업의 프로세스는 종료하지 않는다.

에이전트는 장시간 작업을 시작한 뒤 출력을 반복 조회하거나 완료될 때까지 감시하지 않는다. 사용자가 명시적으로 감시를 요청하지 않는 한, 사용자가 아래 명령으로 진행 상황을 직접 확인하고 완료 또는 실패를 알린 뒤 에이전트가 결과를 한 번 검증한다.

ARMv7 진행률:

```bash
cd /path/to/AnyKaraoke
android-browser/tools/watch-build.sh armv7
```

ARM64 진행률:

```bash
cd /path/to/AnyKaraoke
android-browser/tools/watch-build.sh arm64
```

프로세스 존재 여부만 확인할 때는 자기 자신이 검색 결과에 포함되지 않도록 `[n]inja`처럼 작성한다.

```bash
pgrep -af '[a]utoninja.*AnyKaraokeArm|[s]iso ninja.*AnyKaraokeArm|[n]inja .*AnyKaraokeArm' || echo '빌드 프로세스 종료됨'
```

```bash
export ANYKARAOKE_DEVICE=192.168.1.115:PORT
export ANYKARAOKE_ADB=/path/to/adb
android-browser/tools/install-poc-extension.sh
```
