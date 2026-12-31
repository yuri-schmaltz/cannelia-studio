/* Health and hardware status polling for the application status bar. */
(() => {
  const $ = (id) => document.getElementById(id);
  let systemRequest = 0;
  let healthRequest = 0;

  function tt(key) {
    return typeof window.t === "function" ? window.t(key) : key;
  }

  const comfyStartButton = $("btn-start-comfy");
  const comfyStatus = $("sys-comfy");
  let comfyStartTimer = 0;

  function setComfyStartIdle() {
    window.clearTimeout(comfyStartTimer);
    if (!comfyStartButton) return;
    comfyStartButton.dataset.startState = "idle";
    comfyStartButton.textContent = tt("comfy.start");
    comfyStartButton.title = tt("comfy.startTitle");
    comfyStartButton.disabled = false;
    comfyStartButton.removeAttribute("aria-busy");
  }

  function syncComfyStartVisibility() {
    if (!comfyStartButton || !comfyStatus) return;
    const isOnline = ["on", "ok", "online", "ready"].includes(comfyStatus.textContent.trim().toLowerCase());
    comfyStatus.classList.toggle("is-on", isOnline);
    comfyStatus.classList.toggle("is-off", ["off", "offline", "error"].includes(comfyStatus.textContent.trim().toLowerCase()));
    comfyStartButton.hidden = isOnline;
    if (isOnline) setComfyStartIdle();
  }

  function setComfyStartTimer(delay) {
    window.clearTimeout(comfyStartTimer);
    comfyStartTimer = window.setTimeout(setComfyStartIdle, delay);
  }

  async function startComfy() {
    if (!comfyStartButton || comfyStartButton.disabled) return;
    comfyStartButton.dataset.startState = "starting";
    comfyStartButton.disabled = true;
    comfyStartButton.setAttribute("aria-busy", "true");
    comfyStartButton.textContent = tt("comfy.starting");
    comfyStartButton.title = tt("comfy.startTitle");
    try {
      const response = await fetch("/api/comfy/start", { method: "POST" });
      const payload = await response.json().catch(() => ({}));
      const data = payload && typeof payload === "object" && !Array.isArray(payload) ? payload : {};
      if (!response.ok) throw new Error(data.detail || tt("comfy.httpError").replace("{status}", String(response.status)));
      if (!data.ok) throw new Error(data.error || data.status || tt("comfy.startRequestFailed"));
      if (data.status === "already_running") {
        comfyStartButton.dataset.startState = "running";
        comfyStartButton.textContent = tt("comfy.running");
        comfyStartButton.title = tt("comfy.alreadyRunningTitle");
        comfyStartButton.removeAttribute("aria-busy");
        setComfyStartTimer(1500);
      } else {
        comfyStartButton.dataset.startState = "starting";
        comfyStartButton.textContent = tt("comfy.starting");
        setComfyStartTimer(8000);
      }
    } catch (error) {
      comfyStartButton.dataset.startState = "retry";
      comfyStartButton.textContent = tt("comfy.retry");
      comfyStartButton.title = tt("comfy.startFailedTitle").replace("{error}", () => error.message || tt("comfy.requestFailed"));
      comfyStartButton.disabled = false;
      comfyStartButton.removeAttribute("aria-busy");
      if (comfyStatus) comfyStatus.textContent = "error";
      syncComfyStartVisibility();
    }
  }

  async function refreshHealth() {
    const request = ++healthRequest;
    try {
      const response = await fetch("/api/health");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const health = await response.json();
      if (request !== healthRequest || typeof health?.comfy !== "boolean") return;
      const pill = $("comfy-pill");
      if (!pill) return;
      pill.textContent = health.comfy ? tt("comfy.online") : tt("comfy.offline");
      pill.classList.toggle("on", health.comfy);
      pill.classList.toggle("off", !health.comfy);
    } catch {
      if (request === healthRequest && $("comfy-pill")) {
        $("comfy-pill").textContent = tt("comfy.unknown");
      }
    }
  }

  function setMeter(id, percent) {
    const meter = $(`sys-${id}-meter`);
    if (!meter) return;
    meter.hidden = !Number.isFinite(percent);
    if (!meter.hidden) meter.value = Math.min(100, Math.max(0, percent));
  }

  async function pollSystem() {
    const request = ++systemRequest;
    try {
      const response = await fetch("/api/system");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const system = await response.json();
      if (request !== systemRequest || !system || typeof system !== "object") return;
      for (const [id, percent] of [
        ["cpu", system.cpu_percent], ["ram", system.ram_percent],
        ["gpu", system.gpu_util], ["vram", system.vram_percent],
      ]) setMeter(id, percent);

      const cpu = $("sys-cpu");
      if (cpu) cpu.textContent = `${system.cpu_percent ?? "—"}%`;
      const ram = $("sys-ram");
      if (ram) {
        ram.textContent = system.ram_used_gb != null ? `${system.ram_used_gb}/${system.ram_total_gb}G` : "—";
        ram.title = system.ram_percent != null
          ? `${system.ram_used_gb} / ${system.ram_total_gb} GB (${system.ram_percent}%)` : "";
      }
      const gpu = $("sys-gpu");
      if (gpu) {
        const raw = String(system.gpu_name || "GPU");
        const short = raw.replace(/^NVIDIA GeForce\s+/i, "").replace(/^NVIDIA\s+/i, "");
        const util = system.gpu_util != null ? ` ${Math.round(system.gpu_util)}%` : "";
        gpu.textContent = `${short}${util}`;
        gpu.title = raw + (system.gpu_util != null ? ` · ${Math.round(system.gpu_util)}%` : "");
      }
      window.h3VramTotalGb = system.vram_total_gb;
      const vram = $("sys-vram");
      if (vram) {
        vram.textContent = system.vram_total_gb != null
          ? `${system.vram_used_gb}/${system.vram_total_gb}G` : "—";
        vram.title = system.vram_percent != null
          ? `${system.vram_used_gb} / ${system.vram_total_gb} GB (${system.vram_percent}%) · nvidia-smi` : "";
      }
      const disk = $("sys-disk");
      if (disk) {
        disk.textContent = system.disk_free_gb != null ? `${system.disk_free_gb}G` : "—";
        if (system.disk_free_gb != null && typeof window.t === "function") {
          disk.title = window.t("sys.diskFree").replace("{gb}", String(system.disk_free_gb));
        }
      }
      const comfy = $("sys-comfy");
      if (comfy) comfy.textContent = system.comfy_online ? "on" : "off";
      $("sys-comfy-item")?.classList.toggle("comfy-on", !!system.comfy_online);
      $("sys-comfy-item")?.classList.toggle("comfy-off", !system.comfy_online);
      syncComfyStartVisibility();
      document.dispatchEvent(new CustomEvent("h3-system-status", { detail: system }));
    } catch {
      // Keep the last known metrics visible during a transient backend failure.
    }
  }

  void refreshHealth();
  void pollSystem();
  if (comfyStartButton) {
    setComfyStartIdle();
    comfyStartButton.addEventListener("click", startComfy);
  }
  syncComfyStartVisibility();
  window.setInterval(refreshHealth, 5000);
  window.setInterval(pollSystem, 2000);
})();
