let stream;
let context;
let shifter;
let currentSemitones = 0;
let appliedSemitones = 0;
let capturedDocumentId;
let pitchRequestId = 0;
const pendingPitchRequests = new Map();

function applyPitch(semitones) {
  if (!shifter) {
    return Promise.reject(new Error("pitch worklet unavailable"));
  }

  const requestId = ++pitchRequestId;
  shifter.port.postMessage({ semitones, requestId });
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      pendingPitchRequests.delete(requestId);
      reject(new Error("pitch worklet response timed out"));
    }, 2000);
    pendingPitchRequests.set(requestId, { resolve, timeout });
  });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "apply-pitch" && !sender.tab) {
    const captureIsCurrent =
      typeof message.documentId === "string" &&
      message.documentId === capturedDocumentId &&
      stream?.getAudioTracks().some(track => track.readyState === "live") &&
      context?.state === "running";
    if (!captureIsCurrent) {
      sendResponse({ ok: false, needsCapture: true });
      return;
    }
    currentSemitones = message.semitones;
    applyPitch(currentSemitones)
      .then(semitones => {
        console.log("[AnyKaraoke] offscreen pitch applied", semitones);
        sendResponse({ ok: true, semitones });
      })
      .catch(error => sendResponse({ ok: false, error: String(error) }));
    return true;
  }

  if (message?.type !== "consume-stream" || sender.tab) return;

  (async () => {
    stream?.getTracks().forEach(track => track.stop());
    await context?.close();

    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        mandatory: {
          chromeMediaSource: "tab",
          chromeMediaSourceId: message.streamId
        }
      },
      video: false
    });
    context = new AudioContext();
    await context.audioWorklet.addModule("pitch-worklet.js");
    shifter = new AudioWorkletNode(context, "karaoke-pitch-shifter");
    shifter.port.onmessage = event => {
      const requestId = event.data?.requestId;
      const request = pendingPitchRequests.get(requestId);
      if (!request || !Number.isFinite(event.data?.semitones)) return;
      clearTimeout(request.timeout);
      pendingPitchRequests.delete(requestId);
      appliedSemitones = event.data.semitones;
      request.resolve(appliedSemitones);
    };
    currentSemitones = message.semitones || 0;
    capturedDocumentId = message.documentId;
    context.createMediaStreamSource(stream).connect(shifter).connect(context.destination);
    await context.resume();
    await applyPitch(currentSemitones);
    console.log(
      "[AnyKaraoke] pitch worklet audio graph running",
      context.state
    );
    return { ok: true };
  })()
    .then(sendResponse)
    .catch(error => {
      console.error("[AnyKaraoke] offscreen failed", error);
      sendResponse({ ok: false, error: String(error) });
    });

  return true;
});
