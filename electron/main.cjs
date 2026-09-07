const { app, BrowserWindow, ipcMain, session, shell } = require("electron");
const path = require("node:path");

const DEFAULT_APP_URL = "https://anykaraoke.pages.dev/";
const ROOM_PATTERN = /^[A-Za-z0-9-]{16,64}$/;
const PRELOAD_PATH = path.join(__dirname, "preload.cjs");
const APP_ICON_PATH = app.isPackaged
  ? path.join(process.resourcesPath, "icon.png")
  : path.resolve(__dirname, "../web/assets/icons/icon-512.png");

let mainWindow = null;
let receiverWindow = null;
let receiverGeneration = 0;
let lastPitch = 0;
let receiverRestartTimer = null;
let convertingMacMaximize = false;
const useLinuxWaylandMaximizeForFullscreen = process.platform === "linux" &&
  (process.env.XDG_SESSION_TYPE === "wayland" || Boolean(process.env.WAYLAND_DISPLAY));

function isMainWindowFullScreen() {
  if (!mainWindow || mainWindow.isDestroyed()) return false;
  if (useLinuxWaylandMaximizeForFullscreen) return mainWindow.isMaximized();
  return process.platform === "darwin"
    ? mainWindow.isSimpleFullScreen()
    : mainWindow.isFullScreen();
}

function setMainWindowFullScreen(enabled) {
  if (!mainWindow || mainWindow.isDestroyed()) return false;
  if (useLinuxWaylandMaximizeForFullscreen) {
    // Electron's native Wayland fullscreen transition freezes the tested GNOME
    // session. Maximizing avoids that compositor path and remains reversible.
    if (enabled) mainWindow.maximize();
    else mainWindow.unmaximize();
  } else if (process.platform === "darwin") {
    mainWindow.setSimpleFullScreen(enabled);
  } else {
    mainWindow.setFullScreen(enabled);
  }
  return isMainWindowFullScreen();
}

function appUrl() {
  const candidate = process.env.ANYKARAOKE_URL || DEFAULT_APP_URL;
  const url = new URL(candidate);
  const localDevelopment = url.protocol === "http:" && (
    url.hostname === "127.0.0.1" ||
    url.hostname === "localhost" ||
    /^192\.168\.\d{1,3}\.\d{1,3}$/.test(url.hostname)
  );
  if (url.protocol !== "https:" && !localDevelopment) {
    throw new Error("ANYKARAOKE_URL must use HTTPS or a local development address.");
  }
  return url;
}

const baseUrl = appUrl();
const allowedOrigin = baseUrl.origin;

function isAllowedUrl(value) {
  try {
    return new URL(value).origin === allowedOrigin;
  } catch {
    return false;
  }
}

function roomFromUrl(value) {
  try {
    const room = new URL(value).searchParams.get("room") || "";
    return ROOM_PATTERN.test(room) ? room : "";
  } catch {
    return "";
  }
}

function openExternal(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") {
      void shell.openExternal(url.href);
    }
  } catch {
    // Ignore malformed links from remote content.
  }
}

function secureWindow(window) {
  window.webContents.setWindowOpenHandler(({ url }) => {
    openExternal(url);
    return { action: "deny" };
  });
  window.webContents.on("will-navigate", (event, url) => {
    if (isAllowedUrl(url)) return;
    event.preventDefault();
    openExternal(url);
  });
}

function configureCapture() {
  const appSession = session.defaultSession;

  appSession.setPermissionCheckHandler((webContents, permission, requestingOrigin) => {
    if (!isAllowedUrl(requestingOrigin)) return false;
    if (permission === "fullscreen") return webContents === mainWindow?.webContents;
    if (permission === "display-capture" || permission === "media") {
      return webContents === receiverWindow?.webContents;
    }
    return false;
  });
  appSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
    const requestingUrl = details.requestingUrl || webContents?.getURL() || "";
    if (!isAllowedUrl(requestingUrl)) {
      callback(false);
      return;
    }
    if (permission === "fullscreen") {
      callback(webContents === mainWindow?.webContents);
      return;
    }
    if (permission === "display-capture" || permission === "media") {
      callback(webContents === receiverWindow?.webContents);
      return;
    }
    callback(false);
  });
  appSession.setDisplayMediaRequestHandler((request, callback) => {
    const receiverFrame = receiverWindow?.webContents.mainFrame;
    const targetFrame = findAudioFrame();
    const validRequest = isAllowedUrl(request.securityOrigin) &&
      request.frame?.frameTreeNodeId === receiverFrame?.frameTreeNodeId;
    if (!validRequest || !targetFrame || targetFrame.detached || targetFrame.isDestroyed()) {
      console.error("Rejected AnyKaraoke audio capture request", {
        allowedOrigin: isAllowedUrl(request.securityOrigin),
        receiverFrame: request.frame?.frameTreeNodeId === receiverFrame?.frameTreeNodeId,
        targetFrame: Boolean(targetFrame)
      });
      callback({});
      return;
    }
    callback({
      video: request.frame,
      audio: targetFrame,
      enableLocalEcho: false
    });
  });
}

function isYouTubeEmbedFrame(frame) {
  try {
    const url = new URL(frame.url);
    const youtubeHost = url.hostname === "www.youtube.com" ||
      url.hostname === "www.youtube-nocookie.com";
    return youtubeHost && url.pathname.startsWith("/embed/");
  } catch {
    return false;
  }
}

