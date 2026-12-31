/* Page navigation and Projects Hub interactions. */
    (function () {
      var uiText = function (key, values) {
        var text = typeof window.t === "function" ? window.t(key) : key;
        Object.keys(values || {}).forEach(function (name) {
          text = text.replaceAll("{" + name + "}", String(values[name]));
        });
        return text;
      };
      var out = document.getElementById("sb-status-text");
      var src = document.getElementById("prod-text");
      var wsOut = document.getElementById("sb-workspace");
      if (out && src) {
        var sync = function () { out.textContent = (src.textContent || uiText("ui.ready")).trim(); };
        sync();
        new MutationObserver(sync).observe(src, { childList: true, characterData: true, subtree: true });
      }
      if (wsOut) {
        var syncWs = function () {
          wsOut.textContent = document.body.classList.contains("ws-director") ? uiText("nav.director")
            : document.body.classList.contains("ws-music") ? uiText("nav.musicVideo")
            : uiText("nav.studio");
        };
        syncWs();
        new MutationObserver(syncWs).observe(document.body, { attributes: true, attributeFilter: ["class"] });
      }
      document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        var d = document.querySelector("#view-cinema .project-setup-card[open]");
        if (d) {
          d.open = false;
          var btn = document.getElementById("btn-project-setup-toggle");
          if (btn) {
            btn.setAttribute("aria-expanded", "false");
            btn.focus();
          }
        }
      });
      var projectSetup = document.getElementById("project-setup-panel");
      var projectSetupToggle = document.getElementById("btn-project-setup-toggle");
      if (projectSetup && projectSetupToggle) {
        var syncProjectSetupState = function () {
          projectSetupToggle.setAttribute("aria-expanded", String(projectSetup.open));
        };
        syncProjectSetupState();
        projectSetup.addEventListener("toggle", syncProjectSetupState);
      }
      // Projects Hub (connected to /api/projects-hub backend)
      var hub = document.getElementById("view-projects");
      var grid = document.getElementById("projects-hub-grid");
      var hubStatus = document.getElementById("projects-hub-status");
      var countEl = document.getElementById("projects-hub-count");
      var dirEl = document.getElementById("projects-hub-dir");
      var searchEl = document.getElementById("projects-hub-search");
      var refreshBtn = document.getElementById("btn-hub-refresh");
      var projBtn = document.getElementById("btn-projects");
      var newBtn = document.getElementById("btn-hub-new-project");
      var newCancelBtn = document.getElementById("btn-new-project-cancel");
      var settingsDirInput = document.getElementById("settings-projects-dir");
      var settingsDirSave = document.getElementById("btn-save-projects-dir");
      var settingsDirReset = document.getElementById("btn-reset-projects-dir");
      var settingsDirStatus = document.getElementById("projects-dir-status");
      var cachedProjects = [];
      var projectsLoadId = 0;
      var openingProjectId = "";
      var showHubMessage = function (message, kind) {
        if (!hubStatus) return;
        var text = message || "";
        hubStatus.textContent = text;
        hubStatus.classList.toggle("is-visible", !!text);
        hubStatus.classList.toggle("is-error", !!text && kind === "error");
      };
      var readActiveProjectId = function () {
        try { return localStorage.getItem("h3.activeProjectHub") || ""; }
        catch { return ""; }
      };
      var writeActiveProjectId = function (id) {
        try {
          if (id) localStorage.setItem("h3.activeProjectHub", id);
          else localStorage.removeItem("h3.activeProjectHub");
          return true;
        } catch { return false; }
      };
      var setTopbarCurrent = function (id) {
        if (typeof window.h3SetTopbarCurrent === "function") {
          window.h3SetTopbarCurrent(id);
          return;
        }
        document.querySelectorAll("#workspace-switch .chip").forEach(function (button) {
          var active = button.id === id;
          button.classList.toggle("on", active);
          if (active) button.setAttribute("aria-current", "page");
          else button.removeAttribute("aria-current");
        });
      };
      var setHubVisible = function (show) {
        if (!hub) return;
        hub.classList.toggle("hidden", !show);
        if (projBtn) {
          projBtn.setAttribute("aria-expanded", show ? "true" : "false");
        }
        if (show) {
          ["view-gallery", "view-settings", "view-support"].forEach(function (id) {
            document.getElementById(id)?.classList.add("hidden");
          });
          setTopbarCurrent("btn-projects");
          var wsOut = document.getElementById("sb-workspace");
          if (wsOut) wsOut.textContent = uiText("nav.projects");
          loadProjects();
        } else if (projBtn?.getAttribute("aria-current") === "page" && !document.body.classList.contains("ws-music")) {
          setTopbarCurrent(null);
        }
      };
      window.h3HideProjectsHub = function () { setHubVisible(false); };
      window.h3ShowProjectsHub = function () { setHubVisible(true); };
      var renderProjects = function () {
        if (!grid) return;
        var q = (searchEl?.value || "").trim().toLowerCase();
        var list = q ? cachedProjects.filter(function (p) {
          return (p.name || "").toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q);
        }) : cachedProjects;
        if (countEl) countEl.textContent = String(cachedProjects.length);
        if (!list.length) {
          grid.innerHTML = q
            ? '<div class="projects-hub-empty">' + uiText("hub.noSearchMatches") + '</div>'
            : '<div class="projects-hub-empty">' + uiText("hub.noProjectsHint") + '</div>';
          if (hubStatus) hubStatus.textContent = q ? uiText("hub.noSearchMatches") : uiText("hub.noProjects");
          return;
        }
        if (hubStatus) hubStatus.textContent = q
          ? uiText(list.length === 1 ? "hub.searchMatchOne" : "hub.searchMatchMany", { count: list.length })
          : uiText(list.length === 1 ? "hub.projectAvailableOne" : "hub.projectAvailableMany", { count: list.length });
        grid.innerHTML = "";
        list.forEach(function (p) {
          var card = document.createElement("article");
          card.className = "project-hub-card";
          if (p.cover) {
            var cov = document.createElement("img");
            cov.className = "project-hub-cover";
            cov.src = p.cover;
            cov.alt = p.name || uiText("hub.projectCoverAlt");
            card.append(cov);
          }
          var title = document.createElement("h3");
          title.textContent = p.name || uiText("hub.untitledProject");
          var badge = document.createElement("span");
          badge.className = "project-type-badge";
          badge.textContent = p.type === "music" ? uiText("nav.musicVideo") : uiText("nav.director");
          title.append(" ", badge);
          var desc = document.createElement("p");
          desc.className = "muted";
          desc.textContent = p.description || uiText("hub.savedOnDisk");
          var meta = document.createElement("p");
          meta.className = "muted";
          meta.style.opacity = ".75";
          meta.textContent = p.updated_at ? uiText("hub.updatedAt", { date: new Date(p.updated_at).toLocaleString() }) : "";
          var actions = document.createElement("div");
          actions.className = "project-hub-actions";
          var openBtn = document.createElement("button");
          openBtn.type = "button";
          openBtn.className = "cta";
          openBtn.dataset.hubOpenProject = p.id;
          openBtn.textContent = uiText("hub.open");
          if (openingProjectId) {
            openBtn.disabled = true;
            openBtn.setAttribute("aria-disabled", "true");
            if (openingProjectId === p.id) {
              openBtn.classList.add("is-loading");
              openBtn.setAttribute("aria-busy", "true");
              openBtn.textContent = uiText("hub.opening");
            }
          }
          if (window.h3ActiveProject?.id === p.id || readActiveProjectId() === p.id) card.classList.add("is-active-project");
          openBtn.onclick = async function () {
            if (openingProjectId || openBtn.disabled) return;
            openingProjectId = p.id;
            grid?.querySelectorAll("[data-hub-open-project], [data-hub-delete-project]").forEach(function (button) {
              button.disabled = true;
              button.setAttribute("aria-disabled", "true");
            });
            openBtn.disabled = true;
            openBtn.classList.add("is-loading");
            openBtn.setAttribute("aria-busy", "true");
            openBtn.textContent = uiText("hub.opening");
            showHubMessage(uiText("hub.opening"));
            try {
              var r = await fetch("/api/projects-hub/" + encodeURIComponent(p.id));
              if (r.status === 404) throw new Error(uiText("hub.projectMissing"));
              if (!r.ok) {
                var detail = await r.json().catch(function () { return {}; });
                throw new Error(detail.detail || uiText("hub.loadProjectHttp", { status: r.status }));
              }
              var full = await r.json();
              if (!full || typeof full !== "object" || Array.isArray(full) || full.id !== p.id) {
                throw new Error(uiText("hub.invalidProject"));
              }
              if (full.type === "music") {
                if (typeof window.h3OpenMusicProject !== "function") throw new Error(uiText("hub.musicUnavailable"));
                await window.h3OpenMusicProject(full);
              } else {
                if (typeof window.h3OpenCinemaProject === "function") {
                  await window.h3OpenCinemaProject(full);
                } else {
                  window.h3ActiveProject = full;
                  document.getElementById("ws-director")?.click();
                }
              }
              setHubVisible(false);
              writeActiveProjectId(full.id);
              var activeName = document.getElementById("active-project-name");
              if (activeName) activeName.textContent = full.name || uiText("hub.projectFallback");
              document.title = (full.name || uiText("hub.projectFallback")) + " · Cannelia Studio";
              // Restore saved generation & LLM parameters into Studio controls
              var st = full.settings || {};
              var durEl = document.getElementById("cinema-duration");
              if (durEl && st.duration) durEl.value = String(st.duration);
              var varEl = document.getElementById("cinema-variable-duration");
              if (varEl && typeof st.variable_duration === "boolean") {
                varEl.checked = st.variable_duration;
                varEl.dispatchEvent(new Event("change", { bubbles: true }));
              }
              var contEl = document.getElementById("cinema-seamless-toggle");
              if (contEl && typeof st.continuum === "boolean") {
                contEl.checked = st.continuum;
                contEl.dispatchEvent(new Event("change", { bubbles: true }));
              }
              var seedEl = document.getElementById("cinema-seed");
              if (seedEl && st.seed != null) seedEl.value = String(st.seed);
              var qBtn = st.quality && document.querySelector('#cinema-quality-chips [data-quality="' + st.quality + '"]');
              if (qBtn) qBtn.click();
              var llmEl = document.getElementById("llm-provider");
              if (llmEl && st.llm_provider) {
                llmEl.value = st.llm_provider;
                llmEl.dispatchEvent(new Event("change", { bubbles: true }));
              }
            } catch (err) {
              showHubMessage(uiText("hub.openFailed", { error: err.message || uiText("hub.unknownError") }), "error");
            } finally {
              openingProjectId = "";
              grid?.querySelectorAll("[data-hub-open-project], [data-hub-delete-project]").forEach(function (button) {
                button.disabled = false;
                button.removeAttribute("aria-disabled");
                button.classList.remove("is-loading");
                button.removeAttribute("aria-busy");
                if (button.dataset.hubOpenProject) button.textContent = uiText("hub.open");
              });
            }
          };
          var delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "btn-ghost";
          delBtn.dataset.hubDeleteProject = p.id;
          delBtn.disabled = Boolean(openingProjectId);
          if (openingProjectId) delBtn.setAttribute("aria-disabled", "true");
          delBtn.textContent = uiText("hub.delete");
          delBtn.onclick = function () {
            if (window.h3ActiveProject?.id === p.id || readActiveProjectId() === p.id) {
              showHubMessage(uiText("hub.deleteActiveProject"), "error");
              return;
            }
            var dlg = document.getElementById("confirm-delete-dialog");
            var msg = document.getElementById("confirm-delete-msg");
            var okBtn = document.getElementById("btn-confirm-delete-ok");
            var cancelBtn = document.getElementById("btn-confirm-delete-cancel");
            if (!dlg || !okBtn || !cancelBtn) return;
            if (msg) msg.textContent = uiText("hub.deleteConfirm", { name: p.name });
            dlg.showModal();
            cancelBtn.onclick = function () { dlg.close(); };
            okBtn.onclick = async function () {
              okBtn.disabled = true;
              showHubMessage("");
              try {
                var r = await fetch("/api/projects-hub/" + encodeURIComponent(p.id), { method: "DELETE" });
                if (!r.ok && r.status !== 404) {
                  var detail = await r.json().catch(function () { return {}; });
                  throw new Error(detail.detail || uiText("hub.deleteHttp", { status: r.status }));
                }
                if (window.h3ActiveProject?.id === p.id) {
                  window.h3ActiveProject = null;
                  writeActiveProjectId("");
                  var activeName = document.getElementById("active-project-name");
                  if (activeName) activeName.textContent = uiText("hub.projectFallback");
                }
                dlg.close();
                await loadProjects();
              } catch (err) {
                dlg.close();
                showHubMessage(uiText("hub.deleteFailed", { error: err.message || uiText("hub.unknownError") }), "error");
              }
              okBtn.disabled = false;
            };
          };
          actions.append(openBtn, delBtn);
          card.append(title, desc, meta, actions);
          grid.append(card);
        });
      };
      var loadProjects = async function () {
        var requestId = ++projectsLoadId;
        showHubMessage("");
        if (grid) grid.setAttribute("aria-busy", "true");
        if (hubStatus) hubStatus.textContent = uiText("hub.loading");
        if (grid && !cachedProjects.length) {
          grid.innerHTML = '<div class="projects-hub-empty">' + uiText("hub.loading") + '</div>';
        }
        try {
          var r = await fetch("/api/projects-hub", { cache: "no-store" });
          if (!r.ok) throw new Error(uiText("hub.httpError", { status: r.status }));
          var data = await r.json();
          if (requestId !== projectsLoadId) return;
          if (!data || typeof data !== "object" || !Array.isArray(data.projects) ||
              !data.projects.every(function (project) {
                return project && typeof project === "object" && typeof project.id === "string";
              })) {
            throw new Error(uiText("hub.invalidProjectList"));
          }
          cachedProjects = data.projects;
          if (dirEl) dirEl.textContent = data.projects_dir || "";
          if (settingsDirInput) settingsDirInput.value = data.projects_dir || "";
          renderProjects();
        } catch (err) {
          if (requestId !== projectsLoadId) return;
          if (grid && !cachedProjects.length) {
            grid.replaceChildren();
            var message = document.createElement("div");
            message.className = "projects-hub-empty";
            message.textContent = uiText("hub.loadFailed", { error: err.message });
            grid.append(message);
          }
          showHubMessage(uiText("hub.loadFailed", { error: err.message }), "error");
        } finally {
          if (requestId === projectsLoadId && grid) grid.setAttribute("aria-busy", "false");
        }
      };
      var restoreActiveHubProject = async function () {
        var savedId = readActiveProjectId();
        if (!savedId) return;
        try {
          var r = await fetch("/api/projects-hub/" + encodeURIComponent(savedId), { cache: "no-store" });
          if (!r.ok) {
            if (r.status === 404) {
              writeActiveProjectId("");
              showHubMessage(uiText("hub.restoreMissing"));
              return;
            }
            throw new Error(uiText("hub.httpError", { status: r.status }));
          }
          var project = await r.json();
          if (!project || typeof project !== "object" || Array.isArray(project) || project.id !== savedId) {
            throw new Error(uiText("hub.invalidProject"));
          }
          var activeName = document.getElementById("active-project-name");
          if (activeName) activeName.textContent = project.name || uiText("hub.projectFallback");
          if (project.type === "music") {
            if (typeof window.h3OpenMusicProject !== "function") throw new Error(uiText("hub.musicUnavailable"));
            await window.h3OpenMusicProject(project);
          } else if (typeof window.h3OpenCinemaProject === "function") {
            await window.h3OpenCinemaProject(project);
          } else if (typeof window.h3SetActiveHubProject === "function") {
            await window.h3SetActiveHubProject(project);
          }
          setHubVisible(false);
        } catch (err) {
          console.warn("Could not restore the active project", err);
          showHubMessage(uiText("hub.restoreFailed", { error: err.message || uiText("hub.unknownError") }), "error");
        }
      };
      var newDialog = document.getElementById("new-project-dialog");
      var newForm = document.getElementById("new-project-form");
      var newNameInput = document.getElementById("new-project-name");
      var newTypeSelect = document.getElementById("new-project-type");
      var newDescInput = document.getElementById("new-project-desc");
      var newCoverInput = document.getElementById("new-project-cover");
      var newCoverPreview = document.getElementById("new-project-cover-preview");
      var wizBack = document.getElementById("btn-wiz-back");
      var wizNext = document.getElementById("btn-wiz-next");
      var wizSubmit = document.getElementById("btn-new-project-submit");
      var wizStatus = document.getElementById("wiz-status");
      var wizImport = document.getElementById("wiz-import-file");
      var wizQuality = document.getElementById("wiz-quality");
      var wizFps = document.getElementById("wiz-fps");
      var wizDuration = document.getElementById("wiz-duration");
      var wizSeed = document.getElementById("wiz-seed");
      var wizImgProv = document.getElementById("wiz-image-provider");
      var wizLlmProv = document.getElementById("wiz-llm-provider");
      var wizContinuum = document.getElementById("wiz-continuum");
      var wizVarDur = document.getElementById("wiz-variable-dur");
      var activePreset = "short_film";
      var wizStep = 1;
      var pendingCreatedProject = null;
      var pendingProjectImportRequired = false;
      var pendingCreateRequestId = "";
      var projectSubmitBusy = false;
      var makeCreateRequestId = function () {
        if (window.crypto && typeof window.crypto.randomUUID === "function") {
          return window.crypto.randomUUID().replaceAll("-", "");
        }
        return Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
      };
      var PRESETS = {
        short_film: { type: "director", quality: "736", fps: "24", duration: "5", continuum: true, variable_duration: false },
        music_video: { type: "music", quality: "736", fps: "24", duration: "5", continuum: true, variable_duration: true },
        reels: { type: "director", quality: "768", fps: "24", duration: "4", continuum: true, variable_duration: false },
        blank: { type: "director", quality: "736", fps: "24", duration: "5", continuum: false, variable_duration: false }
      };
      var applyPreset = function (key) {
        activePreset = PRESETS[key] ? key : "blank";
        var p = PRESETS[activePreset];
        if (newTypeSelect) newTypeSelect.value = p.type;
        if (wizQuality) wizQuality.value = p.quality;
        if (wizFps) wizFps.value = p.fps;
        if (wizDuration) wizDuration.value = p.duration;
        if (wizContinuum) wizContinuum.checked = p.continuum;
        if (wizVarDur) wizVarDur.checked = p.variable_duration;
        document.querySelectorAll("#wiz-presets .wiz-preset-btn").forEach(function (b) {
          var selected = b.dataset.preset === activePreset;
          b.classList.toggle("is-active", selected);
          b.setAttribute("aria-pressed", String(selected));
        });
      };
      var setWizStep = function (n) {
        wizStep = Math.max(1, Math.min(3, n));
        document.querySelectorAll("#new-project-dialog [data-wiz-pane]").forEach(function (p) {
          p.classList.toggle("hidden", Number(p.dataset.wizPane) !== wizStep);
        });
        document.querySelectorAll("#new-project-dialog [data-wiz-ind]").forEach(function (ind) {
          var i = Number(ind.dataset.wizInd);
          ind.classList.toggle("is-active", i === wizStep);
          ind.classList.toggle("is-done", i < wizStep);
          if (i === wizStep) ind.setAttribute("aria-current", "step");
          else ind.removeAttribute("aria-current");
        });
        if (wizBack) wizBack.classList.toggle("hidden", wizStep === 1);
        if (wizNext) wizNext.classList.toggle("hidden", wizStep === 3);
        if (wizSubmit) wizSubmit.classList.toggle("hidden", wizStep !== 3);
        if (newDialog?.open) {
          var pane = document.querySelector('#new-project-dialog [data-wiz-pane="' + wizStep + '"]');
          var focusTarget = pane?.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])')
            || pane?.querySelector('button:not([disabled])');
          focusTarget?.focus({ preventScroll: true });
        }
      };
      document.querySelectorAll("#wiz-presets .wiz-preset-btn").forEach(function (b) {
        b.addEventListener("click", function () { applyPreset(b.dataset.preset); });
      });
      if (newTypeSelect) newTypeSelect.addEventListener("change", function () {
        var nextPreset = newTypeSelect.value === "music"
          ? "music_video"
          : activePreset === "music_video" ? "short_film" : activePreset;
        applyPreset(nextPreset);
      });
      if (wizBack) wizBack.addEventListener("click", function () { setWizStep(wizStep - 1); });
      if (wizNext) wizNext.addEventListener("click", function () {
        if (wizStep === 1 && !(newNameInput?.value || "").trim()) {
          newNameInput?.focus();
          return;
        }
        setWizStep(wizStep + 1);
      });
      var coverDataUrl = "";
      if (newCoverInput) {
        newCoverInput.addEventListener("change", function () {
          var f = newCoverInput.files && newCoverInput.files[0];
          if (!f) { coverDataUrl = ""; if (newCoverPreview) newCoverPreview.classList.add("hidden"); return; }
          var reader = new FileReader();
          reader.onload = function () {
            coverDataUrl = String(reader.result || "");
            if (newCoverPreview) { newCoverPreview.src = coverDataUrl; newCoverPreview.classList.remove("hidden"); }
          };
          reader.readAsDataURL(f);
        });
      }
      if (newBtn && newDialog && newForm) {
        newDialog.addEventListener("close", function () {
          if (!pendingCreatedProject || !pendingProjectImportRequired) return;
          var abandonedName = pendingCreatedProject.name || uiText("hub.projectFallback");
          pendingCreatedProject = null;
          pendingProjectImportRequired = false;
          pendingCreateRequestId = "";
          showHubMessage('"' + abandonedName + '" was created, but its package was not imported. It remains in Projects.', "error");
        });
        newDialog.addEventListener("cancel", function (event) {
          if (projectSubmitBusy) event.preventDefault();
        });
        newBtn.addEventListener("click", function () {
          if (newNameInput) newNameInput.value = "";
          if (newDescInput) newDescInput.value = "";
          if (newCoverInput) newCoverInput.value = "";
          if (wizImport) wizImport.value = "";
          pendingCreatedProject = null;
          pendingProjectImportRequired = false;
          pendingCreateRequestId = makeCreateRequestId();
          if (wizStatus) { wizStatus.textContent = ""; wizStatus.className = "wiz-status muted"; }
          if (wizSubmit) { wizSubmit.disabled = false; wizSubmit.removeAttribute("aria-busy"); wizSubmit.textContent = uiText("hub.create"); }
          if (wizSeed) wizSeed.value = "-1";
          if (wizImgProv) wizImgProv.value = "h3-studio";
          if (wizLlmProv) wizLlmProv.value = "";
          coverDataUrl = "";
          if (newCoverPreview) { newCoverPreview.src = ""; newCoverPreview.classList.add("hidden"); }
          applyPreset("short_film");
          setWizStep(1);
          newDialog.showModal();
          setTimeout(function () { newNameInput?.focus(); }, 20);
        });
        if (newCancelBtn) newCancelBtn.addEventListener("click", function () {
          if (projectSubmitBusy) return;
          newDialog.close();
        });
        newForm.addEventListener("submit", async function (e) {
          e.preventDefault();
          if (wizSubmit?.disabled) return;
          if (wizStep !== 3) {
            setWizStep(wizStep + 1);
            return;
          }
          var name = (newNameInput?.value || "").trim();
          if (!name) { setWizStep(1); newNameInput?.focus(); return; }
          var desc = (newDescInput?.value || "").trim();
          var projType = newTypeSelect?.value === "music" ? "music" : "director";
          var settings = {
            quality: wizQuality?.value || "736",
            fps: Number(wizFps?.value || 24),
            duration: Number(wizDuration?.value || 5),
            seed: Number(wizSeed?.value || -1),
            image_provider: wizImgProv?.value || "h3-studio",
            llm_provider: wizLlmProv?.value || "",
            continuum: !!wizContinuum?.checked,
            variable_duration: !!wizVarDur?.checked
          };
          var impFile = wizImport && wizImport.files && wizImport.files[0];
          var packageImported = false;
          projectSubmitBusy = true;
          if (newCancelBtn) newCancelBtn.disabled = true;
          if (wizSubmit) { wizSubmit.disabled = true; wizSubmit.setAttribute("aria-busy", "true"); }
          if (wizStatus) {
            wizStatus.textContent = pendingCreatedProject ? uiText("hub.createRetryingImport") : uiText("hub.createStarting");
            wizStatus.className = "wiz-status muted is-busy";
          }
          try {
            var created = pendingCreatedProject;
            if (!created) {
              if (!pendingCreateRequestId) pendingCreateRequestId = makeCreateRequestId();
              var r = await fetch("/api/projects-hub", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: name, type: projType, preset: activePreset, description: desc, cover: coverDataUrl, settings: settings, data: {}, request_id: pendingCreateRequestId }),
              });
              if (!r.ok) {
                var ce = await r.json().catch(function () { return {}; });
                throw new Error(ce.detail || uiText("hub.createFailed"));
              }
              created = await r.json();
              pendingCreatedProject = created;
              pendingProjectImportRequired = !!impFile;
            }
            if (pendingCreatedProject && pendingProjectImportRequired && !impFile) {
              throw new Error(uiText("hub.createChoosePackage"));
            }
            if (impFile && !created.id) throw new Error(uiText("hub.createMissingId"));
            if (impFile && created.id) {
              var fd = new FormData();
              fd.append("file", impFile);
              var ir = await fetch("/api/projects-hub/" + encodeURIComponent(created.id) + "/import-file", { method: "POST", body: fd });
              var importResult = await ir.json().catch(function () { return {}; });
              if (!ir.ok) {
                throw new Error(importResult.detail || uiText("hub.createImportFailed"));
              }
              if (importResult.ok !== true) throw new Error(uiText("hub.createImportUnconfirmed"));
              var importedFilm = importResult.film;
              if (!importedFilm || typeof importedFilm !== "object" || !importedFilm.film_id || !Array.isArray(importedFilm.shots)) {
                throw new Error(uiText("hub.createImportInvalid"));
              }
              var importedShots = importedFilm.shots.length;
              var importedChapters = Array.isArray(importedFilm.chapters) ? importedFilm.chapters.length : 0;
              packageImported = true;
            }
            pendingCreatedProject = null;
            pendingProjectImportRequired = false;
            pendingCreateRequestId = "";
            newDialog.close();
            if (wizStatus) wizStatus.textContent = "";
            await loadProjects();
            showHubMessage(packageImported
              ? uiText("hub.createImportSuccess", { shots: importedShots, chapters: importedChapters })
              : uiText("hub.createSuccess"));
          } catch (err) {
            if (wizStatus) {
              wizStatus.textContent = pendingCreatedProject
                ? uiText("hub.createImportFailure", { error: err.message })
                : err.message;
              wizStatus.className = "wiz-status is-error";
              wizStatus.focus();
            } else if (window.h3Toast) window.h3Toast(err.message);
            else console.error("Could not complete the project action:", err);
            if (pendingCreatedProject) {
              if (wizSubmit) wizSubmit.textContent = uiText("hub.retryImport");
              loadProjects();
            }
          } finally {
            projectSubmitBusy = false;
            if (newCancelBtn) newCancelBtn.disabled = false;
            if (wizSubmit) { wizSubmit.disabled = false; wizSubmit.removeAttribute("aria-busy"); }
            if (wizStatus?.classList.contains("is-busy")) wizStatus.className = "wiz-status muted";
          }
        });
      }
      if (refreshBtn) refreshBtn.addEventListener("click", loadProjects);
      if (searchEl) searchEl.addEventListener("input", function () {
        showHubMessage("");
        renderProjects();
      });
      var saveProjectsDir = async function (val) {
        try {
          var r = await fetch("/api/projects-hub/config", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ projects_dir: val }),
          });
          var data = await r.json();
          if (!r.ok) throw new Error(data.detail || uiText("hub.folderSaveFailed"));
          if (settingsDirInput) settingsDirInput.value = data.projects_dir;
          if (settingsDirStatus) settingsDirStatus.textContent = uiText("hub.folderSaved", { path: data.projects_dir });
          loadProjects();
        } catch (err) {
          if (settingsDirStatus) settingsDirStatus.textContent = uiText("hub.folderSaveError", { error: err.message });
        }
      };
      if (settingsDirSave) settingsDirSave.addEventListener("click", function () { saveProjectsDir(settingsDirInput?.value || ""); });
      if (settingsDirReset) settingsDirReset.addEventListener("click", function () { saveProjectsDir(""); });
      if (projBtn) {
        projBtn.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          setHubVisible(true);
        }, true);
      }
      ["ws-director", "btn-gallery"].forEach(function (id) {
        var b = document.getElementById(id);
        if (b) b.addEventListener("click", function () { setHubVisible(false); });
      });
      // Mirror imported files (.zip/.json/.md) into the active project's folder on disk
      var impInput = document.getElementById("cinema-import-file");
      if (impInput) {
        impInput.addEventListener("change", function () {
          var proj = window.h3ActiveProject;
          var file = impInput.files && impInput.files[0];
          if (!proj || !proj.id || !file) return;
          var fd = new FormData();
          fd.append("file", file);
          fetch("/api/projects-hub/" + encodeURIComponent(proj.id) + "/import-file?copy_only=1", { method: "POST", body: fd })
            .then(async function (response) {
              if (response.ok) return;
              var data = await response.json().catch(function () { return {}; });
              throw new Error(data.detail || uiText("hub.copyImportFailed"));
            })
            .catch(function (err) { window.h3Toast?.(err.message); });
        }, true);
      }
      var prodSelBtn = document.getElementById("btn-produce-selected");
      if (prodSelBtn) {
        prodSelBtn.addEventListener("click", function () {
          var checked = document.querySelectorAll('#cinema-shots input[type="checkbox"]:checked, #job-list input[type="checkbox"]:checked');
          var triggered = 0;
          checked.forEach(function (cb) {
            var card = cb.closest(".cinema-shot, .cinema-section, .job-item, li");
            var runBtn = card && card.querySelector('button[data-action="produce"], button.cinema-shot-produce, button.cinema-section-produce');
            if (runBtn && !runBtn.disabled) { runBtn.click(); triggered++; }
          });
          var sb = document.getElementById("sb-status-text");
          if (sb) sb.textContent = triggered
            ? uiText(triggered === 1 ? "hub.queueSelectedOne" : "hub.queueSelectedMany", { count: triggered })
            : uiText("hub.selectShots");
        });
      }
      setHubVisible(true);
      void restoreActiveHubProject();
    })();
