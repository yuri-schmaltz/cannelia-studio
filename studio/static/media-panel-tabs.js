(() => {
  const hub = document.getElementById("media-hub");
  if (!hub) return;
  // Keep this controller scoped to the media tablist. The production drawer
  // contains its own (nested) lane tabs and must keep its panel visible.
  const tabs = [...hub.querySelectorAll('.media-tabs > [role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  function select(index, focus = false) {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      if (panels[i]) panels[i].hidden = !active;
    });
    if (focus) tabs[index]?.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(index));
    tab.addEventListener("keydown", (event) => {
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      select(next, true);
    });
  });
  const declaredActive = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
  const playerTab = tabs.findIndex((tab) => tab.id === "media-tab-player");
  select(declaredActive >= 0 ? declaredActive : Math.max(0, playerTab));
})();
