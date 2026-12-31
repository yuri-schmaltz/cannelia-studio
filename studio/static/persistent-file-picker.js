(() => {
  // Chromium remembers the last directory used for a picker `id`. Reuse one
  // id so file inputs in Studio and Editor open in the same recent folder.
  if (typeof window.showOpenFilePicker !== "function") return;

  const nativePickerBypass = new WeakSet();
  const extensionMime = {
    ".apng": "image/apng", ".avif": "image/avif", ".bmp": "image/bmp", ".dib": "image/bmp", ".gif": "image/gif", ".heic": "image/heic", ".heif": "image/heif", ".ico": "image/vnd.microsoft.icon", ".cur": "image/vnd.microsoft.icon", ".jpe": "image/jpeg", ".jpeg": "image/jpeg", ".jfif": "image/jpeg", ".jpg": "image/jpeg", ".jxl": "image/jxl", ".png": "image/png", ".svg": "image/svg+xml", ".tif": "image/tiff", ".tiff": "image/tiff", ".webp": "image/webp", ".xbm": "image/x-xbitmap",
    ".aac": "audio/aac", ".ac3": "audio/ac3", ".aif": "audio/aiff", ".aiff": "audio/aiff", ".amr": "audio/amr", ".caf": "audio/x-caf", ".flac": "audio/flac", ".m4a": "audio/mp4", ".mid": "audio/midi", ".midi": "audio/midi", ".mka": "audio/x-matroska", ".mp3": "audio/mpeg", ".oga": "audio/ogg", ".ogg": "audio/ogg", ".opus": "audio/ogg", ".spx": "audio/ogg", ".wav": "audio/wav", ".weba": "audio/webm", ".wma": "audio/x-ms-wma",
    ".json": "application/json", ".zip": "application/zip", ".md": "text/markdown", ".markdown": "text/markdown", ".lrc": "text/plain", ".txt": "text/plain",
  };
  const wildcardExtensions = {
    "image/*": Object.keys(extensionMime).filter((ext) => extensionMime[ext].startsWith("image/")),
    "audio/*": Object.keys(extensionMime).filter((ext) => extensionMime[ext].startsWith("audio/")),
  };
  const mimeExtensions = {
    "image/apng": [".apng"], "image/avif": [".avif"], "image/bmp": [".bmp", ".dib"], "image/gif": [".gif"], "image/heic": [".heic"], "image/heif": [".heif"], "image/vnd.microsoft.icon": [".ico", ".cur"], "image/jpeg": [".jpg", ".jpeg", ".jpe", ".jfif"], "image/jxl": [".jxl"], "image/png": [".png"], "image/svg+xml": [".svg"], "image/tiff": [".tif", ".tiff"], "image/webp": [".webp"], "image/x-xbitmap": [".xbm"],
    "audio/aac": [".aac"], "audio/ac3": [".ac3"], "audio/aiff": [".aif", ".aiff"], "audio/amr": [".amr"], "audio/x-caf": [".caf"], "audio/flac": [".flac"], "audio/mp4": [".m4a"], "audio/midi": [".mid", ".midi"], "audio/x-matroska": [".mka"], "audio/mpeg": [".mp3"], "audio/ogg": [".oga", ".ogg", ".opus", ".spx"], "audio/wav": [".wav"], "audio/webm": [".weba"], "audio/x-ms-wma": [".wma"],
    "application/json": [".json"], "application/zip": [".zip"], "text/markdown": [".md", ".markdown"], "text/plain": [".txt", ".lrc"],
  };

  function pickerAcceptTypes(input) {
    const accepts = (input.accept || "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
    const grouped = new Map();
    const add = (mime, extension) => {
      if (!grouped.has(mime)) grouped.set(mime, new Set());
      grouped.get(mime).add(extension);
    };
    for (const value of accepts) {
      if (value.startsWith(".")) {
        add(extensionMime[value] || "application/octet-stream", value);
      } else if (wildcardExtensions[value]) {
        for (const extension of wildcardExtensions[value]) add(extensionMime[extension], extension);
      } else if (mimeExtensions[value]) {
        for (const extension of mimeExtensions[value]) add(value, extension);
      }
    }
    if (!grouped.size) return undefined;
    return [...grouped].map(([mime, extensions]) => ({
      description: mime,
      accept: { [mime]: [...extensions] },
    }));
  }

  document.addEventListener("click", async (event) => {
    const input = event.target?.closest?.('input[type="file"]');
    if (!input || nativePickerBypass.has(input)) return;
    event.preventDefault();
    try {
      const handles = await window.showOpenFilePicker({
        id: "cannelia-studio-last-open-folder",
        multiple: input.multiple,
        types: pickerAcceptTypes(input),
      });
      const transfer = new DataTransfer();
      for (const handle of handles) transfer.items.add(await handle.getFile());
      input.files = transfer.files;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    } catch (error) {
      if (error?.name === "AbortError") return;
      // Keep the browser picker available if the native API is rejected.
      nativePickerBypass.add(input);
      input.click();
      queueMicrotask(() => nativePickerBypass.delete(input));
    }
  }, true);
})();
