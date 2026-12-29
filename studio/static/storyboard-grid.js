/* Modular Storyboard Grid & A/B Compare UI component (keeps app.js decoupled) */
(function (global) {
  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderStoryboardGrid(container, shots, options) {
    if (!container) return;
    const opts = options || {};
    const onSelect = typeof opts.onSelect === "function" ? opts.onSelect : null;

    container.classList.add("h3-storyboard-grid");
    container.innerHTML = (shots || [])
      .map((shot, index) => {
        const id = shot.section_id || shot.id || `T${String(index + 1).padStart(3, "0")}`;
        const status = shot.status || (shot.approved ? "approved" : shot.stale ? "stale" : "draft");
        const duration = Number(shot.durationSec || shot.duration || 5);
        const thumb = shot.thumb_url || shot.first_frame_url || "";
        const media = thumb
          ? `<img class="h3-storyboard-thumb" src="${esc(thumb)}" alt="${esc(id)}" loading="lazy">`
          : `<div class="h3-storyboard-thumb" aria-hidden="true"></div>`;
        return `<article class="h3-storyboard-card" data-shot-id="${esc(shot.id || id)}" data-status="${esc(status)}">
          ${media}
          <div class="h3-storyboard-meta">
            <strong>${esc(id)}</strong>
            <span>${esc(duration)}s · ${esc(status)}</span>
          </div>
          <div class="h3-storyboard-title">${esc(shot.title || shot.text || "").slice(0, 90)}</div>
        </article>`;
      })
      .join("");

    if (onSelect) {
      container.querySelectorAll(".h3-storyboard-card").forEach((card) => {
        card.addEventListener("click", () => onSelect(card.getAttribute("data-shot-id")));
      });
    }
  }

  function renderABCompare(container, urlA, urlB, options) {
    if (!container) return;
    const opts = options || {};
    const isVideo = Boolean(opts.isVideo);
    container.classList.add("h3-ab-compare");
    const tag = (url, label) =>
      isVideo
        ? `<figure><video src="${esc(url)}" controls playsinline></video><figcaption>${esc(label)}</figcaption></figure>`
        : `<figure><img src="${esc(url)}" alt="${esc(label)}"><figcaption>${esc(label)}</figcaption></figure>`;
    container.innerHTML = tag(urlA, opts.labelA || "A") + tag(urlB, opts.labelB || "B");
  }

  global.H3StoryboardGrid = {
    renderStoryboardGrid,
    renderABCompare,
  };
})(typeof window !== "undefined" ? window : globalThis);
