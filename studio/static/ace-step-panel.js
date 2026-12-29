/* Standalone ACE-Step panel for Cannelia Studio.
 * Mounts cleanly via /api/ace-step/* without modifying app.js.
 */
(function () {
  if (document.getElementById("ace-step-fab")) return;

  var fab = document.createElement("button");
  fab.id = "ace-step-fab";
  fab.type = "button";
  fab.className = "ace-step-fab";
  fab.textContent = "♫ ACE-Step";

  var drawer = document.createElement("section");
  drawer.id = "ace-step-drawer";
  drawer.className = "ace-step-drawer";
  drawer.hidden = true;
  drawer.innerHTML = [
    '<div class="ace-step-header">',
    '  <h3>ACE-Step · Trilha Sonora</h3>',
    '  <span id="ace-status-badge" class="ace-step-badge">verificando…</span>',
    '</div>',
    '<div id="ace-msg" class="ace-step-msg"></div>',
    '<div class="ace-step-field">',
    '  <label for="ace-desc">Descrição da cena / clima (para o LLM)</label>',
    '  <textarea id="ace-desc" rows="2" placeholder="Ex.: cena emocional de reencontro ao pôr do sol"></textarea>',
    '</div>',
    '<div class="ace-step-actions">',
    '  <button id="ace-btn-llm" type="button" class="ace-step-btn">Sugerir com LLM</button>',
    '  <button id="ace-btn-refresh" type="button" class="ace-step-btn">Atualizar status</button>',
    '</div>',
    '<div class="ace-step-field">',
    '  <label for="ace-prompt">Prompt musical (ACE-Step tags)</label>',
    '  <textarea id="ace-prompt" rows="2" placeholder="cinematic warm orchestra, gentle piano, instrumental"></textarea>',
    '</div>',
    '<div class="ace-step-row">',
    '  <div class="ace-step-field"><label for="ace-dur">Duração (s)</label><input id="ace-dur" type="number" min="5" max="360" value="60"></div>',
    '  <div class="ace-step-field"><label for="ace-bpm">BPM</label><input id="ace-bpm" type="number" min="30" max="260" value="90"></div>',
    '  <div class="ace-step-field"><label for="ace-key">Tom</label><input id="ace-key" type="text" value="F major"></div>',
    '</div>',
    '<div class="ace-step-row">',
    '  <div class="ace-step-field"><label for="ace-title">Título</label><input id="ace-title" type="text" placeholder="Faixa 01"></div>',
    '  <div class="ace-step-field"><label for="ace-format">Formato</label><select id="ace-format"><option value="wav">wav</option><option value="mp3">mp3</option><option value="flac">flac</option></select></div>',
    '  <div class="ace-step-field"><label for="ace-lyrics">Letra</label><input id="ace-lyrics" type="text" value="[instrumental]"></div>',
    '</div>',
    '<div class="ace-step-actions">',
    '  <button id="ace-btn-gen" type="button" class="ace-step-btn primary">Gerar música</button>',
    '</div>',
    '<hr class="ace-step-divider">',
    '<div class="ace-step-field">',
    '  <label for="ace-video-path">Mixar trilha no vídeo (caminho local do MP4)</label>',
    '  <input id="ace-video-path" type="text" placeholder="/caminho/para/video.mp4">',
    '</div>',
    '<div class="ace-step-actions">',
    '  <button id="ace-btn-mix" type="button" class="ace-step-btn">Mixar faixas prontas no vídeo (ducking)</button>',
    '</div>',
    '<div id="ace-jobs" class="ace-step-jobs"></div>',
  ].join("\n");

  document.body.appendChild(fab);
  document.body.appendChild(drawer);

  var elBadge = document.getElementById("ace-status-badge");
  var elMsg = document.getElementById("ace-msg");
  var elJobs = document.getElementById("ace-jobs");

  function setMsg(text) {
    elMsg.textContent = text || "";
  }

  async function api(path, opts) {
    var res = await fetch(path, opts);
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) throw new Error(data.detail || ("HTTP " + res.status));
    return data;
  }

  async function loadStatus() {
    try {
      var st = await api("/api/ace-step/status");
      elBadge.textContent = st.available ? ("ativo: " + st.active_backend) : "offline";
      elBadge.className = "ace-step-badge" + (st.available ? " ok" : "");
      setMsg(st.detail + (st.llm_available ? " LLM conectado." : " LLM indisponível (usará heurística)."));
    } catch (err) {
      elBadge.textContent = "erro";
      setMsg(err.message);
    }
  }

  async function loadJobs() {
    try {
      var data = await api("/api/ace-step/jobs");
      elJobs.innerHTML = "";
      (data.jobs || []).slice(0, 12).forEach(function (job) {
        var card = document.createElement("div");
        card.className = "ace-step-job";
        var title = (job.request && job.request.title) || job.id;
        var html = '<div><strong>' + title + '</strong> · ' + job.status + '</div>';
        if (job.output_file) {
          html += '<audio controls preload="none" src="/api/ace-step/jobs/' + encodeURIComponent(job.id) + '/audio"></audio>';
        }
        if (job.error) {
          html += '<div class="ace-step-msg">' + job.error + '</div>';
        }
        card.innerHTML = html;
        var del = document.createElement("button");
        del.type = "button";
        del.className = "ace-step-btn danger";
        del.textContent = "Excluir";
        del.style.marginTop = "6px";
        del.addEventListener("click", async function () {
          try {
            await api("/api/ace-step/jobs/" + encodeURIComponent(job.id), { method: "DELETE" });
            loadJobs();
          } catch (e) { setMsg(e.message); }
        });
        card.appendChild(del);
        elJobs.appendChild(card);
      });
    } catch (err) {
      setMsg(err.message);
    }
  }

  fab.addEventListener("click", function () {
    drawer.hidden = !drawer.hidden;
    if (!drawer.hidden) {
      loadStatus();
      loadJobs();
    }
  });

  document.getElementById("ace-btn-refresh").addEventListener("click", function () {
    loadStatus();
    loadJobs();
  });

  document.getElementById("ace-btn-llm").addEventListener("click", async function () {
    var desc = document.getElementById("ace-desc").value.trim();
    var dur = parseFloat(document.getElementById("ace-dur").value) || 60;
    try {
      var res = await api("/api/ace-step/suggest-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: desc, duration_sec: dur, instrumental: true }),
      });
      document.getElementById("ace-prompt").value = res.prompt || "";
      document.getElementById("ace-bpm").value = res.bpm || 90;
      document.getElementById("ace-key").value = res.key || "F major";
      document.getElementById("ace-lyrics").value = res.lyrics || "[instrumental]";
      setMsg("Prompt sugerido via " + res.source + ".");
    } catch (err) {
      setMsg(err.message);
    }
  });

  document.getElementById("ace-btn-gen").addEventListener("click", async function () {
    try {
      var payload = {
        prompt: document.getElementById("ace-prompt").value.trim(),
        lyrics: document.getElementById("ace-lyrics").value.trim() || "[instrumental]",
        duration_sec: parseFloat(document.getElementById("ace-dur").value) || 60,
        bpm: parseInt(document.getElementById("ace-bpm").value, 10) || null,
        key: document.getElementById("ace-key").value.trim(),
        title: document.getElementById("ace-title").value.trim(),
        output_format: document.getElementById("ace-format").value,
      };
      var job = await api("/api/ace-step/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setMsg(job.warning ? ("Enfileirado (" + job.id + "): " + job.warning) : ("Job criado: " + job.id));
      loadJobs();
    } catch (err) {
      setMsg(err.message);
    }
  });

  document.getElementById("ace-btn-mix").addEventListener("click", async function () {
    var videoPath = document.getElementById("ace-video-path").value.trim();
    try {
      var data = await api("/api/ace-step/jobs");
      var ready = (data.jobs || []).filter(function (j) { return !!j.output_file; }).map(function (j) { return j.id; });
      if (!ready.length) {
        setMsg("Nenhuma faixa pronta para mixar ainda.");
        return;
      }
      var res = await api("/api/ace-step/mix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ video_path: videoPath, job_ids: ready.reverse(), ducking: true }),
      });
      setMsg("Mixagem concluída: " + res.output_file + " (" + res.download_url + ")");
    } catch (err) {
      setMsg(err.message);
    }
  });
})();
