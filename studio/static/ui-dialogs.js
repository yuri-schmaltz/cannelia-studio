(() => {
  "use strict";
  let nextId = 0;

  const translate = (key, fallback) => {
    try { return typeof window.t === "function" ? window.t(key) : fallback; }
    catch { return fallback; }
  };

  function ask({ title = "Confirm", message = "", label = "", value = null,
    okLabel = translate("film.ws.ok", "OK"), cancelLabel = translate("cinema.sceneCancel", "Cancel") } = {}) {
    return new Promise((resolve) => {
      const dialog = document.createElement("dialog");
      const id = `h3-dialog-${++nextId}`;
      dialog.className = "h3-dialog ui-ask-dialog";
      dialog.setAttribute("aria-labelledby", `${id}-title`);

      const heading = document.createElement("h2");
      heading.id = `${id}-title`;
      heading.className = "dialog-title";
      heading.textContent = title;
      dialog.append(heading);

      if (message) {
        const description = document.createElement("p");
        description.id = `${id}-description`;
        description.className = "confirm-delete-message";
        description.textContent = message;
        dialog.setAttribute("aria-describedby", description.id);
        dialog.append(description);
      }

      let input = null;
      if (value !== null) {
        const field = document.createElement("label");
        field.className = "h3-dialog-field";
        field.append(document.createTextNode(label));
        input = document.createElement("input");
        input.type = "text";
        input.value = value;
        field.append(input);
        dialog.append(field);
      }

      const actions = document.createElement("div");
      actions.className = "h3-dialog-actions";
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "btn-ghost";
      cancel.textContent = cancelLabel;
      const ok = document.createElement("button");
      ok.type = "button";
      ok.className = "cta";
      ok.textContent = okLabel;
      actions.append(cancel, ok);
      dialog.append(actions);

      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        if (dialog.open) dialog.close();
        dialog.remove();
        resolve(result);
      };
      const accept = () => finish(input ? input.value : true);
      const reject = () => finish(input ? null : false);
      dialog.addEventListener("cancel", (event) => { event.preventDefault(); reject(); });
      cancel.addEventListener("click", reject);
      ok.addEventListener("click", accept);
      input?.addEventListener("keydown", (event) => {
        if (event.key === "Enter") { event.preventDefault(); accept(); }
      });

      document.body.append(dialog);
      dialog.showModal();
      if (input) { input.focus(); input.select(); } else ok.focus();
    });
  }

  window.h3AskDialog = ask;
  window.h3ConfirmDialog = ({ title = "Confirm", message = "", okLabel } = {}) =>
    ask({ title, message, okLabel });

  const overlayDialogs = new Map();
  const returnFocus = new Map();
  const resolveElement = (value) => typeof value === "string" ? document.getElementById(value) : value;
  function showOverlay(value, initialFocus, onEscape, returnFocusTarget) {
    const overlay = resolveElement(value);
    if (!overlay) return;
    overlay.classList.remove("hidden");
    overlay.setAttribute("aria-hidden", "false");
    activateOverlay(overlay, onEscape, returnFocusTarget);
    resolveElement(initialFocus)?.focus();
  }
  function activateOverlay(value, onEscape, returnFocusTarget) {
    const overlay = resolveElement(value);
    if (!overlay) return;
    if (!overlayDialogs.has(overlay)) {
      const active = returnFocusTarget || document.activeElement;
      returnFocus.set(overlay, active instanceof HTMLElement && active !== document.body ? active : null);
    }
    overlayDialogs.set(overlay, onEscape);
  }
  function deactivateOverlay(value, fallbackFocus) {
    const overlay = resolveElement(value);
    if (!overlay) return;
    overlayDialogs.delete(overlay);
    const target = returnFocus.get(overlay);
    returnFocus.delete(overlay);
    if (target?.isConnected && !overlay.contains(target)) target.focus();
    else resolveElement(fallbackFocus)?.focus();
  }
  function hideOverlay(value) {
    const overlay = resolveElement(value);
    if (!overlay) return;
    overlay.classList.add("hidden");
    overlay.setAttribute("aria-hidden", "true");
    deactivateOverlay(overlay);
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.querySelector("dialog[open]")) return;
    const overlay = [...overlayDialogs.keys()].reverse().find((item) =>
      !item.classList.contains("hidden") && item.getAttribute("aria-hidden") !== "true");
    if (event.key === "Escape") {
      if (!overlay) {
        const floating = [...document.querySelectorAll("[data-escape-close]")].reverse().find((item) => {
          if (item.hidden || item.classList.contains("hidden") || item.getAttribute("aria-hidden") === "true" || item.inert) return false;
          if (item instanceof HTMLDetailsElement) return item.open;
          return true;
        });
        if (!floating) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        const closeButton = document.getElementById(floating.dataset.escapeClose);
        if (closeButton && !closeButton.disabled) closeButton.click();
        else {
          floating.classList.add("hidden");
        }
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      overlayDialogs.get(overlay)?.();
      return;
    }
    if (!overlay) return;
    if (event.key !== "Tab") return;
    const focusable = [...overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((item) => !item.hidden && item.getClientRects().length);
    const dialog = overlay.querySelector('[role="dialog"]');
    if (!focusable.length) {
      event.preventDefault();
      dialog?.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !overlay.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !overlay.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  });
  window.h3OverlayDialogs = { show: showOverlay, hide: hideOverlay, activate: activateOverlay, deactivate: deactivateOverlay };
})();
