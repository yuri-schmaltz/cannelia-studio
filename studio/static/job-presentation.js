/* Pure display summaries for render jobs; the caller supplies UI language strings. */
(() => {
  function videoSeconds(job) {
    if (job.mode === "continuum" && Number(job.continuum_chunk_seconds) > 0) {
      const count = job.continuum_prompts?.length || job.native_context_chunks || 1;
      return Number(job.continuum_chunk_seconds) * count;
    }
    return job.duration;
  }

  function productionMeta(job, { translate } = {}) {
    const t = typeof translate === "function" ? translate : key => key;
    const bits = [`${videoSeconds(job) || "?"}${t("sec")} · ${job.width || "?"}×${job.height || "?"} · ${job.mode || "t2v"}`];
    if (job.h3_models?.unet) bits.push(`Model: ${job.h3_models.unet}`);
    if (job.steps != null) bits.push(`Steps: ${job.steps} · ${job.sampler || ""}`);
    const spectrum = job.effective_spectrum;
    if (spectrum) bits.push(spectrum.enabled ? `Spectrum: ${spectrum.video_blend_weight != null && Number.isFinite(Number(spectrum.video_blend_weight)) ? Math.round(Number(spectrum.video_blend_weight) * 100) + "%" : "on"}` : "Spectrum: off");
    if (job.mode === "continuum") {
      const chunks = job.native_context_chunks || job.continuum_prompts?.length || 1;
      bits.push(`Native sequence: ${chunks} × ${job.continuum_chunk_seconds || job.duration || "?"}${t("sec")}`);
      if (job.continuity_method === "native_prefix" || job.continuum_resume) bits.push("Continuation: saved native context");
      else if (job.continuity_method === "native_latent_tail") bits.push("Native video/audio tail · 22 frames");
      else if (job.continue_from) bits.push("Between jobs: previous last frame");
      const storage = job.continuum_storage;
      if (storage?.state === "verified") {
        bits.push(`Run storage (current): ${storage.saved_chunks} chunks · ${storage.reused_chunks} reused · ${storage.generated_chunks} generated`);
      } else if (storage?.state === "native") {
        bits.push(`Native tail state: ${storage.saved_chunks} sections`);
      } else if (storage?.state === "prefix_verified") {
        bits.push(`Saved prefix verified: ${storage.saved_chunks} sections`);
      } else if (storage && ["missing", "unverified"].includes(storage.state)) {
        bits.push(`Storage not verified: ${storage.reason || "resume compatibility is unknown"}`);
      } else if (storage?.state === "saving") {
        bits.push("Storage verification pending");
      }
      if (job.continuum_reference_size) bits.push(`Reference size: ${job.continuum_reference_size}`);
      if (job.continuum_grouping === "chapter") bits.push("One sequence per chapter");
    }
    const names = String(job.effective_lora_name ?? job.lora_name ?? "").split("|").filter(Boolean);
    const strengths = job.effective_lora_strength;
    if (names.length) bits.push("LoRA: " + names.map(name => {
      const weight = typeof strengths === "object" && strengths ? strengths[name] : (strengths ?? job.lora_strengths?.[name] ?? job.lora_strength);
      return name.replace(/\.safetensors$/i, "") + (weight != null ? ` (${weight})` : "");
    }).join(" + "));
    else if (job.effective_lora_name !== undefined) bits.push("LoRA: none");
    if (job.character_manifest?.length) bits.push("Cast: " + job.character_manifest.map(actor => actor.name).join(", "));
    return bits.join(" · ");
  }

  window.H3JobPresentation = Object.freeze({ videoSeconds, productionMeta });
})();
