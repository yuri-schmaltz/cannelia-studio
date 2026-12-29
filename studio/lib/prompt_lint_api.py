"""Reusable handler for pre-render H3 prompt linting.

Follows the project's `*_api.py` module pattern so routes can be mounted
without growing the `studio/server.py` monolith further.
"""
from __future__ import annotations

from typing import Any

from studio.lib.prompt_lint import lint_shot_prompt, summarize_lint_results


def lint_shot_payload(payload: dict[str, Any]) -> dict[str, Any]:
    """Validate a single shot JSON payload."""
    return lint_shot_prompt(
        str(payload.get("prompt") or ""),
        duration_sec=float(payload.get("duration_sec") or payload.get("durationSec") or 5.0),
        picture_count=int(payload.get("picture_count") or 0),
        video_count=int(payload.get("video_count") or 0),
        audio_count=int(payload.get("audio_count") or 0),
        has_first_frame=bool(payload.get("has_first_frame") or payload.get("first_frame")),
        dialogue=str(payload.get("dialogue") or ""),
        mode=str(payload.get("mode") or "ref2va"),
        forbidden_terms=tuple(payload.get("forbidden_terms") or ()),
    )


def lint_batch_payload(payload: dict[str, Any]) -> dict[str, Any]:
    """Validate a list of shots and return per-shot diagnostics plus summary."""
    shots = payload.get("shots") or []
    items: list[dict[str, Any]] = []
    for shot in shots:
        result = lint_shot_payload(shot if isinstance(shot, dict) else {})
        result["shot_id"] = (shot.get("shot_id") or shot.get("section_id") or shot.get("id") or "") if isinstance(shot, dict) else ""
        items.append(result)
    return {
        "summary": summarize_lint_results(items),
        "shots": items,
    }
