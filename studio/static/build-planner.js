/* Handmade step-by-step build planner — Director. Never queues GPU jobs. */
(() => {
  const t = (key, fallback) => {
    const v = typeof window.t === "function" ? window.t(key) : "";
    return (v && v !== key ? v : null) || fallback || key;
  };
  let plan = null;
  let busy = false;
  let ownerKey = "";
  let planRevision = 0;
  const busyControlState = new WeakMap();

  function cinemaOwnerKey() {
    const cinema = window.state?.cinema;
    return `${window.h3ActiveProject?.id || "local"}:${cinema?.film_id || ""}`;
  }

  function validPlan(value) {
    return !!value && typeof value === "object" && !Array.isArray(value)
      && Array.isArray(value.stages) && value.stages.every((stage) => stage && typeof stage === "object" && !Array.isArray(stage));
  }

  function storagePlanKey() {
    const projectId = window.h3ActiveProject?.id;
    const filmId = window.state?.cinema?.film_id || "scene";
    return projectId
      ? `h3-build-plan:project:${projectId}:${filmId}:handmade`
      : `h3-build-plan:${filmId}:handmade`;
  }

  function savedPlanKey(filmId) {
    const projectId = window.h3ActiveProject?.id;
    return projectId
      ? `${projectId}:${filmId || "scene"}:handmade`
      : `${filmId || "scene"}:handmade`;
  }

  function planForCurrentCinema() {
    const filmPlan = window.state?.cinema?.build_plan;
    if (validPlan(filmPlan) && filmPlan.stages.length) return filmPlan;
    try {
      const saved = JSON.parse(localStorage.getItem(storagePlanKey()) || "null");
      return validPlan(saved) && saved.stages.length ? saved : null;
    } catch {
      return null;
    }
  }

  function syncFromCinema() {
    ownerKey = cinemaOwnerKey();
    planRevision++;
    plan = planForCurrentCinema();
    const idea = q("[data-bp-idea]");
    if (idea) idea.value = plan?.idea || "";
    setStatus("");
    render();
  }

  function assertCurrent(revision, expectedOwner) {
    if (revision !== planRevision || expectedOwner !== cinemaOwnerKey() || expectedOwner !== ownerKey) {
      throw new Error(t("buildPlan.activeFilmChanged", "The active film changed. Reload the build plan and try again."));
    }
  }

  function setBusy(value) {
    busy = value;
    document.querySelectorAll(".build-planner-panel").forEach((root) => {
      root.setAttribute("aria-busy", value ? "true" : "false");
      syncBusyControls(root);
    });
  }

  function syncBusyControls(root) {
    root.querySelectorAll("button, input, select, textarea").forEach((control) => {
      if (busy) {
        if (!busyControlState.has(control)) {
          busyControlState.set(control, {
            disabled: control.disabled,
            ariaDisabled: control.getAttribute("aria-disabled"),
          });
        }
        if (control.matches("button")) {
          if (!control.disabled) control.setAttribute("aria-disabled", "true");
        } else {
          control.disabled = true;
        }
      } else if (busyControlState.has(control)) {
        const previous = busyControlState.get(control);
        control.disabled = previous.disabled;
        if (previous.ariaDisabled === null) control.removeAttribute("aria-disabled");
        else control.setAttribute("aria-disabled", previous.ariaDisabled);
        busyControlState.delete(control);
      }
    });
  }

  function handmadeActive() {
    return window.state?.projectPurpose === "handmade"
      || window.state?.cinema?.setup?.purpose === "handmade";
  }

  function panel() {
    const id = "build-planner-panel-director";
    return document.getElementById(id);
  }

  function q(sel) {
    return panel()?.querySelector(sel) || null;
  }

  function setStatus(msg) {
    const el = q("[data-bp-status]");
    if (el) el.textContent = msg || "";
  }

  function syncVisibility() {
    document.querySelectorAll(".build-planner-panel").forEach((el) => {
      el.hidden = !handmadeActive();
    });
  }

  function escapeHtml(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function escapeAttr(s) {
    return escapeHtml(s).replace(/\n/g, " ");
  }

  function stageCard(stage, index) {
    const warn = (stage.warnings || []).map((w) => `<li>${escapeHtml(w)}</li>`).join("");
    return `<article class="build-stage-card" data-stage-id="${escapeHtml(stage.id)}">
      <header>
        <strong>${index + 1}. <input data-field="title" value="${escapeAttr(stage.title || "")}" aria-label="${escapeAttr(t("buildPlan.stageTitle", "Stage title"))}" /></strong>
        <label>${t("buildPlan.duration", "Duration (s)")}
 <input data-field="duration_sec" type="number" min="4" max="15" value="${Number(stage.duration_sec) || 5}" /></label>
      </header>
      <label>${t("buildPlan.start", "Start state")}<textarea data-field="start_state" rows="2">${escapeHtml(stage.start_state || "")}</textarea></label>
      <label>${t("buildPlan.action", "Action")}<textarea data-field="action" rows="2">${escapeHtml(stage.action || "")}</textarea></label>
      <div class="build-stage-hands">
        <label>${t("buildPlan.leftHand", "Left hand")}<input data-field="left_hand" value="${escapeAttr(stage.left_hand || "")}" /></label>
        <label>${t("buildPlan.rightHand", "Right hand")}<input data-field="right_hand" value="${escapeAttr(stage.right_hand || "")}" /></label>
      </div>
      <label>${t("buildPlan.contact", "Contact")}<input data-field="contact_point" value="${escapeAttr(stage.contact_point || "")}" /></label>
      <label>${t("buildPlan.end", "End state")}<textarea data-field="end_state" rows="2">${escapeHtml(stage.end_state || "")}</textarea></label>
      <label>${t("buildPlan.sound", "Sound")}<input data-field="sound" value="${escapeAttr(stage.sound || "")}" /></label>
      <label>${t("buildPlan.prompt", "Section prompt")}<textarea data-field="prompt" rows="3">${escapeHtml(stage.prompt || "")}</textarea></label>
      <label>${t("buildPlan.actualEnd", "Actual end (after render)")}
<textarea data-field="actual_end_state" rows="2" placeholder="${escapeAttr(t("buildPlan.actualEndPh", "Describe what the finished clip actually shows at the end"))}">${escapeHtml(stage.actual_end_state || "")}</textarea></label>
      <p class="muted build-stage-accept-state">${stage.actual_end_accepted
        ? t("buildPlan.actualEndAccepted", "Actual end accepted — next linked continue may run.")
        : t("buildPlan.actualEndPending", "Actual end not accepted yet — linked continue stays blocked.")}</p>
      ${warn ? `<ul class="build-stage-warnings">${warn}</ul>` : ""}
      <div class="row-btns">
        <button type="button" class="btn-ghost" data-stage-up ${index === 0 ? "disabled" : ""}>↑</button>
        <button type="button" class="btn-ghost" data-stage-down>↓</button>
        <button type="button" class="btn-secondary" data-stage-accept>${t("buildPlan.acceptEnd", "Accept actual end")}</button>
        <button type="button" class="btn-secondary" data-stage-remove>${t("buildPlan.remove", "Remove")}</button>
      </div>
    </article>`;
  }

  function readDomIntoPlan() {
    if (!plan) return null;
    const cards = [...(q("[data-bp-stages]")?.querySelectorAll(".build-stage-card") || [])];
    const byId = Object.fromEntries((plan.stages || []).map((s) => [s.id, s]));
    plan.stages = cards.map((card) => {
      const id = card.dataset.stageId;
      const prev = byId[id] || { id };
      const next = { ...prev };
      card.querySelectorAll("[data-field]").forEach((el) => {
        const key = el.dataset.field;
        next[key] = key === "duration_sec" ? Number(el.value) || 5 : el.value;
      });
      next.planned_start_state = next.start_state;
      next.planned_end_state = next.end_state;
      return next;
    });
    const ideaEl = q("[data-bp-idea]");
    if (ideaEl) plan.idea = ideaEl.value;
    return plan;
  }

  function render() {
    syncVisibility();
    document.querySelectorAll(".build-planner-panel").forEach((root) => {
      const stagesHost = root.querySelector("[data-bp-stages]");
      const meta = root.querySelector("[data-bp-meta]");
      const idea = root.querySelector("[data-bp-idea]");
      if (busy) syncBusyControls(root);
      if (idea && plan?.idea && !idea.value) idea.value = plan.idea;
      if (!stagesHost) return;
      if (!plan) {
        stagesHost.innerHTML = `<p class="muted">${t("buildPlan.empty", "Write a craft idea, then prepare a plan. This does not start a render.")}</p>`;
        if (meta) meta.textContent = "";
        return;
      }
      if (meta) {
        const issues = plan.audit?.issues || [];
        meta.innerHTML = `<p><strong>${escapeHtml(plan.product || "")}</strong> · ${escapeHtml(plan.starting_material || "")} → ${escapeHtml(plan.target_result || "")}</p>
          <p class="muted">${escapeHtml(plan.scope_note || "")}</p>
          <p class="muted">${escapeHtml(plan.disclaimer || "")}</p>
          ${issues.length ? `<ul class="build-plan-issues">${issues.map((i) => `<li class="${i.severity === "error" ? "error" : "warn"}">${escapeHtml(i.message)}</li>`).join("")}</ul>` : `<p class="muted">${t("buildPlan.auditOk", "No structural errors.")}</p>`}
          ${(plan.uncertainties || []).length ? `<ul class="build-plan-uncertain">${plan.uncertainties.map((u) => `<li>${escapeHtml(u)}</li>`).join("")}</ul>` : ""}`;
      }
      stagesHost.innerHTML = (plan.stages || []).map(stageCard).join("");
      if (busy) syncBusyControls(root);
    });
  }

  async function preparePlan() {
    if (busy) return;
    if (!handmadeActive()) {
      setStatus(t("buildPlan.needHandmade", "Select Handmade purpose first."));
      return;
    }
    const idea = (q("[data-bp-idea]")?.value || "").trim();
    if (idea.length < 3) {
      setStatus(t("buildPlan.needIdea", "Enter a craft idea first."));
      return;
    }
    const requestRevision = planRevision;
    const requestOwner = ownerKey || cinemaOwnerKey();
    const previous = plan;
    setBusy(true);
    setStatus(t("buildPlan.planning", "Planning stages… (no render)"));
    try {
      const response = await fetch("/api/build-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea,
          purpose: "handmade",
          clip_seconds: Number(window.state?.duration) || Number(document.getElementById("cinema-duration")?.value) || 5,
          total_seconds: Math.max(30, Number(q("[data-bp-total]")?.value) || 120),
          ui_lang: "en",
          model: document.getElementById("director-model")?.value || null,
        }),
      });
      const data = await response.json().catch(() => ({}));
      assertCurrent(requestRevision, requestOwner);
      if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : t("buildPlan.failed", "Planning failed"));
      if (data.queued_render) throw new Error("buildPlan.unexpectedRender");
      if (!validPlan(data.plan)) throw new Error(t("buildPlan.invalidResponse", "The server returned an invalid build plan."));
      plan = data.plan;
      render();
      setStatus(
        data.used_llm
          ? t("buildPlan.readyLlm", "Plan ready. Edit cards, then apply. No render started.")
          : t("buildPlan.readySeed", "Template seed ready. Edit cards, then apply. No render started.")
      );
      if (!plan?.stages?.length && previous?.stages?.length) {
        plan = previous;
        render();
        setStatus(t("buildPlan.keptPrevious", "New plan was empty; previous plan kept."));
      }
    } catch (error) {
      if (requestRevision === planRevision && previous?.stages?.length) {
        plan = previous;
        render();
      }
      if (requestRevision === planRevision) setStatus(String(error.message || error));
    } finally {
      setBusy(false);
    }
  }

  async function reaudit() {
    if (!plan || busy) return;
    const requestRevision = planRevision;
    const requestOwner = ownerKey || cinemaOwnerKey();
    setBusy(true);
    setStatus(t("buildPlan.auditing", "Re-auditing…"));
    try {
      readDomIntoPlan();
      const response = await fetch("/api/build-plan/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, ui_lang: "en", model: document.getElementById("director-model")?.value || null }),
      });
      const data = await response.json().catch(() => ({}));
      assertCurrent(requestRevision, requestOwner);
      if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "audit failed");
      if (!validPlan(data.plan)) throw new Error(t("buildPlan.invalidResponse", "The server returned an invalid build plan."));
      plan = data.plan;
      render();
      setStatus(t("buildPlan.audited", "Audit updated. Plan preserved."));
    } catch (error) {
      if (requestRevision === planRevision) setStatus(String(error.message || error));
    } finally {
      setBusy(false);
    }
  }

  async function savePlan() {
    if (!plan || busy) return;
    readDomIntoPlan();
    const cinema = window.state?.cinema;
    const expectedFilmId = String(cinema?.film_id || "");
    const requestRevision = planRevision;
    const requestOwner = ownerKey || cinemaOwnerKey();
    const planSnapshot = structuredClone(plan);
    const key = savedPlanKey(expectedFilmId);
    const workspace = "director";
    setBusy(true);
    try {
      const response = await fetch("/api/build-plan/saved", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, plan: planSnapshot, workspace, expected_film_id: expectedFilmId || undefined }),
      });
      const data = await response.json().catch(() => ({}));
      assertCurrent(requestRevision, requestOwner);
      if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "save failed");
      if (workspace === "director" && window.state?.cinema === cinema) cinema.build_plan = planSnapshot;
      try { localStorage.setItem(storagePlanKey(), JSON.stringify(planSnapshot)); } catch {}
      setStatus(t("buildPlan.saved", "Plan saved."));
    } finally {
      setBusy(false);
    }
  }

  async function applyDirector() {
    if (!plan || busy) return;
    readDomIntoPlan();
    const expectedFilmId = String(window.state?.cinema?.film_id || "");
    const requestRevision = planRevision;
    const requestOwner = ownerKey || cinemaOwnerKey();
    const planSnapshot = structuredClone(plan);
    setBusy(true);
    let data;
    try {
      const response = await fetch("/api/build-plan/transfer/director", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planSnapshot, attach_to_film: true, expected_film_id: expectedFilmId || undefined }),
      });
      data = await response.json().catch(() => ({}));
      assertCurrent(requestRevision, requestOwner);
      if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "transfer failed");
      if (data.queued_render) throw new Error("unexpected render");
      if (typeof window.importCinemaJsonPayload === "function") {
        await window.importCinemaJsonPayload(data.package);
      } else if (window.state) {
        window.state.cinema = { ...(window.state.cinema || {}), build_plan: planSnapshot };
      }
    } finally {
      setBusy(false);
    }
    let saveWarning = "";
    try {
      await savePlan();
    } catch {
      saveWarning = t("buildPlan.applySavedCopyFailed", "Plan applied to the film, but its saved copy could not be updated.");
    }
    const pkg = data.package || {};
    if ((pkg.part_count || 1) > 1) {
      const message =
        pkg.message
        || t("buildPlan.appliedDirectorParts", "Plan attached across {n} parts (Continuum max 16). All stages kept — produce per part after accepting actual ends.")
          .replace("{n}", String(pkg.part_count));
      setStatus([message, saveWarning].filter(Boolean).join(" "));
      return;
    }
    setStatus([
      t("buildPlan.appliedDirector", "Plan attached to film shots. Produce separately when ready."),
      saveWarning,
    ].filter(Boolean).join(" "));
  }

  async function acceptStageEnd(stageId) {
    if (!plan || busy) return;
    readDomIntoPlan();
    const stage = (plan.stages || []).find((s) => s.id === stageId);
    if (!stage) return;
    const text = String(stage.actual_end_state || "").trim();
    if (!text) {
      setStatus(t("buildPlan.needActualEnd", "Write the actual end state before accepting."));
      return;
    }
    const requestRevision = planRevision;
    const requestOwner = ownerKey || cinemaOwnerKey();
    const expectedFilmId = String(window.state?.cinema?.film_id || "");
    setBusy(true);
    try {
      const response = await fetch("/api/build-plan/accept-end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage_id: stageId,
          actual_end_state: text,
          accepted: true,
          sync_film: true,
          expected_film_id: expectedFilmId || undefined,
        }),
      });
      const data = await response.json().catch(() => ({}));
      assertCurrent(requestRevision, requestOwner);
      if (!response.ok) {
        const detail = data.detail;
        throw new Error(typeof detail === "string" ? detail : (detail?.message || "accept failed"));
      }
      if (data.queued_render) throw new Error("unexpected render");
      if (!validPlan(data.plan)) throw new Error(t("buildPlan.invalidResponse", "The server returned an invalid build plan."));
      plan = data.plan;
      const accepted = (plan.stages || []).find((s) => s.id === stageId);
      if (accepted) {
        accepted.actual_end_accepted = true;
        accepted.actual_end_state = text;
      }
      if (window.state?.cinema) {
        window.state.cinema.build_plan = plan;
        if (Array.isArray(window.state.cinema.shots)) {
          window.state.cinema.shots = window.state.cinema.shots.map((shot) => (
            shot?.build_stage_id === stageId
              ? { ...shot, actual_end_state: text, actual_end_accepted: true }
              : shot
          ));
        }
      }
      render();
      setStatus(t("buildPlan.acceptedEnd", "Actual end accepted. Linked continue can proceed after this stage is complete."));
    } catch (error) {
      if (requestRevision === planRevision) setStatus(String(error.message || error));
    } finally {
      setBusy(false);
    }
  }

  function bindStageClicks(event) {
    const card = event.target.closest(".build-stage-card");
    if (!card || !plan) return;
    const id = card.dataset.stageId;
    const idx = plan.stages.findIndex((s) => s.id === id);
    if (idx < 0) return;
    if (event.target.closest("[data-stage-accept]")) {
      return void acceptStageEnd(id).catch((e) => setStatus(String(e.message || e)));
    }
    if (event.target.closest("[data-stage-remove]")) {
      if (plan.stages.length <= 1) return;
      readDomIntoPlan();
      plan.stages.splice(idx, 1);
      render();
      return;
    }
    if (event.target.closest("[data-stage-up]") && idx > 0) {
      readDomIntoPlan();
      const row = plan.stages.splice(idx, 1)[0];
      plan.stages.splice(idx - 1, 0, row);
      render();
      return;
    }
    if (event.target.closest("[data-stage-down]") && idx < plan.stages.length - 1) {
      readDomIntoPlan();
      const row = plan.stages.splice(idx, 1)[0];
      plan.stages.splice(idx + 1, 0, row);
      render();
    }
  }

  function addStage() {
    if (!plan) return;
    readDomIntoPlan();
    const last = plan.stages[plan.stages.length - 1];
    plan.stages.push({
      id: "s" + Math.random().toString(16).slice(2, 10),
      title: "New stage",
      critical: true,
      template_stage_ids: [],
      start_state: last?.end_state || "Previous stage complete",
      action: "One visible operation",
      left_hand: "steady workpiece",
      right_hand: "primary tool",
      tool: "",
      contact_point: "tool on material",
      end_state: "Workpiece advanced",
      sound: "",
      duration_sec: Number(plan.clip_seconds) || 5,
      depends_on: last?.id || null,
      transfers_to_next: "",
      wait_cut: null,
      planned_start_state: last?.end_state || "",
      planned_end_state: "",
      actual_end_state: "",
      actual_end_accepted: false,
      actual_end_accepted_at: null,
      prompt: "",
      warnings: [],
    });
    render();
  }

  function onRootClick(event) {
    const root = event.target.closest(".build-planner-panel");
    if (!root) return;
    if (busy) return;
    if (event.target.closest("[data-bp-prepare]")) return void preparePlan();
    if (event.target.closest("[data-bp-audit]")) return void reaudit();
    if (event.target.closest("[data-bp-save]")) return void savePlan().catch((e) => setStatus(String(e.message || e)));
    if (event.target.closest("[data-bp-add]")) return addStage();
    if (event.target.closest("[data-bp-director]")) return void applyDirector().catch((e) => setStatus(String(e.message || e)));
    bindStageClicks(event);
  }

  function boot() {
    document.addEventListener("click", onRootClick);
    document.addEventListener("h3-lang", render);
    document.addEventListener("h3-workspace", () => { syncVisibility(); render(); });
    document.addEventListener("h3-cinema-loaded", syncFromCinema);
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-purpose]")) requestAnimationFrame(syncVisibility);
    });
    syncFromCinema();
    render();
    syncVisibility();
  }

  window.H3BuildPlanner = {
    getPlan: () => (plan ? readDomIntoPlan() : null),
    setPlan: (next) => { plan = next; render(); },
    syncVisibility,
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
