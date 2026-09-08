let requested = false;
const documentId = crypto.randomUUID();

window.addEventListener("anykaraoke-set-pitch", event => {
  const value = event.detail?.semitones;
  if (!Number.isInteger(value) || value < -6 || value > 6) return;
  chrome.runtime.sendMessage(
    { type: "set-pitch", semitones: value, documentId },
    response => {
      if (chrome.runtime.lastError || !response?.ok) {
        console.error(
          "[AnyKaraoke] pitch update failed",
          chrome.runtime.lastError?.message || response?.error
        );
        return;
      }
      console.info("[AnyKaraoke] pitch applied", response.semitones);
    }
  );
});

document.addEventListener(
  "click",
  () => {
    if (requested) return;
    requested = true;
    console.log("[AnyKaraoke] user gesture received");
    chrome.runtime.sendMessage(
      { type: "start-passthrough", documentId },
      response => {
        if (chrome.runtime.lastError || !response?.ok) {
          requested = false;
          console.error(
            "[AnyKaraoke] capture failed:",
            chrome.runtime.lastError?.message || response?.error || "unknown error"
          );
        } else {
          console.info("[AnyKaraoke] tab audio passthrough started");
        }
      }
    );
  },
  { capture: true }
);
