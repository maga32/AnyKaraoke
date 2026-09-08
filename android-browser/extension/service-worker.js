async function ensureOffscreenDocument() {
  if (await chrome.offscreen.hasDocument()) return;
  await chrome.offscreen.createDocument({
    url: "offscreen.html",
    reasons: ["USER_MEDIA", "AUDIO_PLAYBACK"],
    justification: "Play captured AnyKaraoke tab audio through Web Audio"
  });
}

let currentSemitones = 0;
let passthroughPromise;
let passthroughDocumentId;

async function ensurePassthrough(tabId, documentId, force = false) {
  if (!force && passthroughPromise && passthroughDocumentId === documentId) {
    return passthroughPromise;
  }
  passthroughDocumentId = documentId;

  passthroughPromise = (async () => {
    console.log("[AnyKaraoke] capture requested", tabId, documentId);
    await ensureOffscreenDocument();
    console.log("[AnyKaraoke] offscreen document ready");
    const streamId = await chrome.tabCapture.getMediaStreamId({
      targetTabId: tabId
    });
    console.log("[AnyKaraoke] tab stream id created");
    const result = await chrome.runtime.sendMessage({
      type: "consume-stream",
      streamId,
      documentId,
      semitones: currentSemitones
    });
    if (!result?.ok) throw new Error(result?.error || "offscreen capture failed");
    console.log("[AnyKaraoke] passthrough active");
  })();

  try {
    await passthroughPromise;
  } catch (error) {
    passthroughPromise = undefined;
    passthroughDocumentId = undefined;
    throw error;
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "set-pitch") {
    if (!Number.isInteger(message.semitones) ||
        message.semitones < -6 || message.semitones > 6 ||
        typeof message.documentId !== "string") return;
    currentSemitones = message.semitones;
    (async () => {
      if (!sender.tab?.id) throw new Error("AnyKaraoke tab unavailable");
      let result;
      try {
        result = await chrome.runtime.sendMessage({
          type: "apply-pitch",
          semitones: currentSemitones,
          documentId: message.documentId
        });
      } catch {}
      if (!result?.ok) {
        await ensurePassthrough(sender.tab.id, message.documentId, true);
        result = await chrome.runtime.sendMessage({
          type: "apply-pitch",
          semitones: currentSemitones,
          documentId: message.documentId
        });
      }
      if (!result?.ok) throw new Error(result?.error || "pitch receiver unavailable");
      console.log("[AnyKaraoke] pitch forwarded", result.semitones);
      return result;
    })().then(sendResponse).catch(error => {
      sendResponse({ ok: false, error: String(error) });
    });
    return true;
  }

  if (message?.type !== "start-passthrough" || !sender.tab?.id ||
      typeof message.documentId !== "string") return;

  (async () => {
    await ensurePassthrough(sender.tab.id, message.documentId);
    return { ok: true };
  })()
    .then(sendResponse)
    .catch(error => {
      console.error("[AnyKaraoke] capture failed", error);
      sendResponse({ ok: false, error: String(error) });
    });

  return true;
});
