(() => {
  "use strict";

  function emptyCinemaStructured() {
    return {
      title: "",
      location: "",
      character: "",
      action: "",
      dialogue: "",
      dialogue_lang: "auto",
      camera: "",
      visual_style: "",
      audio: "",
      music: "",
      important: "",
      reference_subjects: "",
      reference_environment: "",
      opening_frame: "",
      ending_frame: "",
      camera_framing: "",
      camera_angle: "",
      camera_movement: "",
      camera_amplitude: "",
      camera_speed: "",
      camera_target: "",
      transition: "",
      beats: "",
      backdrop: "",
    };
  }

  const GENRE_CRAFT = {
    sci_fi_hard: {
      visual_style: "Live-action, cinematic, hard-science deep-space realism",
      craft: "maintainable aerospace structures, practical cabin point lights, worn titanium, reflective spacesuits, instrument displays, cold controlled contrast, physically plausible floating dust",
      avoid: "neon cyberpunk pollution, holographic UI clutter, cybernetic bodies, rain-soaked neon streets",
      camera_bias: "Favor medium, close, and close-up. Use wide only for true scale of space architecture.",
      soundscape: "mechanical cabin hum, soft suit fabric, distant instrument beeps, controlled air recirculation",
      music: "N/A",
    },
    sci_fi_opera: {
      visual_style: "Live-action, cinematic, epic space-opera scale",
      craft: "monumental minimalist brutalist architecture, vast negative space, solemn natural light, weathered stone, heavy matte metal, protective fabrics, dry drifting dust",
      avoid: "cheap neon cyberpunk shorthand, cluttered holograms, cartoon proportions",
      camera_bias: "Wide only when monumental architecture or fleet scale is the story; otherwise medium and close for faces.",
      soundscape: "vast hall reverb, distant boots on stone, low wind across plaza, solemn quiet between lines",
      music: "N/A",
    },
    sci_fi_wasteland: {
      visual_style: "Live-action, cinematic, wasteland relic science fiction",
      craft: "eroded technological ruins, harsh daylight, sand-scattered particles, rusted steel, weathered armor, worn leather, cracked surfaces, restrained dusty earth tones",
      avoid: "clean chrome utopia, neon cyberpunk nights, glossy VFX-first look",
      camera_bias: "Eye-level and low angles emphasizing isolation; wide for ruin scale when needed.",
      soundscape: "wind over sand, metal creak, distant debris, dry fabric and boot grit",
      music: "N/A",
    },
    sci_fi_alien: {
      visual_style: "Live-action, cinematic, alien organic ecology",
      craft: "internally consistent organic architecture, plants and fungi, wet surfaces, translucent veins, water droplets, keratin scales, refraction, localized soft biological light only on living organisms",
      avoid: "city neon cyberpunk, generic green goo tropes, overlit bioluminescence flooding the frame",
      camera_bias: "Push-ins and tracking through wet organic corridors; macro for texture, medium for characters.",
      soundscape: "wet drip, soft organic membrane stretch, distant creature breath, humid air",
      music: "N/A",
    },
    micro_expression: {
      visual_style: "Live-action, cinematic, intimate micro-expression study",
      craft: "tight facial close-up, readable eye/brow/mouth micro-changes, shallow depth of field, skin texture retained, performance-first framing",
      avoid: "wide establishing unless briefly motivated, busy background action stealing focus, over-smoothed plastic skin",
      camera_bias: "Close-up and extreme close-up; subtle push-in on emotional beats.",
      soundscape: "quiet room tone, breath, subtle fabric, clear dialogue when present",
      music: "N/A",
    },
    product_minimal: {
      visual_style: "Live-action, cinematic, minimalist product hero",
      craft: "clean negative space, precise product silhouette, controlled studio key and soft rim, material truth (metal, glass, fabric), slow confident camera",
      avoid: "busy lifestyle clutter, neon cyberpunk, cartoon CGI look, unreadable logo distortion",
      camera_bias: "Macro and medium hero angles; slow orbit or push-in.",
      soundscape: "soft studio hush, tactile material SFX on contact, no busy street bed",
      music: "N/A",
    },
    title_sequence: {
      visual_style: "Live-action, cinematic title-sequence energy",
      craft: "graphic composition, timed title reveals, strong silhouettes, editorial pacing",
      avoid: "random watermark text, unreadable typography, slideshow of unrelated shots",
      camera_bias: "Motivated moves that land on title cards or iconic objects.",
      soundscape: "stylized impacts synced to cuts, sparse atmosphere",
      music: "N/A",
    },
    handdrawn_live: {
      visual_style: "Hand-drawn live hybrid, ink and paper texture over photographic staging",
      craft: "visible line work, paper grain, controlled color fill, live-action blocking translated into drawn performance",
      avoid: "pure photoreal skin lock, generic anime sakuga unless requested, plastic 3D CGI",
      camera_bias: "Medium and close with drawn parallax; keep motion readable.",
      soundscape: "paper rustle accents optional, clear dialogue, light ambient",
      music: "N/A",
    },
    cgi_short: {
      visual_style: "Premium 3D CGI cinematic short",
      craft: "PBR materials, coherent lighting, appealing proportions, clear silhouette animation",
      avoid: "live-action skin claims, low-poly game leftovers, noisy cyberpunk neon default",
      camera_bias: "Cinematic lenses with motivated moves; hold hero poses.",
      soundscape: "designed Foley matching CGI materials, clear dialogue if any",
      music: "N/A",
    },
    music_video_cool: {
      visual_style: "Live-action music-video cool, rhythmic graphic frames",
      craft: "bold lighting accents, rhythmic camera energy, stylized wardrobe, graphic negative space",
      avoid: "forced dialogue lip-sync unless requested, random cyberpunk clutter without beat motivation",
      camera_bias: "Tracking and handheld pulses timed to imagined beat; punch-ins on peaks.",
      soundscape: "diegetic room / crowd only if needed; primary song muxed later",
      music: "N/A",
    },
    technical_cutaway: {
      visual_style: "Premium 3D technical cutaway visualization",
      craft: "precise sectioned mechanism with internal parts exposed along a clean cut plane, distinct materials per part (machined steel, brass, rubber, glass), one mechanism moving at a slow readable pace, clean neutral studio backdrop, short on-screen labels spelled exactly as quoted in a bold clean sans-serif, held steady on clean space",
      avoid: "misspelled, flickering or morphing label text, long sentences on screen, cluttered background, fast chaotic motion, parts merging into each other",
      camera_bias: "Slow orbit or push-in toward the active part; keep the whole mechanism readable before going close.",
      soundscape: "mechanical clicks, gears and airflow matching the visible motion, quiet studio room tone",
      music: "N/A",
    },
    xray: {
      visual_style: "3D x-ray see-through visualization",
      craft: "translucent outer shell revealing the glowing internal structure, internal parts clearly separated by brightness, dark backdrop, clinical clarity, steady slow motion of the inner mechanism, short on-screen labels spelled exactly as quoted in a bold clean sans-serif, held steady on clean space",
      avoid: "misspelled or flickering label text, noisy glow flooding the frame, horror tone, fast camera moves",
      camera_bias: "Steady medium framing with a gentle orbit; slow push-in on the active inner part.",
      soundscape: "soft low hum, subtle internal mechanical or fluid sounds matching the motion",
      music: "N/A",
    },
    blueprint: {
      visual_style: "Animated engineering blueprint look",
      craft: "crisp white line work on deep blue, isometric technical space, parts sliding into place and assembling step by step, clean geometric motion, short on-screen labels spelled exactly as quoted in a bold clean sans-serif, held steady on clean space",
      avoid: "photoreal clutter, misspelled labels or random dimension numbers, messy hand-sketched lines",
      camera_bias: "Locked isometric or slow drift; parts move, camera stays calm.",
      soundscape: "soft drafting and click sounds as parts lock together",
      music: "N/A",
    },
  };

  function enrichStructuredFromLook(structured, lookId) {
    const s = cleanCinemaStructured(structured);
    const look = String(lookId || "").trim();
    const pack = GENRE_CRAFT[look];
    if (!pack) return s;
    if (!s.visual_style && pack.visual_style) s.visual_style = pack.visual_style;
    if (!s.important) {
      const bits = [pack.camera_bias, pack.avoid ? "Avoid: " + pack.avoid : ""].filter(Boolean);
      if (bits.length) s.important = bits.join(" ");
    }
    if (!s.audio && pack.soundscape) s.audio = pack.soundscape;
    if (!s.music && pack.music) s.music = pack.music;
    if (!s.camera && pack.camera_bias) s.camera = pack.camera_bias;
    return s;
  }

  function cleanCinemaStructured(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const out = emptyCinemaStructured();
    Object.keys(out).forEach((k) => {
      out[k] = String(src[k] || "").trim();
    });
    if (!out.dialogue_lang) out.dialogue_lang = "auto";
    if (out.backdrop !== "green" && out.backdrop !== "blue") out.backdrop = "";
    return out;
  }

  function cinemaHasAuthorFields(s) {
    return Object.keys(s || {}).some((k) => k !== "dialogue_lang" && String(s[k] || "").trim());
  }

  function parseH3Prompt(text) {
    const raw = String(text || "").trim();
    const out = emptyCinemaStructured();
    if (!raw) return out;
    const packed = raw.replace(/\s+/g, " ").trim();
    const blocks = packed.match(
      /integrated[_\s]+multimodal[_\s]+description\s*[?:]\s*(.*?)(?:\s+overall_soundscape\s*[?:]\s*(.*?))?(?:\s+non_diegetic_music\s*[?:]\s*(.*?))?$/i
    );
    let body = packed;
    if (blocks) {
      body = String(blocks[1] || "").trim();
      out.audio = String(blocks[2] || "").trim();
      out.music = String(blocks[3] || "").trim();
    }
    const markers = [
      ["location", /\bLocation:\s*/i],
      ["character", /\bMain character:\s*/i],
      ["reference_subjects", /\bSubject references:\s*/i],
      ["reference_environment", /\bEnvironment reference:\s*/i],
      ["opening_frame", /\bOpening composition:\s*/i],
      ["transition", /\bTransition from previous clip:\s*/i],
      ["action", /\bAction:\s*/i],
      ["beats", /\bChronological action beats:\s*/i],
      ["camera_framing", /\bFraming:\s*/i],
      ["camera_angle", /\bViewpoint:\s*/i],
      ["camera", /\bCamera:\s*/i],
      ["ending_frame", /\bEnd composition:\s*/i],
      ["important", /\bConstraints:\s*/i],
    ];
    const hits = [];
    markers.forEach(([key, rx]) => {
      const m = rx.exec(body);
      if (m) hits.push({ key, start: m.index, end: m.index + m[0].length });
    });
    if (!hits.length && !blocks) return emptyCinemaStructured();
    hits.sort((a, b) => a.start - b.start);
    const head = (hits.length ? body.slice(0, hits[0].start) : body).trim();
    const hm = head.match(
      /^(?:SCENE\s*[–—-]\s*(.+?)\.\s+)?\[Shot\s*\d+\]\s*(.*?)\s*$/i
    );
    if (hm) {
      out.title = String(hm[1] || "").trim();
      out.visual_style = String(hm[2] || "").trim();
    } else if (/^scene/i.test(head)) {
      out.title = head.replace(/^SCENE\s*[–—-]\s*/i, "").replace(/[. ]+$/, "");
    }
    hits.forEach((hit, i) => {
      const stop = i + 1 < hits.length ? hits[i + 1].start : body.length;
      out[hit.key] = body.slice(hit.end, stop).trim();
    });
    const dialogueField = ["ending_frame", "camera", "action", "important"].find(key => /\(S\d+\)\s+says:.*<\/d>\s*$/i.test(out[key] || "")) || "camera";
    const cam = String(out[dialogueField] || "");
    const dm = cam.match(
      /\s+\(S\d+\)\s+says:\s*(?:<d>\[([^\]]+)\]\s*)?(.*?)<\/d>\s*$/i
    );
    if (dm) {
      const before = cam.slice(0, dm.index).trim();
      const who = String(out.character || "").trim();
      if (who && before.endsWith(who)) {
        out[dialogueField] = before.slice(0, -who.length).trim();
      } else {
        const wm = before.match(/^(.+)\s+([A-Z][^()]+)$/);
        if (wm) {
          out[dialogueField] = String(wm[1] || "").trim();
          if (!who) out.character = String(wm[2] || "").trim();
        } else {
          out[dialogueField] = before;
        }
      }
      const line = String(dm[2] || "").trim();
      if (line) {
        out.dialogue = line;
        if (dm[1]) out.dialogue_lang = String(dm[1]).trim();
      }
    }
    if (out.music && /^(n\/a|na|none|no|yok|off)$/i.test(out.music)) out.music = "N/A";
    return out;
  }

  function cinemaShotStructured(shot) {
    const s = cleanCinemaStructured(shot && shot.structured);
    const blob = String((shot && shot.text) || s.action || "").trim();
    const onlyBlob =
      /integrated[_\s]+multimodal[_\s]+description/i.test(blob) &&
      !Object.keys(s).some((k) => k !== "action" && k !== "dialogue_lang" && s[k]);
    if (cinemaHasAuthorFields(s) && !onlyBlob) return s;
    const parsed = parseH3Prompt(blob);
    return cinemaHasAuthorFields(parsed) ? parsed : s;
  }

  function hydrateCinemaStructuredShots(film) {
    if (!film || typeof film !== "object") return film;
    (film.shots || []).forEach((shot) => {
      const recovered = cinemaShotStructured(shot);
      if (!cinemaHasAuthorFields(recovered)) return;
      const rawS = cleanCinemaStructured(shot.structured);
      const dumped =
        /integrated[_\s]+multimodal[_\s]+description/i.test(rawS.action || shot.text || "") &&
        !Object.keys(rawS).some((k) => k !== "action" && k !== "dialogue_lang" && rawS[k]);
      if (!cinemaHasAuthorFields(rawS) || dumped) shot.structured = recovered;
    });
    return film;
  }

  const CINEMA_DIALOGUE_LANG_CODES = {
    tr: "Turkish", en: "English", ar: "Arabic", ru: "Russian", ja: "Japanese",
    zh: "Chinese", ko: "Korean", de: "German", fr: "French", es: "Spanish",
    it: "Italian", pt: "Portuguese", nl: "Dutch", pl: "Polish", hi: "Hindi",
  };

  function cinemaDialogueLangLabel(structured) {
    const explicit = String(structured.dialogue_lang || "").trim();
    if (explicit && explicit.toLowerCase() !== "auto") {
      return CINEMA_DIALOGUE_LANG_CODES[explicit.toLowerCase()] || explicit;
    }
    const dialogue = structured.dialogue || "";
    if (/[\u0600-\u06FF]/.test(dialogue)) return "Arabic";
    if (/[\u0400-\u04FF]/.test(dialogue)) return "Russian";
    if (/[\u3040-\u30FF\u4E00-\u9FFF]/.test(dialogue)) {
      return /[\u3040-\u30FF]/.test(dialogue) ? "Japanese" : "Chinese";
    }
    if (/[\uAC00-\uD7AF]/.test(dialogue)) return "Korean";
    if (/[ğüşıöçĞÜŞİÖÇ]/.test(dialogue)) return "Turkish";
    return "English";
  }

  function wrapCinemaDialogue(dialogue, lang) {
    const text = String(dialogue || "").trim();
    if (!text) return "";
    if (/<d>/i.test(text)) return text;
    const label = String(lang || "English").trim() || "English";
    return "says: <d>[" + label + "] " + text + "</d>";
  }

  const CINEMATIC_VIEWPOINTS = [
    "three-quarter from the subject's front-left, camera just below the eye line, subject on the left third, a soft foreground edge, never a flat side-on profile",
    "three-quarter from the subject's front-right, camera slightly above the eye line, subject on the right third, a near object framing one edge",
    "over the near shoulder, the far face readable across the frame, shallow depth, camera close but not in a flat profile",
    "low three-quarter at chest height, looking slightly up, space visible behind the subject, never square to a wall",
    "gentle high angle looking along the room, subject off-center, the floor and nearby props giving depth",
    "through a doorway or foreground edge, camera just off the axis, subject in the middle distance",
    "close three-quarter with a longer-lens feel, eyes sharp, background soft, camera a little beside the nose",
    "wide three-quarter from a corner, looking along the depth of the space, subject not centered on a flat wall",
  ];

  function cinematicAngleToken(value) {
    const text = String(value || "").trim().replace(/\.+$/, "").replace(/\s+/g, " ").toLowerCase().replace(/ı/g, "i").replace(/ç/g, "c");
    return /^(?:sinematik|cinematic)(?:\s+(?:aci|angle|viewpoint))?$/.test(text);
  }

  function cinematicFnv(text) {
    let h = 2166136261;
    for (const b of new TextEncoder().encode(String(text || ""))) {
      h ^= b;
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h;
  }

  function cinematicViewpointForShot(s) {
    const seed = ["title", "location", "character", "action"].map((k) => String((s && s[k]) || "").trim()).join("|");
    return CINEMATIC_VIEWPOINTS[cinematicFnv(seed || "cinematic") % CINEMATIC_VIEWPOINTS.length];
  }

  function composeH3Prompt(structuredRaw, lookId) {
    const s = enrichStructuredFromLook(structuredRaw, lookId);
    const hasBody = Object.keys(s).some(
      (k) => k !== "dialogue_lang" && String(s[k] || "").trim()
    );
    if (!hasBody) return "";
    const style = s.visual_style || "Live-action, cinematic";
    const parts = ["[Shot 1] " + style];
    const keyed = !!s.backdrop;
    if (s.location && !keyed) parts.push("Location: " + s.location);
    if (s.character) parts.push("Main character: " + s.character);
    if (s.reference_subjects) parts.push("Subject references: " + s.reference_subjects + ". Keep each subject's identity and costume separate.");
    if (s.reference_environment && !keyed) parts.push("Environment reference: " + s.reference_environment + ". Preserve its layout and lighting.");
    if (s.opening_frame) parts.push("Opening composition: " + s.opening_frame);
    if (s.transition) parts.push("Transition from previous clip: " + s.transition + ".");
    if (s.action) parts.push("Action: " + s.action);
    if (s.beats) parts.push("Chronological action beats: " + s.beats.split(/\r?\n/).map((v) => v.trim()).filter(Boolean).join("; ") + ".");
    if (s.camera_framing) parts.push("Framing: " + s.camera_framing + ".");
    let angle = s.camera_angle;
    let cameraNote = s.camera;
    if (cinematicAngleToken(cameraNote)) {
      cameraNote = "";
      if (!String(angle || "").trim()) angle = "Cinematic";
    }
    if (cinematicAngleToken(angle)) angle = cinematicViewpointForShot(s);
    if (angle) parts.push("Viewpoint: " + angle + ".");
    if (s.camera_movement) {
      const motion = s.camera_movement === "static" ? "The camera holds a static shot" : "The camera " + ({"push in":"pushes in","pull out":"pulls out","zoom in":"zooms in","zoom out":"zooms out","pan left":"pans left","pan right":"pans right","tilt up":"tilts up","tilt down":"tilts down","truck left":"trucks left","truck right":"trucks right","pedestal up":"pedestals up","pedestal down":"pedestals down","arc":"arcs","tracking":"tracks","handheld":"moves with a slight handheld shake"}[s.camera_movement] || s.camera_movement);
      parts.push(motion + (s.camera_amplitude ? " with " + s.camera_amplitude + " amplitude" : "") + (s.camera_speed ? " at " + s.camera_speed + " speed" : "") + (s.camera_target ? " toward " + s.camera_target : "") + ".");
    }
    if (cameraNote) parts.push("Camera: " + cameraNote);
    if (s.ending_frame) parts.push("End composition: " + s.ending_frame);
    if (s.dialogue) {
      const lang = cinemaDialogueLangLabel(s);
      const who = s.character || "The speaker (S1)";
      if (/\(S[12]\)/.test(who)) {
        parts.push(who + " " + wrapCinemaDialogue(s.dialogue, lang));
      } else {
        parts.push(who + " (S1) " + wrapCinemaDialogue(s.dialogue, lang));
      }
    }
    if (s.important) parts.push("Constraints: " + s.important);
    let multimodal = parts.map((p) => p.trim()).filter(Boolean).join(" ");
    if (s.title) multimodal = "SCENE – " + s.title + ". " + multimodal;
    const soundscape =
      s.audio ||
      "Natural ambient sound matching the scene, with clear dialogue when present.";
    const musicRaw = String(s.music || "").trim();
    const music =
      !musicRaw || /^(n\/a|na|none|no|yok|off)$/i.test(musicRaw)
        ? "N/A"
        : musicRaw;
    return (
      "integrated_multimodal_description: " +
      multimodal +
      "\n\noverall_soundscape: " +
      soundscape +
      "\n\nnon_diegetic_music: " +
      music
    );
  }


  window.H3CinemaPrompt = Object.freeze({
    empty: emptyCinemaStructured,
    clean: cleanCinemaStructured,
    hasAuthorFields: cinemaHasAuthorFields,
    parse: parseH3Prompt,
    shot: cinemaShotStructured,
    hydrate: hydrateCinemaStructuredShots,
    compose: composeH3Prompt,
  });
})();
