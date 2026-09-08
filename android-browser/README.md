# AnyKaraoke Android experimental

`../android`의 normal 배포판에서 기기 제조사 제한으로 키 변경이 작동하지 않을 때 사용하는 Chromium 기반 대체 배포판이다. 기본 배포판은 `AnyKaraoke_normal.apk`이며 이 디렉터리의 산출물은 `AnyKaraoke_experimental-armv7.apk`다. Android 패키지명은 `dev.pages.anykaraoke.experimental`이므로 `dev.pages.anykaraoke`인 normal과 한 기기에 함께 설치할 수 있다.

탭 캡처, AudioWorklet 피치 변환, 자동재생, 새 방 시작, Chromium UI 숨김과 뒤로가기 후 재실행 오디오 재연결을 Chromecast with Google TV(Sabrina, Android 14)에서 확인했다. 10분 이상 장시간 안정성 검증은 별도로 남아 있다. Chromium checkout 기본 위치는 `$HOME/chromium-anykaraoke`이며 `ANYKARAOKE_CHROMIUM_ROOT`로 바꿀 수 있다.

`args.gn`은 실기기에서 확인한 32비트 `armeabi-v7a`에 맞춰 `target_cpu = "arm"`을 사용한다. 빌드 전 `VERSION`을 실제 Chromium commit으로 고정한다.

기본 빌드 병렬도는 14GiB RAM 환경의 OOM을 피하기 위해 1로 제한한다. 다른 값은 `ANYKARAOKE_BUILD_JOBS`로 지정한다. extension-core 빌드는 병렬도 4와 2에서 Siso 자체의 높은 메모리 사용량 때문에 종료됐다. Siso 산출물을 보존하기 위해 Siso와 병렬도 1을 유지하고 추가 스왑을 사용한다.

빌드 중 `tools/watch-build.sh`를 실행하면 Siso가 보고하는 `[완료/전체 (remaining: 남음)]`과 현재 작업을 5초마다 확인할 수 있다.

진행 순서:
1. 저장소 외부 Chromium checkout과 공식 Android 빌드 환경 구성
2. 수정 없는 chrome_public_apk 빌드 및 대상 기기 기본 실행 (완료)
3. 선택 revision의 Android extensions/tabCapture 지원과 권한 확인 (완료)
4. AnyKaraoke 탭 원키 재출력 및 Chromecast 10분 테스트 (진행 중)
5. gain AudioWorklet, 템포 유지 pitch shift, PitchControl 브리지
6. 전용 TV UI와 배포 구성

소스 전체는 이 디렉터리에 넣지 않는다. 구현 요구사항은 루트 AGENTS.md의 12절을 따른다.

## 새 Linux 환경에서 빌드

Chromium Android 공식 빌드 요구사항을 충족하는 x86-64 Linux, 충분한 디스크 공간(소스와 산출물에 100GB 이상 권장), Git, Python 3, Java 도구와 Android 빌드 의존성이 필요하다. 14GiB RAM 환경에서는 4GiB 이상의 swap을 준비하고 기본 병렬도 1을 유지한다.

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
android-browser/tools/build.sh
```

스크립트는 남은 AnyKaraoke 빌드 프로세스 정리, revision 확인, 패치 적용, GN 설정, ARMv7 APK 빌드와 `android-browser/dist/AnyKaraoke_experimental-armv7.apk` 복사 및 SHA-256 생성을 차례로 수행한다. `install-poc-extension.sh`는 과거 개발판을 확인하기 위한 보조 도구이며 최종 내장판에는 필요하지 않다.

```bash
export ANYKARAOKE_DEVICE=192.168.1.115:PORT
export ANYKARAOKE_ADB=/path/to/adb
android-browser/tools/install-poc-extension.sh
```
