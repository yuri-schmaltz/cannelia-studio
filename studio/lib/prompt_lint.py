"""Pre-render prompt lint based on MiniMax H3 Studio h3_skill rules.

Validates a shot prompt and its bound references before submitting a render job.
Uses only Python standard library so it can run anywhere offline.
"""
from __future__ import annotations

import re
from typing import Iterable, Sequence

REF_PICTURE_RE = re.compile(r"<Picture\s+(\d+)>", re.I)
REF_VIDEO_RE = re.compile(r"<Video\s+(\d+)>", re.I)
REF_AUDIO_RE = re.compile(r"<Audio\s+(\d+)>", re.I)

REF2VA_SECTIONS = (
    "subject_definitions",
    "summary",
    "retention_analysis",
    "detailed_description",
    "overall_soundscape",
    "non_diegetic_music",
)

BASE_SECTIONS = (
    "integrated_multimodal_description",
    "overall_soundscape",
    "non_diegetic_music",
)

# Phrases that commonly cause reference sheets or unwanted silence/cuts to leak into H3 renders.
SUSPICIOUS_PHRASES = (
    ("reference sheet", "Avoid asking H3 to display a reference sheet; describe the scene directly."),
    ("turnaround", "Avoid 'turnaround' inside a video shot prompt unless intentionally desired."),
    ("collage", "Avoid 'collage' in single-shot prompts; request one continuous cinematic shot."),
    ("split screen", "Avoid 'split screen' unless intentionally composing a multi-panel shot."),
)


def lint_shot_prompt(
    prompt: str,
    *,
    duration_sec: float = 5.0,
    picture_count: int = 0,
    video_count: int = 0,
    audio_count: int = 0,
    has_first_frame: bool = False,
    dialogue: str = "",
    mode: str = "ref2va",
    forbidden_terms: Sequence[str] = (),
) -> dict:
    """Return structured warnings and errors for a shot prompt prior to rendering."""
    text = (prompt or "").strip()
    errors: list[str] = []
    warnings: list[str] = []

    if not text:
        errors.append("Prompt is empty.")
        return {"ok": False, "errors": errors, "warnings": warnings}

    # Check reference label bounds against bound media slots.
    for match in REF_PICTURE_RE.finditer(text):
        idx = int(match.group(1))
        if idx < 1 or (picture_count >= 0 and idx > picture_count):
            errors.append(f"<Picture {idx}> is referenced, but only {picture_count} picture slot(s) are bound.")

    for match in REF_VIDEO_RE.finditer(text):
        idx = int(match.group(1))
        if idx < 1 or (video_count >= 0 and idx > video_count):
            errors.append(f"<Video {idx}> is referenced, but only {video_count} video slot(s) are bound.")

    for match in REF_AUDIO_RE.finditer(text):
        idx = int(match.group(1))
        if idx < 1 or (audio_count >= 0 and idx > audio_count):
            errors.append(f"<Audio {idx}> is referenced, but only {audio_count} audio slot(s) are bound.")

    lowered = text.lower()

    # Check for suspicious phrases.
    for phrase, message in SUSPICIOUS_PHRASES:
        if phrase in lowered:
            warnings.append(message)

    # Check custom forbidden terms (e.g., "silence" on dialogue shots).
    for term in forbidden_terms:
        t = (term or "").strip()
        if t and t.lower() in lowered:
            warnings.append(f"Forbidden term '{t}' found in prompt.")

    # Check structured sections order if any section headers are present.
    expected = REF2VA_SECTIONS if mode.lower() == "ref2va" else BASE_SECTIONS
    found_sections = [s for s in expected if re.search(rf"\b{s}\b", text)]
    if found_sections and len(found_sections) < len(expected):
        missing = [s for s in expected if s not in found_sections]
        warnings.append(f"Incomplete {mode.upper()} structure; missing sections: {', '.join(missing)}.")

    # Estimate dialogue pacing (~2.6 words/second maximum comfortable speech).
    spoken = (dialogue or "").strip()
    if spoken and duration_sec > 0:
        words = len(spoken.split())
        wps = words / float(duration_sec)
        if wps > 3.2:
            warnings.append(
                f"Dialogue may be too dense for {duration_sec:g}s ({words} words, {wps:.1f} words/s)."
            )

    # First-frame guidance check.
    if has_first_frame and not any(
        hint in lowered for hint in ("first frame", "supplied frame", "begin on", "start from", "preserve composition")
    ):
        warnings.append(
            "A first_frame is attached, but the prompt does not explicitly instruct H3 to begin on/preserve it."
        )

    return {"ok": len(errors) == 0, "errors": errors, "warnings": warnings}


def summarize_lint_results(results: Iterable[dict]) -> dict:
    """Aggregate multiple lint_shot_prompt outputs."""
    total = ok = err_count = warn_count = 0
    for item in results:
        total += 1
        if item.get("ok"):
            ok += 1
        err_count += len(item.get("errors") or ())
        warn_count += len(item.get("warnings") or ())
    return {
        "total": total,
        "ok": ok,
        "failed": total - ok,
        "errors": err_count,
        "warnings": warn_count,
    }
