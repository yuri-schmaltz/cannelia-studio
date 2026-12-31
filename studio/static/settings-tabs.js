(() => {
  const root = document.getElementById("view-settings");
  if (!root) return;

  const tabs = [...root.querySelectorAll('[role="tab"]')]
    .filter((tab) => !tab.hidden && !tab.classList.contains("hidden") && getComputedStyle(tab).display !== "none");
  const panels = new Map(tabs.map((tab) => [tab, document.getElementById(tab.getAttribute("aria-controls"))]));

  function select(tabOrId, { focus = false } = {}) {
    const tab = typeof tabOrId === "string" ? document.getElementById(tabOrId) : tabOrId;
    if (!tab || !tabs.includes(tab)) return false;
    tabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = panels.get(item);
      if (panel) panel.hidden = !selected;
    });
    if (focus) tab.focus();
    return true;
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (event) => {
      const last = tabs.length - 1;
      const nextIndex = {
        ArrowLeft: index ? index - 1 : last,
        ArrowRight: index === last ? 0 : index + 1,
        Home: 0,
        End: last,
      }[event.key];
      if (nextIndex === undefined) return;
      event.preventDefault();
      select(tabs[nextIndex], { focus: true });
    });
  });

  const initial = tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0];
  if (initial) select(initial);
  window.H3SettingsTabs = Object.freeze({ select });
})();
