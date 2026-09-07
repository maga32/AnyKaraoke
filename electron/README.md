# AnyKaraoke Desktop

AnyKaraoke Desktop is a minimal Electron shell for `https://AnyKaraoke.pages.dev/`. It captures only the app's own Chromium frame audio, suppresses the unprocessed local output, and sends the captured track through the existing web pitch receiver.

## Development

```bash
cd electron
npm install
npm start
```

To use the local web server instead of the deployed site:

```bash
ANYKARAOKE_URL=http://127.0.0.1:5500 npm start
```

The website remains authoritative for UI and playback. The preload exposes only `PitchControl.setPitch(semitones)` and `AppControl.toggleFullscreen()` and does not expose Node.js to remote content.

The app starts as a regular 1280×720 resizable window with the native title bar and close button. Full screen is entered or exited only when the user presses the full-screen button provided by the website.

On Linux Wayland sessions the website's full-screen control maximizes and
restores the normal window instead of invoking Electron's native full-screen
transition. Other Linux sessions retain native full screen.

Development windows, packaged Windows/Linux windows, macOS app bundles, and the macOS Dock use the shared AnyKaraoke 512px app icon from the web assets.

## Packages

Request every configured OS and architecture in one command:

```bash
npm run dist
```

This writes all successfully generated packages to `electron/dist/`. A macOS host is required to generate `.dmg` files; Electron cannot create macOS packages on Windows or Linux. The individual commands below remain available for building or retrying one target:

```bash
npm run dist:win:x64
npm run dist:win:arm64
npm run dist:mac:x64
npm run dist:mac:arm64
npm run dist:linux:x64
npm run dist:linux:arm64
```

Release artifacts are written to `electron/dist/` and are not committed to Git.

- Windows: portable `.exe`
- macOS: `.dmg`
- Linux: portable `.tar.gz`

Linux archives do not require installation or FUSE. Extract the archive and run
the `anykaraoke-desktop` executable inside it. Separate x64 and ARM64 archives
are provided.

The two macOS architectures are intentionally published separately. Code signing and notarization credentials can be added for public distribution later.
