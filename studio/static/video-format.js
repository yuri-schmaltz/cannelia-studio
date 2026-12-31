/* Pure H3 video size and aspect helpers shared by Studio controls. */
(() => {
  const ASPECTS = Object.freeze(["16:9", "9:16", "1:1", "21:9", "4:3"]);
  const ASPECT_BASE = Object.freeze({
    "16:9": [1920, 1080],
    "9:16": [1080, 1920],
    "1:1": [1080, 1080],
    "21:9": [2560, 1080],
    "4:3": [1440, 1080],
  });
  // Official H3 sizes (ResolutionSelector, multiple of 32). Six practical MP tiers.
  // Legacy UI keys 720/1080 alias to 736/1088.
  const QUALITY_ALIASES = { "720": "736", "1080": "1088" };
  const QUALITY_KEYS = Object.freeze(["352", "480", "608", "736", "768", "1088"]);
  const QUALITY_SIZES = Object.freeze({
    "16:9": { 352: [608, 352], 480: [864, 480], 608: [1056, 608], 736: [1280, 736], 768: [1344, 768], 1088: [1920, 1088] },
    "9:16": { 352: [352, 608], 480: [480, 864], 608: [608, 1056], 736: [736, 1280], 768: [768, 1344], 1088: [1088, 1920] },
    "1:1": { 352: [448, 448], 480: [640, 640], 608: [800, 800], 736: [960, 960], 768: [1024, 1024], 1088: [1440, 1440] },
    "21:9": { 352: [704, 288], 480: [992, 416], 608: [1216, 512], 736: [1472, 640], 768: [1536, 672], 1088: [2208, 960] },
    "4:3": { 352: [544, 384], 480: [736, 576], 608: [928, 672], 736: [1120, 832], 768: [1184, 864], 1088: [1664, 1248] },
  });

  function normalizeQuality(quality) {
    let value = String(quality == null ? "736" : quality);
    value = QUALITY_ALIASES[value] || value;
    return QUALITY_KEYS.includes(value) ? value : "736";
  }

  function resolveSize(aspect, quality) {
    const key = normalizeQuality(quality);
    const preset = QUALITY_SIZES[aspect] && QUALITY_SIZES[aspect][key];
    if (preset) return preset;
    const base = ASPECT_BASE[aspect] || ASPECT_BASE["16:9"];
    const shortTarget = { 352: 352, 480: 480, 608: 608, 736: 736, 768: 768, 1088: 1088 }[key] || 736;
    const short = Math.min(base[0], base[1]) || 1;
    const scale = shortTarget / short;
    const snap32 = value => Math.max(32, Math.round(value / 32) * 32);
    return [snap32(base[0] * scale), snap32(base[1] * scale)];
  }

  function qualityChipLabel(quality, aspect) {
    const [width, height] = resolveSize(aspect, quality);
    return `${Math.min(width, height)}p`;
  }

  function aspectFromClip(job) {
    const saved = String(job?.aspect || "").trim();
    if (ASPECTS.includes(saved)) return saved;
    const width = Number(job?.width);
    const height = Number(job?.height);
    if (!(width > 0 && height > 0)) return "";
    const ratio = width / height;
    return ASPECTS.reduce((closest, candidate) => {
      const [w, h] = candidate.split(":").map(Number);
      return Math.abs(ratio - w / h) < Math.abs(ratio - closest[0] / closest[1])
        ? [w, h, candidate]
        : closest;
    }, [16, 9, "16:9"])[2];
  }

  window.H3VideoFormat = Object.freeze({ ASPECTS, normalizeQuality, resolveSize, qualityChipLabel, aspectFromClip });
})();
