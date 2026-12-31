(() => {
  const normalizeTab = (tab) => tab === "create" || tab === "library" ? tab : "list";
  let loadLibrary = () => {};

  function select(kind, tab, options = {}) {
    const assetKind = String(kind || "");
    const selectedTab = normalizeTab(tab);
    const tablist = document.querySelector(`.cinema-asset-tabs[data-asset-kind="${CSS.escape(assetKind)}"]`);
    if (!tablist) return false;

    const tabs = [...tablist.querySelectorAll('[role="tab"][data-asset-tab]')];
    const libraryTab = tabs.find((button) => button.dataset.assetTab === "library");
    if (selectedTab === "library") libraryTab?.classList.remove("hidden");

    tablist.classList.toggle("is-open", selectedTab !== "list" || Boolean(options.keepTabsOpen));
    const section = tablist.closest(".cinema-stack");
    section?.querySelector(".cinema-import-btn")?.setAttribute("aria-expanded", String(selectedTab === "library"));
    section?.querySelector(".cinema-create-tab-btn")?.setAttribute("aria-expanded", String(selectedTab === "create"));

    tabs.forEach((button) => {
      const active = button.dataset.assetTab === selectedTab;
      button.classList.toggle("on", active);
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    });
    document.querySelectorAll(`.cinema-asset-tab-panel[data-asset-kind="${CSS.escape(assetKind)}"][data-asset-panel]`).forEach((panel) => {
      const active = panel.dataset.assetPanel === selectedTab;
      panel.classList.toggle("hidden", !active);
      panel.hidden = !active;
    });

    if (selectedTab === "library" && !options.skipLibraryLoad) void loadLibrary();
    return true;
  }

  function bindAll(options = {}) {
    if (typeof options.loadLibrary === "function") loadLibrary = options.loadLibrary;
    document.querySelectorAll(".cinema-asset-tabs").forEach((tablist) => {
      if (tablist.dataset.assetTabsBound === "true") return;
      tablist.dataset.assetTabsBound = "true";
      tablist.addEventListener("click", (event) => {
        const button = event.target.closest("[data-asset-tab]");
        if (!button || !tablist.contains(button)) return;
        select(tablist.dataset.assetKind, button.dataset.assetTab, { keepTabsOpen: true });
      });
      tablist.addEventListener("keydown", (event) => {
        const current = event.target.closest('[role="tab"]');
        if (!current || !tablist.contains(current) || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        const available = [...tablist.querySelectorAll('[role="tab"]')].filter((button) =>
          !button.hidden && !button.classList.contains("hidden") && getComputedStyle(button).display !== "none");
        const index = available.indexOf(current);
        if (index < 0 || !available.length) return;
        const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? available.length - 1
          : (index + (event.key === "ArrowRight" ? 1 : available.length - 1)) % available.length;
        event.preventDefault();
        const next = available[nextIndex];
        select(tablist.dataset.assetKind, next.dataset.assetTab, { keepTabsOpen: true });
        next.focus();
      });
    });
  }

  window.H3CinemaAssetTabs = Object.freeze({ bindAll, select });
})();
