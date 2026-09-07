const { contextBridge, ipcRenderer } = require("electron");

const CHANNEL_PREFIX = "anykaraoke-pitch-";
let activeRoom = "";
let channel = null;

function currentRoom() {
  const room = new URLSearchParams(location.search).get("room") || "";
  return /^[A-Za-z0-9-]{16,64}$/.test(room) ? room : "";
}

function getPitchChannel() {
  const room = currentRoom();
  if (!room) return null;
  if (channel && activeRoom === room) return channel;
  channel?.close();
  activeRoom = room;
  channel = new BroadcastChannel(`${CHANNEL_PREFIX}${room}`);
  return channel;
}

function sendPitch(value) {
  if (!Number.isFinite(value)) return;
  const semitones = Math.max(-6, Math.min(6, Math.trunc(value)));
  getPitchChannel()?.postMessage({ type: "pitch", semitones });
  ipcRenderer.send("pitch:set", semitones);
}

contextBridge.exposeInMainWorld("PitchControl", Object.freeze({
  setPitch: sendPitch
}));

contextBridge.exposeInMainWorld("AppControl", Object.freeze({
  toggleFullscreen: () => ipcRenderer.invoke("window:toggle-fullscreen")
}));

ipcRenderer.on("pitch:update", (_event, value) => {
  sendPitch(value);
});

window.addEventListener("DOMContentLoaded", () => {
  if (location.pathname !== "/pitch/" && location.pathname !== "/pitch/index.html") return;
  const status = document.querySelector("#status");
  if (!status) return;
  const report = () => {
    ipcRenderer.send("receiver:status", {
      state: status.dataset.state || "",
      message: status.textContent || ""
    });
  };
  new MutationObserver(report).observe(status, {
    attributes: true,
    childList: true,
    characterData: true,
    subtree: true
  });
  report();
});

window.addEventListener("beforeunload", () => {
  channel?.close();
  channel = null;
});
