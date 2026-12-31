(() => {
  function initHardwareSetup({
    $, tt, tf, safeLocalGet, safeLocalSet, safeLocalRemove, productionLsKey,
    setDuration, setQuality, autosaveProductionSettings, loadH3Models,
  }) {
    const hardwareForm = $("hardware-profile");
    const hardwareSummary = $("hardware-summary");
    function hardwareRecommendation() {
      const ram = Number($("hardware-ram").value);
      const vram = Number($("hardware-vram").value);
      if (!$("hardware-gpu").value || !(ram > 0 && vram > 0)) return null;
      // lowMemory drives INT4 + Comfy Low-VRAM MLP chunking (no separate UI switch).
      if (vram < 12 || ram < 24) return { quality: "480", lowMemory: true };
      if (vram < 20 || ram < 40) return { quality: "736", lowMemory: false };
      return { quality: "768", lowMemory: false };
    }

    function showHardwareRecommendation() {
      const profile = hardwareRecommendation();
      hardwareSummary.textContent = profile
        ? tf("settings.hardwareRecommendation", { quality: profile.quality }) +
          (profile.lowMemory ? " " + tt("settings.hardwareLowVram") : "")
        : tt("settings.hardwareEnter");
    }

    async function applyHardwareLowVram(enabled) {
      const response = await fetch("/api/h3-acceleration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          enabled
            ? { low_vram_enabled: true, low_vram_profile: "low_vram", low_vram_prefetch: "keep" }
            : { low_vram_enabled: false }
        ),
      });
      if (response.ok) return { ok: true };
      let detail = "";
      try {
        const body = await response.json();
        detail = String(body?.detail || "");
      } catch {
        /* ignore */
      }
      return { ok: false, status: response.status, detail };
    }

    hardwareForm.addEventListener("input", showHardwareRecommendation);
    document.addEventListener("h3-lang", showHardwareRecommendation);
    showHardwareRecommendation();
    function selectHardwareCapacity(select, measuredGb) {
      if (!(measuredGb > 0)) return;
      // Drivers can report a little less than the advertised capacity.
      const size = [...select.options].reverse().find(option =>
        Number(option.value) > 0 && Number(option.value) <= measuredGb + 0.5);
      select.value = size?.value || "";
    }

    $("hardware-detect").addEventListener("click", async event => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        const response = await fetch("/api/system", { cache: "no-store" });
        if (!response.ok) throw Error(tt("settings.hardwareDetectFail"));
        const system = await response.json();
        const gpu = $("hardware-gpu");
        const name = String(system.gpu_name || "").toUpperCase().replace(/\s+/g, " ").trim();
        const detected = [...gpu.options]
          .map(option => option.value)
          .filter(value => value.startsWith("RTX "))
          .sort((a, b) => b.length - a.length)
          .find(value => {
            const label = value.toUpperCase();
            return (" " + name + " ").includes(" " + label + " ");
          });
        if (name) gpu.value = detected || "other";
        selectHardwareCapacity($("hardware-ram"), system.ram_total_gb);
        selectHardwareCapacity($("hardware-vram"), system.vram_total_gb);
        showHardwareRecommendation();
        if (!(system.vram_total_gb > 0)) hardwareSummary.textContent = tt("settings.hardwareDetectFail");
      } catch {
        hardwareSummary.textContent = tt("settings.hardwareDetectFail");
      } finally {
        button.disabled = false;
      }
    });

    const hardwareSetup = $("hardware-onboarding");
    const hardwarePendingKey = "h3.hardwarePendingModel";
    let hardwarePendingInMemory = null;
    async function activateHardwareModel() {
      const filename = hardwarePendingInMemory ?? safeLocalGet(hardwarePendingKey, "");
      if (!filename) return false;
      const catalog = await fetch("/api/h3-models");
      if (!catalog.ok) throw Error(tt("settings.h3Fail"));
      const { options } = await catalog.json();
      if (!options?.unet?.includes(filename)) return false;
      const downloads = await fetch("/api/models/downloads");
      if (!downloads.ok) throw Error(tt("settings.h3Fail"));
      if (!(await downloads.json()).items.some(item => item.id === "shared" && item.installed)) return false;
      if ((hardwarePendingInMemory ?? safeLocalGet(hardwarePendingKey, "")) !== filename) return false;
      const response = await fetch("/api/h3-models", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unet: filename }),
      });
      const result = await response.json();
      if (!response.ok || result.resolved?.fl2va?.unet !== filename) throw Error(tt("settings.h3Fail"));
      if ((hardwarePendingInMemory ?? safeLocalGet(hardwarePendingKey, "")) === filename) {
        safeLocalRemove(hardwarePendingKey);
        hardwarePendingInMemory = "";
      }
      void loadH3Models();
      window.dispatchEvent(new Event("h3-model-selection-changed"));
      return true;
    }

    let hardwareActivation;
    function syncHardwareModel() {
      if (hardwareActivation) return hardwareActivation;
      hardwareActivation = activateHardwareModel().finally(() => { hardwareActivation = null; });
      return hardwareActivation;
    }
    window.addEventListener("h3-model-files-changed", () => {
      void syncHardwareModel().catch(error => { hardwareSummary.textContent = error.message; });
    });

    hardwareSetup.addEventListener("close", () => {
      $("settings-profiles").append(hardwareForm);
      safeLocalSet("h3.hardwareSetupSeen", "1");
    });
    $("hardware-later").addEventListener("click", () => hardwareSetup.close());

    hardwareForm.addEventListener("submit", async event => {
      event.preventDefault();
      const profile = hardwareRecommendation();
      if (!profile) return;
      const button = event.submitter;
      if (button) button.disabled = true;
      try {
        const introspection = await fetch("/api/models/downloads");
        if (!introspection.ok) throw Error(tt("settings.h3Fail"));
        const downloads = await introspection.json();
        const id = profile.lowMemory ? "fl2va-int4" : "fl2va";
        const filename = profile.lowMemory ? "minimax_h3_fl2va_pruned_int4_convrot.safetensors"
          : "minimax_h3_fl2va_pruned_int8_convrot.safetensors";
        const ids = ["shared", id];
        if (!ids.every(key => downloads.items.some(item => item.id === key))) {
          throw Error(tt("settings.hardwareCatalogMissing"));
        }
        const missing = downloads.items.filter(item => ids.includes(item.id) && !item.installed);
        const response = await fetch("/api/models/downloads/install", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: missing.map(item => item.id) }),
        });
        if (!response.ok) throw Error(tt("settings.h3Fail"));
        hardwarePendingInMemory = filename;
        safeLocalSet(hardwarePendingKey, filename);
        if (!missing.some(item => item.id === "shared")) await syncHardwareModel();
        window.dispatchEvent(new Event("h3-model-files-changed"));
        const modelNote = missing.length ? tt("settings.hardwareQueued") : tt("settings.hardwareModelReady");
        const lowVram = await applyHardwareLowVram(!!profile.lowMemory);
        const lowVramNote = profile.lowMemory
          ? (lowVram.ok ? tt("settings.hardwareLowVramApplied") : tt("settings.hardwareLowVramMissing"))
          : (lowVram.ok ? "" : "");
        setDuration(5);
        setQuality(profile.quality);
        $("steps").value = "20";
        document.querySelectorAll("#speed-chips [data-speed]").forEach(chip => {
          chip.classList.remove("on");
          chip.setAttribute("aria-pressed", "false");
        });
        autosaveProductionSettings();
        hardwareSummary.textContent = [
          tf("settings.hardwareApplied", { quality: profile.quality }),
          modelNote,
          lowVramNote,
        ].filter(Boolean).join(" ");
        if (hardwareSetup.open) {
          hardwareSetup.close();
          $("btn-settings").click();
          window.H3SettingsTabs?.select("settings-tab-weights");
        }
      } catch (error) {
        hardwareSummary.textContent = error.message;
      } finally {
        if (button) button.disabled = false;
      }
    });

    async function offerHardwareSetup() {
      if (safeLocalGet("h3.hardwareSetupSeen") || safeLocalGet(productionLsKey)) return;
      const response = await fetch("/api/production");
      if (!response.ok || (await response.json()).saved || safeLocalGet("h3.hardwareSetupSeen")) return;
      $("hardware-onboarding-fields").append(hardwareForm);
      hardwareSetup.showModal();
    }
    void offerHardwareSetup().catch(() => {});
    void syncHardwareModel().catch(() => {});
    void loadH3Models();

  }

  window.H3HardwareSetup = Object.freeze({ init: initHardwareSetup });
})();
