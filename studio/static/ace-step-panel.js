/* ACE-Step soundtrack controls mounted in the Director media column. */
(function () {
  if (document.getElementById("ace-step-drawer")) return;
  var host = document.getElementById("ace-step-panel-host");
  if (!host) return;

  function t(key, values) {
    var message = window.t("ace." + key);
    Object.keys(values || {}).forEach(function (name) {
      message = message.split("{" + name + "}").join(String(values[name]));
    });
    return message;
  }

  function applyTranslations(root) {
    root.querySelectorAll("[data-i18n]").forEach(function (element) {
      element.textContent = window.t(element.dataset.i18n);
    });
    root.querySelectorAll("[data-i18n-placeholder]").forEach(function (element) {
      element.setAttribute("placeholder", window.t(element.dataset.i18nPlaceholder));
    });
    root.querySelectorAll("[data-i18n-aria-label]").forEach(function (element) {
      element.setAttribute("aria-label", window.t(element.dataset.i18nAriaLabel));
    });
  }

  var drawer = document.createElement("section");
  drawer.id = "ace-step-drawer";
  drawer.className = "ace-step-drawer";
  drawer.lang = window.h3Lang ? window.h3Lang() : (document.documentElement.lang || "en");
  drawer.setAttribute("aria-labelledby", "ace-panel-title");
  drawer.innerHTML = [
    '<div class="ace-step-content">',
    '  <header class="ace-step-header">',
    '    <div class="ace-step-heading"><span id="ace-panel-title" class="ace-step-eyebrow" data-i18n="ace.eyebrow">Soundtrack</span></div>',
    '    <span id="ace-status-badge" class="ace-step-badge" role="status" data-i18n="ace.checking">Checking…</span>',
    '  </header>',
    '  <div class="ace-step-tabs" role="tablist" aria-label="Soundtrack views">',
    '    <button id="ace-compose-tab" class="ace-step-tab is-active" type="button" role="tab" aria-selected="true" aria-controls="ace-compose-panel" tabindex="0" data-ace-tab="compose" data-i18n="ace.composeTab">Compose</button>',
    '    <button id="ace-tracks-tab" class="ace-step-tab" type="button" role="tab" aria-selected="false" aria-controls="ace-tracks-panel" tabindex="-1" data-ace-tab="tracks"><span data-i18n="ace.tracksTab">Tracks</span><span id="ace-tab-job-count" class="ace-step-tab-count">0</span></button>',
    '  </div>',
    '  <div id="ace-msg" class="ace-step-msg" role="status" aria-live="polite"></div>',
    '  <div class="ace-step-tab-panels">',
    '    <section id="ace-compose-panel" class="ace-step-tab-panel" role="tabpanel" aria-labelledby="ace-compose-tab">',
    '      <section class="ace-step-section ace-step-idea" aria-labelledby="ace-idea-title">',
    '        <div class="ace-step-section-head"><div><h4 id="ace-idea-title" data-i18n="ace.ideaTitle">Scene idea</h4><p data-i18n="ace.ideaHint">Describe the mood or moment to get a music suggestion.</p></div></div>',
    '        <label class="ace-step-field" for="ace-desc"><textarea id="ace-desc" rows="2" data-i18n-aria-label="ace.description" data-i18n-placeholder="ace.descriptionPlaceholder"></textarea></label>',
    '        <div class="ace-step-actions ace-step-idea-actions">',
    '          <button id="ace-btn-llm" type="button" class="ace-step-btn primary-soft"><span class="ace-step-spark" aria-hidden="true">✦</span> <span data-i18n="ace.suggestPrompt">Suggest prompt</span></button>',
    '          <button id="ace-btn-refresh" type="button" class="ace-step-btn quiet" data-i18n="ace.refreshStatus">Refresh status</button>',
    '        </div>',
    '      </section>',
    '      <section class="ace-step-section ace-step-composition" aria-labelledby="ace-composition-title">',
    '        <div class="ace-step-section-head"><div><h4 id="ace-composition-title" data-i18n="ace.compositionTitle">Composition</h4><p data-i18n="ace.compositionHint">Use style descriptors, instruments, energy, and progression.</p></div><button id="ace-btn-gen" type="button" class="ace-step-btn primary"><span aria-hidden="true">♫</span> <span data-i18n="ace.generateMusic">Generate music</span></button></div>',
    '        <label class="ace-step-field" for="ace-prompt"><textarea id="ace-prompt" rows="3" data-i18n-aria-label="ace.musicPrompt" data-i18n-placeholder="ace.musicPromptPlaceholder"></textarea></label>',
    '        <div class="ace-step-grid ace-step-settings">',
    '          <label class="ace-step-field" for="ace-dur"><span><span data-i18n="ace.duration">Duration</span> <small data-i18n="ace.seconds">seconds</small></span><input id="ace-dur" type="number" min="5" max="360" step="1" value="60"></label>',
    '          <label class="ace-step-field" for="ace-bpm"><span><span data-i18n="ace.tempo">Tempo</span> <small>BPM</small></span><input id="ace-bpm" type="number" min="30" max="260" step="1" value="90"></label>',
    '          <label class="ace-step-field" for="ace-key"><span data-i18n="ace.key">Key</span><input id="ace-key" type="text" value="F major" placeholder="F major"></label>',
    '          <label class="ace-step-field" for="ace-format"><span data-i18n="ace.format">Format</span><select id="ace-format"><option value="wav" data-i18n="ace.wav">WAV · lossless</option><option value="mp3" data-i18n="ace.mp3">MP3 · compact</option><option value="flac" data-i18n="ace.flac">FLAC · lossless</option></select></label>',
    '        </div>',
    '        <div class="ace-step-grid ace-step-details-grid">',
    '          <label class="ace-step-field" for="ace-title"><span data-i18n="ace.trackTitle">Track title</span><input id="ace-title" type="text" data-i18n-placeholder="ace.trackTitlePlaceholder"></label>',
    '          <label class="ace-step-field" for="ace-lyrics"><span data-i18n="ace.voiceLyrics">Voice / lyrics</span><input id="ace-lyrics" type="text" value="[instrumental]" data-i18n-placeholder="ace.lyricsPlaceholder"></label>',
    '        </div>',
    '      </section>',
    '    </section>',
    '    <section id="ace-tracks-panel" class="ace-step-tab-panel" role="tabpanel" aria-labelledby="ace-tracks-tab" hidden>',
    '      <section class="ace-step-tracks" aria-labelledby="ace-tracks-title"><div class="ace-step-tracks-head"><div><h4 id="ace-tracks-title" data-i18n="ace.tracksTitle">Generated tracks</h4><span id="ace-job-count" class="ace-step-count">0</span></div><span class="ace-step-hint" data-i18n="ace.recentLimit">Up to 12 recent tracks</span></div><div id="ace-jobs" class="ace-step-jobs"><div class="ace-step-empty" data-i18n="ace.loadingTracks">Loading tracks…</div></div></section>',
    '    </section>',
    '  </div>',
    '</div>',
  ].join("\n");
  host.appendChild(drawer);
  applyTranslations(drawer);

  var elBadge = document.getElementById("ace-status-badge");
  var elMsg = document.getElementById("ace-msg");
  var elJobs = document.getElementById("ace-jobs");
  var elJobCount = document.getElementById("ace-job-count");
  var elTabJobCount = document.getElementById("ace-tab-job-count");
  var loadingJobs = false;
  var lastJobsSignature = "";
  var msgTimer = 0;

  function selectView(view, focusTab) {
    var selected = view === "tracks" ? "tracks" : "compose";
    drawer.querySelectorAll(".ace-step-tab[data-ace-tab]").forEach(function (button) {
      var active = button.dataset.aceTab === selected;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    });
    document.getElementById("ace-compose-panel").hidden = selected !== "compose";
    document.getElementById("ace-tracks-panel").hidden = selected !== "tracks";
    if (selected === "tracks") void loadJobs();
    if (focusTab) drawer.querySelector('.ace-step-tab[data-ace-tab="' + selected + '"]').focus();
  }

  drawer.querySelector(".ace-step-tabs").addEventListener("click", function (event) {
    var tab = event.target.closest(".ace-step-tab[data-ace-tab]");
    if (tab) selectView(tab.dataset.aceTab, false);
  });
  drawer.querySelector(".ace-step-tabs").addEventListener("keydown", function (event) {
    var current = event.target.closest(".ace-step-tab[data-ace-tab]");
    if (!current || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    var tabs = [...drawer.querySelectorAll(".ace-step-tab[data-ace-tab]")];
    var index = tabs.indexOf(current);
    var nextIndex = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1
      : (index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
    event.preventDefault();
    selectView(tabs[nextIndex].dataset.aceTab, true);
  });

  function setMsg(message, kind) {
    window.clearTimeout(msgTimer);
    elMsg.textContent = message || "";
    elMsg.className = "ace-step-msg" + (kind ? " is-" + kind : "") + (message ? " has-message" : "");
    if (message && kind !== "error") msgTimer = window.setTimeout(function () { elMsg.classList.remove("has-message"); }, 6500);
  }

  async function api(path, options) {
    var response = await fetch(path, options);
    var data = await response.json().catch(function () { return {}; });
    if (!response.ok) throw new Error(data.detail || ("HTTP " + response.status));
    return data;
  }

  function setBusy(button, busy, busyText) {
    if (!button) return;
    if (busy) {
      button._aceIdleMarkup = button.innerHTML;
      button.disabled = true;
      button.classList.add("is-busy");
      button.setAttribute("aria-busy", "true");
      if (busyText) button.textContent = busyText;
    } else {
      button.disabled = false;
      button.classList.remove("is-busy");
      button.removeAttribute("aria-busy");
      if (button._aceIdleMarkup) button.innerHTML = button._aceIdleMarkup;
      delete button._aceIdleMarkup;
    }
  }

  async function loadStatus() {
    elBadge.classList.add("is-checking");
    try {
      var status = await api("/api/ace-step/status");
      elBadge.textContent = status.available ? t("active", { backend: status.active_backend }) : t("offline");
      elBadge.className = "ace-step-badge" + (status.available ? " ok" : " offline");
      setMsg(status.available
        ? t("backendReady", { backend: status.active_backend || "ACE-Step" }) + (status.llm_available ? t("llmConnectedSuffix") : t("llmUnavailableSuffix"))
        : t("backendUnavailable"), status.available ? "info" : "warning");
    } catch (error) {
      elBadge.textContent = t("connectionError");
      elBadge.className = "ace-step-badge error";
      setMsg(error.message, "error");
    }
  }

  function renderJob(job) {
    var card = document.createElement("article");
    card.className = "ace-step-job";
    card.dataset.status = job.status || "unknown";

    var top = document.createElement("div");
    top.className = "ace-step-job-top";
    var title = document.createElement("strong");
    title.className = "ace-step-job-title";
    title.textContent = (job.request && job.request.title) || t("untitledTrack");
    var status = document.createElement("span");
    status.className = "ace-step-job-status";
    var knownStatuses = { queued: "queued", running: "running", processing: "running", done: "done", error: "error", failed: "error", cancelled: "cancelled" };
    status.textContent = knownStatuses[job.status] ? t("status." + knownStatuses[job.status]) : (job.status || t("unknown"));
    top.append(title, status);
    card.appendChild(top);

    var meta = document.createElement("div");
    meta.className = "ace-step-job-meta";
    var request = job.request || {};
    var details = [];
    if (request.duration_sec) details.push(request.duration_sec + " s");
    if (request.bpm) details.push(request.bpm + " BPM");
    if (request.output_format) details.push(String(request.output_format).toUpperCase());
    meta.textContent = details.join(" · ") || job.id;
    card.appendChild(meta);

    if (job.output_file) {
      var audio = document.createElement("audio");
      audio.controls = true;
      audio.preload = "none";
      audio.src = "/api/ace-step/jobs/" + encodeURIComponent(job.id) + "/audio";
      audio.setAttribute("aria-label", t("listenTrack", { title: title.textContent }));
      card.appendChild(audio);
    } else if (job.status === "queued" || job.status === "running") {
      var progress = document.createElement("div");
      progress.className = "ace-step-job-progress";
      progress.innerHTML = '<i></i>';
      card.appendChild(progress);
    }

    if (job.error) {
      var error = document.createElement("p");
      error.className = "ace-step-job-error";
      error.textContent = job.error;
      card.appendChild(error);
    }

    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "ace-step-icon-btn";
    remove.textContent = t("deleteTrack");
    remove.setAttribute("aria-label", t("deleteTrackNamed", { title: title.textContent }));
    remove.addEventListener("click", async function () {
      setBusy(remove, true);
      try {
        await api("/api/ace-step/jobs/" + encodeURIComponent(job.id), { method: "DELETE" });
        setMsg(t("trackDeleted"), "success");
        await loadJobs();
      } catch (error) {
        setMsg(error.message, "error");
        setBusy(remove, false);
      }
    });
    top.appendChild(remove);
    return card;
  }

  async function loadJobs() {
    if (loadingJobs) return;
    loadingJobs = true;
    try {
      var data = await api("/api/ace-step/jobs");
      var jobs = (data.jobs || []).slice(0, 12);
      var signature = JSON.stringify(jobs.map(function (job) {
        return [job.id, job.status, job.output_file, job.error, job.request && job.request.title];
      }));
      if (signature === lastJobsSignature) return;
      if ([...elJobs.querySelectorAll("audio")].some(function (audio) { return !audio.paused; })) return;
      lastJobsSignature = signature;
      elJobs.replaceChildren();
      elJobCount.textContent = String(jobs.length);
      if (elTabJobCount) elTabJobCount.textContent = String(jobs.length);
      if (!jobs.length) {
        var empty = document.createElement("div");
        empty.className = "ace-step-empty";
        empty.textContent = t("emptyTracks");
        elJobs.appendChild(empty);
      } else {
        jobs.forEach(function (job) { elJobs.appendChild(renderJob(job)); });
      }
    } catch (error) {
      lastJobsSignature = "";
      elJobs.innerHTML = '<div class="ace-step-empty is-error">' + t("loadTracksFailed") + '</div>';
      setMsg(error.message, "error");
    } finally {
      loadingJobs = false;
    }
  }

  document.getElementById("ace-btn-refresh").addEventListener("click", async function (event) {
    var button = event.currentTarget;
    setBusy(button, true);
    try {
      await Promise.all([loadStatus(), loadJobs()]);
    } finally { setBusy(button, false); }
  });

  document.getElementById("ace-btn-llm").addEventListener("click", async function (event) {
    var button = event.currentTarget;
    setBusy(button, true);
    try {
      var result = await api("/api/ace-step/suggest-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: document.getElementById("ace-desc").value.trim(), duration_sec: Number(document.getElementById("ace-dur").value) || 60, instrumental: true }),
      });
      document.getElementById("ace-prompt").value = result.prompt || "";
      document.getElementById("ace-bpm").value = result.bpm || 90;
      document.getElementById("ace-key").value = result.key || "F major";
      document.getElementById("ace-lyrics").value = result.lyrics || "[instrumental]";
      setMsg(t("suggestionReady", { source: result.source || "ACE-Step" }), "success");
    } catch (error) { setMsg(error.message, "error"); }
    finally { setBusy(button, false); }
  });

  document.getElementById("ace-btn-gen").addEventListener("click", async function (event) {
    var button = event.currentTarget;
    var prompt = document.getElementById("ace-prompt").value.trim();
    if (!prompt) {
      setMsg(t("promptRequired"), "warning");
      document.getElementById("ace-prompt").focus();
      return;
    }
    var durationInput = document.getElementById("ace-dur");
    if (durationInput.value.trim() && (!durationInput.validity.valid || !Number.isFinite(durationInput.valueAsNumber))) {
      setMsg(t("durationOutOfRange"), "warning");
      durationInput.focus();
      return;
    }
    var bpmInput = document.getElementById("ace-bpm");
    if (bpmInput.value.trim() && (!bpmInput.validity.valid || !Number.isFinite(bpmInput.valueAsNumber))) {
      setMsg(t("tempoOutOfRange"), "warning");
      bpmInput.focus();
      return;
    }
    setBusy(button, true, t("queueing"));
    try {
      var job = await api("/api/ace-step/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt,
          lyrics: document.getElementById("ace-lyrics").value.trim() || "[instrumental]",
          duration_sec: Number(document.getElementById("ace-dur").value) || 60,
          bpm: Number(document.getElementById("ace-bpm").value) || null,
          key: document.getElementById("ace-key").value.trim(),
          title: document.getElementById("ace-title").value.trim(),
          output_format: document.getElementById("ace-format").value,
        }),
      });
      setMsg(job.warning ? t("trackQueuedWarning", { warning: job.warning }) : t("trackQueued"), job.warning ? "warning" : "success");
      await loadJobs();
      selectView("tracks", false);
    } catch (error) { setMsg(error.message, "error"); }
    finally { setBusy(button, false); }
  });

  loadStatus();
  loadJobs();
  window.setInterval(function () {
    if (!document.hidden) loadJobs();
  }, 5000);
})();
