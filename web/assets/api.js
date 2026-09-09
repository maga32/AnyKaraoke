import { applyTranslations, t } from "/assets/i18n.js";
import { YOUTUBE_SEARCH_API_STORAGE_KEY } from "/assets/youtube-search-config.js";

applyTranslations();

const form = document.querySelector("#api-form");
const input = document.querySelector("#api-key");
const register = document.querySelector("#api-register");
const reset = document.querySelector("#api-reset");
const status = document.querySelector("#api-status");
const back = document.querySelector("#back-to-remote");

function validRemoteUrl(value) {
  try {
    const url = new URL(value, location.origin);
    return url.origin === location.origin && (url.pathname === "/remote" || url.pathname === "/remote/") ? url : null;
  } catch {
    return null;
  }
}

const returnUrl = validRemoteUrl(new URLSearchParams(location.search).get("return"));
if (returnUrl) back.href = returnUrl.href;

try {
  const referringUrl = new URL(document.referrer);
  if (!returnUrl && referringUrl.origin === location.origin && (referringUrl.pathname === "/remote" || referringUrl.pathname === "/remote/")) back.href = referringUrl.href;
} catch {}

back.addEventListener("click", event => {
  if (!window.opener) return;
  event.preventDefault();
  window.close();
});

try {
  input.value = localStorage.getItem(YOUTUBE_SEARCH_API_STORAGE_KEY) || "";
} catch {
  status.textContent = t("apiStorageUnavailable");
  status.dataset.state = "error";
}

async function validateApiKey(key) {
  const endpoint = new URL("https://www.googleapis.com/youtube/v3/videos");
  endpoint.searchParams.set("part", "id");
  endpoint.searchParams.set("id", "jNQXAC9IVRw");
  endpoint.searchParams.set("key", key);
  const response = await fetch(endpoint, { mode:"cors" });
  if (!response.ok) throw new Error("invalid-api-key");
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const key = input.value.trim();
  if (!key) return;
  register.disabled = true;
  reset.disabled = true;
  status.textContent = t("apiValidating");
  status.dataset.state = "loading";
  try {
    await validateApiKey(key);
  } catch {
    status.textContent = t("apiValidationFailed");
    status.dataset.state = "error";
    register.disabled = false;
    reset.disabled = false;
    return;
  }
  try {
    localStorage.setItem(YOUTUBE_SEARCH_API_STORAGE_KEY, key);
    input.value = key;
    status.textContent = t("apiSaved");
    status.dataset.state = "success";
  } catch {
    status.textContent = t("apiStorageUnavailable");
    status.dataset.state = "error";
  } finally {
    register.disabled = false;
    reset.disabled = false;
  }
});

reset.addEventListener("click", () => {
  try {
    localStorage.removeItem(YOUTUBE_SEARCH_API_STORAGE_KEY);
    input.value = "";
    status.textContent = t("apiRemoved");
    status.dataset.state = "success";
  } catch {
    status.textContent = t("apiStorageUnavailable");
    status.dataset.state = "error";
  }
});

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const temporary = document.createElement("textarea");
    temporary.value = value;
    temporary.style.position = "fixed";
    temporary.style.opacity = "0";
    document.body.append(temporary);
    temporary.select();
    const copied = document.execCommand("copy");
    temporary.remove();
    if (!copied) throw new Error("copy");
  }
}

document.querySelectorAll("[data-copy]").forEach(button => {
  button.addEventListener("click", async () => {
    try {
      await copyText(button.dataset.copy);
      status.textContent = t("siteCopied", { site:button.dataset.copy });
      status.dataset.state = "success";
    } catch {
      status.textContent = t("copyFailed");
      status.dataset.state = "error";
    }
  });
});