function findAudioFrame() {
  const root = mainWindow?.webContents.mainFrame;
  if (!root || root.detached || root.isDestroyed()) return null;
  return root.framesInSubtree.find(frame => !frame.detached && !frame.isDestroyed() && isYouTubeEmbedFrame(frame)) || root;
}

function scheduleReceiverRestart() {
  clearTimeout(receiverRestartTimer);
  receiverRestartTimer = setTimeout(() => {
    receiverRestartTimer = null;
    void startReceiver();
  }, 300);
}

async function startReceiver() {
  const generation = ++receiverGeneration;
  if (!mainWindow || mainWindow.isDestroyed()) return;

  const currentUrl = await mainWindow.webContents.executeJavaScript("location.href");
  const room = roomFromUrl(currentUrl);
  if (!room || generation !== receiverGeneration) return;

  const previousReceiver = receiverWindow;
  receiverWindow = null;
  previousReceiver?.destroy();
  const currentReceiver = new BrowserWindow({
    show: false,
    width: 520,
    height: 420,
    icon: APP_ICON_PATH,
    webPreferences: {
      preload: PRELOAD_PATH,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false
    }
  });
  receiverWindow = currentReceiver;
  secureWindow(currentReceiver);

  currentReceiver.on("closed", () => {
    if (receiverWindow === currentReceiver) receiverWindow = null;
  });
  currentReceiver.webContents.on("did-finish-load", async () => {
    if (currentReceiver.isDestroyed() || receiverWindow !== currentReceiver) return;
    currentReceiver.webContents.send("pitch:update", lastPitch);
    try {
      await currentReceiver.webContents.executeJavaScript(
        "document.querySelector('#start')?.click()",
        true
      );
    } catch (error) {
      console.error("Could not start the AnyKaraoke audio receiver:", error);
      if (!currentReceiver.isDestroyed()) currentReceiver.show();
    }
  });

  const receiverUrl = new URL("/pitch/", baseUrl);
  receiverUrl.searchParams.set("room", room);
  await currentReceiver.loadURL(receiverUrl.href);
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    show: false,
    width: 1280,
    height: 720,
    minWidth: 800,
    minHeight: 450,
    fullscreen: false,
    fullscreenable: true,
    maximizable: true,
    icon: APP_ICON_PATH,
    autoHideMenuBar: true,
    backgroundColor: "#08070b",
    webPreferences: {
      preload: PRELOAD_PATH,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false
    }
  });
  mainWindow.center();
  mainWindow.setMenuBarVisibility(false);
  secureWindow(mainWindow);

  // Some macOS configurations deliver the green title-bar button as a zoom
  // (maximize) action. Treat that action as the full-screen choice expected by
  // this player instead of leaving a maximized window with the menu bar visible.
  if (process.platform === "darwin") {
    mainWindow.on("maximize", () => {
      if (convertingMacMaximize || isMainWindowFullScreen()) return;
      convertingMacMaximize = true;
      mainWindow.unmaximize();
      setMainWindowFullScreen(true);
      convertingMacMaximize = false;
    });
  }

  mainWindow.once("ready-to-show", () => mainWindow?.show());
  mainWindow.webContents.on("did-finish-load", () => {
    void startReceiver();
  });
  mainWindow.webContents.on("did-frame-navigate", (_event, url, _code, _status, isMainFrame) => {
    if (isMainFrame) return;
    try {
      const frameUrl = new URL(url);
      const youtubeHost = frameUrl.hostname === "www.youtube.com" ||
        frameUrl.hostname === "www.youtube-nocookie.com";
      if (youtubeHost && frameUrl.pathname.startsWith("/embed/")) scheduleReceiverRestart();
    } catch {
      // Ignore non-URL frame navigations.
    }
  });
  mainWindow.on("closed", () => {
    receiverGeneration += 1;
    clearTimeout(receiverRestartTimer);
    receiverRestartTimer = null;
    receiverWindow?.destroy();
    receiverWindow = null;
    mainWindow = null;
  });
  void mainWindow.loadURL(baseUrl.href);
}

ipcMain.on("pitch:set", (event, value) => {
  if (!event.senderFrame || !isAllowedUrl(event.senderFrame.url)) return;
  if (!Number.isFinite(value)) return;
  lastPitch = Math.max(-6, Math.min(6, Math.trunc(value)));
  if (receiverWindow && !receiverWindow.isDestroyed() && event.sender !== receiverWindow.webContents) {
    receiverWindow.webContents.send("pitch:update", lastPitch);
  }
});

ipcMain.on("receiver:status", (event, status) => {
  if (!receiverWindow || event.sender !== receiverWindow.webContents) return;
  if (!status || status.state !== "error") return;
  console.error("AnyKaraoke receiver:", String(status.message || "Unknown audio error"));
  receiverWindow.show();
});

ipcMain.handle("window:toggle-fullscreen", event => {
  const senderUrl = event.senderFrame?.url || event.sender.getURL();
  if (!mainWindow || event.sender !== mainWindow.webContents || !isAllowedUrl(senderUrl)) {
    return false;
  }
  return setMainWindowFullScreen(!isMainWindowFullScreen());
});

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.whenReady().then(() => {
    app.setAppUserModelId("dev.pages.anykaraoke.desktop");
    app.dock?.setIcon(APP_ICON_PATH);
    configureCapture();
    createMainWindow();
  });

  app.on("second-instance", () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });
  app.on("window-all-closed", () => app.quit());
}
