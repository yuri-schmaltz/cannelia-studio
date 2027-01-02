"""Song upload, duration probe, and final mux helpers for H3 Studio."""
from __future__ import annotations

import array
import json
import math
import re
import shutil
import subprocess
import sys
import time
import uuid
from pathlib import Path
from typing import Any, Optional


ALLOWED_EXT = {".mp3", ".wav", ".flac", ".m4a", ".aac", ".ogg", ".opus", ".wma"}


def _ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if not exe:
        raise RuntimeError("ffmpeg not found on PATH")
    return exe


def _ffprobe() -> str:
    exe = shutil.which("ffprobe")
    if not exe:
        raise RuntimeError("ffprobe not found on PATH")
    return exe


def probe_duration_sec(path: Path) -> float:
    cmd = [
        _ffprobe(),
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(path),
    ]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"ffprobe error: {(r.stderr or '')[-400:]}")
    try:
        return max(0.1, float((r.stdout or "").strip()))
    except ValueError as e:
        raise RuntimeError(f"could not read duration: {r.stdout!r}") from e


def suggested_sections(duration_sec: float, clip_sec: int = 5) -> list[dict[str, Any]]:
    """Coarse song sections for director timing (not DSP beat-tracking)."""
    d = float(duration_sec)
    if d <= 0:
        return []
    # Typical pop/phonk-ish layout scaled to length
    raw = [
        ("intro", 0.0, min(15.0, d * 0.12)),
        ("verse", min(15.0, d * 0.12), min(d * 0.45, d * 0.12 + 40)),
        ("chorus", min(d * 0.45, d * 0.12 + 40), min(d * 0.70, d * 0.45 + 35)),
        ("bridge", min(d * 0.70, d * 0.45 + 35), min(d * 0.85, d)),
        ("outro", min(d * 0.85, d), d),
    ]
    out: list[dict[str, Any]] = []
    for name, a, b in raw:
        a = max(0.0, min(a, d))
        b = max(a, min(b, d))
        if b - a < 0.5:
            continue
        shots = max(1, math.ceil((b - a) / clip_sec))
        out.append(
            {
                "name": name,
                "startSec": round(a, 2),
                "endSec": round(b, 2),
                "approxShots": shots,
            }
        )
    return out


def _section_at(sections: list[dict[str, Any]], t_mid: float) -> str:
    for s in sections:
        if float(s.get("startSec") or 0) <= t_mid < float(s.get("endSec") or 0) + 0.001:
            return str(s.get("name") or "verse")
    return sections[-1].get("name") if sections else "verse"


def probe_energy_timeline(
    path: Path,
    *,
    duration_sec: float,
    clip_sec: int = 5,
) -> list[dict[str, Any]]:
    """Loudness per clip window (ffmpeg volumedetect). Not beat-tracking."""
    clip = int(clip_sec) if int(clip_sec or 0) in (4, 5, 6, 8, 10, 15) else 5
    dur = max(0.1, float(duration_sec))
    n = max(1, math.ceil(dur / clip))
    # Decode once. Spawning one ffmpeg process per interval made long tracks take
    # several minutes to analyse even though only a loudness estimate is needed.
    sample_rate = 4000
    cmd = [
        _ffmpeg(), "-hide_banner", "-loglevel", "error", "-i", str(path),
        "-f", "s16le", "-ac", "1", "-ar", str(sample_rate), "pipe:1",
    ]
    decoded = subprocess.run(cmd, capture_output=True, check=True).stdout
    samples = array.array("h")
    samples.frombytes(decoded[: len(decoded) - (len(decoded) % samples.itemsize)])
    if sys.byteorder != "little":
        samples.byteswap()
    section_samples = clip * sample_rate
    levels: list[Optional[float]] = []
    for i in range(n):
        chunk = samples[i * section_samples : min(len(samples), (i + 1) * section_samples)]
        if not chunk:
            levels.append(None)
            continue
        rms = math.sqrt(sum(value * value for value in chunk) / len(chunk)) / 32768.0
        levels.append(20.0 * math.log10(rms) if rms > 0 else -90.0)
    valid = [x for x in levels if x is not None]
    if not valid:
        return []
    ranked = sorted(valid)
    lo_cut = ranked[max(0, int(len(ranked) * 0.35))]
    hi_cut = ranked[min(len(ranked) - 1, int(len(ranked) * 0.72))]
    sections = suggested_sections(dur, clip)
    out: list[dict[str, Any]] = []
    for i, db in enumerate(levels):
        a = round(i * clip, 2)
        b = round(min(dur, (i + 1) * clip), 2)
        if db is None:
            energy = "mid"
        elif db <= lo_cut:
            energy = "low"
        elif db >= hi_cut:
            energy = "high"
        else:
            energy = "mid"
        mid = (a + b) / 2.0
        out.append(
            {
                "index": i + 1,
                "startSec": a,
                "endSec": b,
                "meanDb": round(db, 1) if db is not None else None,
                "energy": energy,
                "section": _section_at(sections, mid),
            }
        )
    return out


def expand_energy_timeline(
    timeline: list[dict[str, Any]], *, duration_sec: float, clip_sec: int
) -> list[dict[str, Any]]:
    """Map loudness samples onto every scene; keep a uniform schedule if probing fails."""
    duration = max(0.1, float(duration_sec))
    clip = int(clip_sec) if int(clip_sec or 0) > 0 else 5
    count = max(1, math.ceil(duration / clip))
    sections = suggested_sections(duration, clip)
    out: list[dict[str, Any]] = []
    for index in range(count):
        start = index * clip
        end = min(duration, (index + 1) * clip)
        middle = (start + end) / 2
        sample = min(timeline, key=lambda row: abs(
            middle - (float(row.get("startSec") or 0) + float(row.get("endSec") or 0)) / 2
        )) if timeline else {}
        out.append(
            {
                "index": index + 1,
                "startSec": round(start, 2),
                "endSec": round(end, 2),
                "meanDb": sample.get("meanDb"),
                "energy": sample.get("energy") or "mid",
                "section": sample.get("section") or _section_at(sections, middle),
            }
        )
    return out


def stamp_shots_with_timeline(
    brief: dict[str, Any],
    timeline: list[dict[str, Any]],
    lyric_timeline: Optional[list[dict[str, Any]]] = None,
) -> dict[str, Any]:
    shots = brief.get("shots") if isinstance(brief.get("shots"), list) else []
    for i, shot in enumerate(shots):
        if not isinstance(shot, dict) or i >= len(timeline):
            continue
        t = timeline[i]
        shot["startSec"] = t.get("startSec")
        shot["endSec"] = t.get("endSec")
        shot["energy"] = t.get("energy")
        shot["section"] = t.get("section")
        start = float(t.get("startSec") or 0)
        end = float(t.get("endSec") or start)
        cues = []
        for row in (lyric_timeline or []):
            if not isinstance(row, dict):
                continue
            text = str(row.get("text") or "").strip()
            try:
                cue_start = float(row.get("start") or 0)
                cue_end = float(row.get("end") or cue_start)
            except (TypeError, ValueError):
                continue
            if text and min(end, cue_end) > max(start, cue_start):
                cues.append(text)
        if cues:
            shot["lyricText"] = "\n".join(cues)
        act = (shot.get("action") or "").strip()
        tag = f"{t.get('section')} · {t.get('energy')} energy"
        if tag.lower() not in act.lower():
            shot["action"] = f"{tag}; {act}" if act else tag
    brief["shots"] = shots
    brief["force_continue"] = True
    brief["silentAudio"] = True
    return brief


def save_upload(
    music_dir: Path,
    *,
    filename: str,
    data: bytes,
) -> dict[str, Any]:
    music_dir.mkdir(parents=True, exist_ok=True)
    ext = Path(filename or "track.mp3").suffix.lower() or ".mp3"
    if ext not in ALLOWED_EXT:
        raise ValueError(f"desteklenmeyen format: {ext}")
    mid = str(uuid.uuid4())
    dest = music_dir / f"{mid}{ext}"
    dest.write_bytes(data)
    duration = probe_duration_sec(dest)
    meta = {
        "id": mid,
        "filename": Path(filename).name,
        "path": str(dest),
        "ext": ext,
        "durationSec": round(duration, 3),
        "created_at": time.time(),
        "lyrics": "",
        "concept": "",
    }
    (music_dir / f"{mid}.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return meta


def load_meta(music_dir: Path, music_id: str) -> dict[str, Any]:
    p = music_dir / f"{music_id}.json"
    if not p.exists():
        raise FileNotFoundError("no song record")
    meta = json.loads(p.read_text(encoding="utf-8"))
    path = Path(meta.get("path") or "")
    if not path.exists():
        # recover by glob
        hits = list(music_dir.glob(f"{music_id}.*"))
        hits = [h for h in hits if h.suffix.lower() in ALLOWED_EXT]
        if not hits:
            raise FileNotFoundError("song file is missing")
        meta["path"] = str(hits[0])
    return meta


def update_meta(music_dir: Path, music_id: str, **fields: Any) -> dict[str, Any]:
    meta = load_meta(music_dir, music_id)
    meta.update({k: v for k, v in fields.items() if v is not None})
    (music_dir / f"{music_id}.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return meta


def build_project_music_video_brief(
    *,
    meta: dict[str, Any],
    project: dict[str, Any],
    clip_sec: int,
    timeline: list[dict[str, Any]],
    lyrics: str = "",
    lyric_timeline: Optional[list[dict[str, Any]]] = None,
    concept: str = "",
    visual_style: str = "realistic",
) -> dict[str, Any]:
    """Build song-timed shots directly from evenly sampled project screenplay scenes."""
    duration = max(0.1, float(meta.get("durationSec") or 0))
    source = [row for row in (project.get("shots") or []) if isinstance(row, dict)]
    count = max(1, math.ceil(duration / max(1, int(clip_sec))))
    if not source:
        raise ValueError("This project has no Director screenplay scenes to adapt.")
    if len(timeline) < count:
        timeline = expand_energy_timeline(timeline, duration_sec=duration, clip_sec=clip_sec)

    chapters: list[tuple[str, list[int]]] = []
    chapter_map: dict[str, list[int]] = {}
    for source_index, row in enumerate(source):
        chapter = str(row.get("chapter") or "Unassigned chapter").strip()
        if chapter not in chapter_map:
            chapter_map[chapter] = []
            chapters.append((chapter, chapter_map[chapter]))
        chapter_map[chapter].append(source_index)
    allocation = [1 if rows else 0 for _, rows in chapters]
    remaining = max(0, count - sum(allocation))
    while remaining:
        eligible = [i for i, (_, rows) in enumerate(chapters) if allocation[i] < len(rows)]
        if not eligible:
            break
        chosen = max(eligible, key=lambda i: (len(chapters[i][1]) / (allocation[i] + 1), -i))
        allocation[chosen] += 1
        remaining -= 1
    source_indices: list[int] = []
    for (_, rows), take in zip(chapters, allocation):
        if take == 1:
            source_indices.append(rows[len(rows) // 2])
        elif take > 1:
            source_indices.extend(rows[round(i * (len(rows) - 1) / (take - 1))] for i in range(take))
    while len(source_indices) < count:
        source_indices.append(len(source_indices) % len(source))
    source_indices = source_indices[:count]
    sections = suggested_sections(duration, clip_sec)
    shots: list[dict[str, Any]] = []
    outline: list[dict[str, Any]] = []
    field_end = r"(?=\s+(?:Main character|Subject references|Environment reference|Opening composition|Transition from previous clip|Action|Chronological action beats|Framing|Viewpoint|Camera|End composition|Constraints|overall_soundscape|non_diegetic_music):|[.\n]|$)"
    for index, (source_index, cue) in enumerate(zip(source_indices, timeline[:count])):
        original = source[source_index]
        raw = str(original.get("h3Prompt") or original.get("text") or original.get("prompt") or "").strip()
        raw = re.sub(r"^\s*integrated_multimodal_description:\s*", "", raw, flags=re.I)
        raw = re.sub(r"(?im)^\s*(?:overall_soundscape|non_diegetic_music|soundscape|dialogue_audio):.*(?:\n|$)", "", raw).strip()
        title_match = re.search(r"SCENE\s*[–—-]\s*[^|]+\|\s*([^\.\n]+)", raw, re.I)
        title = (title_match.group(1).strip() if title_match else "")[:80]
        title = title or str(original.get("section_id") or f"Project scene {source_index + 1}")
        action_match = re.search(r"\bAction:\s*(.*?)" + field_end, raw, re.I)
        action = re.sub(r"\s+", " ", action_match.group(1)).strip() if action_match else title
        camera_match = re.search(r"\bCamera:\s*(.*?)" + field_end, raw, re.I)
        camera = re.sub(r"\s+", " ", camera_match.group(1)).strip() if camera_match else ""
        chapter = str(original.get("chapter") or "").strip()
        section = str(cue.get("section") or _section_at(sections, (float(cue.get("startSec") or 0) + float(cue.get("endSec") or 0)) / 2))
        energy = str(cue.get("energy") or "mid")
        start = float(cue.get("startSec") or 0)
        end = float(cue.get("endSec") or min(duration, start + clip_sec))
        sync = (
            f"MUSIC VIDEO SYNC CUE: exact song interval {start:.2f}–{end:.2f}s; "
            f"{section} section, {energy} energy. Preserve this screenplay beat and its visual identity; "
            "shape movement and camera intensity to the music. Picture only: no lyric text, singing or lip-sync."
        )
        if concept.strip():
            sync += f" Director concept: {concept.strip()[:360]}"
        if lyrics.strip():
            sync += " Use the supplied song lyrics as emotional context only; never show or sing the words."
        body = f"{raw}\n\n{sync}".strip()
        shot_id = str(original.get("section_id") or original.get("id") or original.get("index") or f"T{source_index + 1}")
        scene = {
            "durationSec": int(clip_sec),
            "title": title,
            "camera": camera,
            "action": action[:600],
            "dialogue": [],
            "soundscape": "silent visual only; final song is muxed later",
            "music": "none; synchronize picture to the supplied song interval",
            "h3Prompt": body,
            "linkToPrev": "standalone",
            "sectionId": f"music-{index + 1}",
            "startSec": round(start, 2),
            "endSec": round(end, 2),
            "energy": energy,
            "section": section,
            "sourceSceneId": shot_id,
            "sourceChapter": chapter,
            "sourceSceneTitle": title,
        }
        cues = []
        for lyric in lyric_timeline or []:
            if not isinstance(lyric, dict) or not str(lyric.get("text") or "").strip():
                continue
            try:
                lyric_start = float(lyric.get("start") or 0)
                lyric_end = float(lyric.get("end") or lyric_start)
            except (TypeError, ValueError):
                continue
            if min(end, lyric_end) > max(start, lyric_start):
                cues.append(str(lyric["text"]).strip())
        if cues:
            scene["lyricText"] = "\n".join(cues)[:1600]
        shots.append(scene)
        outline.append({
            "index": index + 1,
            "title": title,
            "beat": action[:360],
            "camera": camera,
            "link": "cut",
            "sectionId": scene["sectionId"],
            "sourceSceneId": shot_id,
        })

    return {
        "title": str(project.get("title") or meta.get("filename") or "Music video"),
        "logline": str(project.get("role_script") or concept or project.get("title") or "Project screenplay music video")[:1200],
        "purpose": "music_video",
        "visualStyle": visual_style or "realistic",
        "clipDurationSec": int(clip_sec),
        "totalDurationSec": int(math.ceil(duration)),
        "expectedShotCount": count,
        "aspect": "16:9",
        "silentAudio": True,
        "force_continue": False,
        "shotOutline": outline,
        "shots": shots,
        "shotsIncomplete": False,
        "thinShotCount": 0,
    }


def ensure_project_reference_coverage(
    brief: dict[str, Any], assets: list[dict[str, Any]], *, max_refs_per_shot: int = 3
) -> dict[str, Any]:
    """Bind relevant project cards to every matching shot and cover the full library."""
    shots = brief.get("shots") if isinstance(brief.get("shots"), list) else []
    if not shots or not assets:
        return brief

    normalized: list[dict[str, str]] = []
    seen_ids: set[str] = set()
    for raw in assets:
        if not isinstance(raw, dict):
            continue
        name = str(raw.get("name") or "").strip()
        stored_id = str(raw.get("id") or "").strip()
        asset_id = stored_id or f"local:{str(raw.get('kind') or 'reference')}:{name.casefold()}"
        if not name or asset_id in seen_ids:
            continue
        seen_ids.add(asset_id)
        normalized.append({
            "id": asset_id,
            "bindable": "true" if stored_id else "false",
            "kind": str(raw.get("kind") or "reference").strip(),
            "name": name,
            "notes": str(raw.get("notes") or raw.get("description") or "").strip()[:900],
            "voice": str(raw.get("voice") or "").strip()[:240],
        })
    if len(normalized) > len(shots) * max_refs_per_shot:
        raise ValueError(
            f"{len(normalized)} project reference cards exceed the {len(shots) * max_refs_per_shot} available scene slots. "
            "Use shorter clips to create more scenes or reduce the project's reference cards."
        )

    assigned: list[list[dict[str, str]]] = [[] for _ in shots]
    covered: set[str] = set()
    by_id = {asset["id"]: asset for asset in normalized}
    mentions: list[list[dict[str, str]]] = []

    def source_text(shot: dict[str, Any]) -> str:
        prompt = str(shot.get("h3Prompt") or "")
        # Commit can run this function again. Ignore the lock suffix added on
        # the first pass so those labels do not make every card look relevant.
        prompt = re.split(r"PROJECT REFERENCE LOCKS FOR THIS SCENE:", prompt, maxsplit=1, flags=re.I)[0]
        return " ".join([prompt, *(str(shot.get(key) or "") for key in ("action", "camera", "title", "sourceSceneTitle"))])

    scene_texts = [source_text(shot) for shot in shots]
    for shot, blob in zip(shots, scene_texts):
        raw = shot.get("bindings") if isinstance(shot.get("bindings"), list) else []
        existing = []
        for row in raw:
            asset = by_id.get(str(row.get("asset_id") or "")) if isinstance(row, dict) else None
            if asset and asset not in existing:
                existing.append(asset)
        exact = [asset for asset in normalized if re.search(rf"(?<!\w){re.escape(asset['name'])}(?!\w)", blob, re.I)]
        # Keep an environment reference in crowded scenes; the set layout is
        # part of continuity, while any additional cast images can be supplied
        # by their project descriptions in the scene prompt.
        exact.sort(key=lambda asset: (0 if asset["kind"] == "location" else 1, normalized.index(asset)))
        mentions.append(exact)
        # Keep explicit bindings first, then attach every named character,
        # environment, entity, or vehicle that fits the renderer's per-shot cap.
        assigned[len(mentions) - 1] = (existing + [asset for asset in exact if asset not in existing])[:max_refs_per_shot]

    def relevance(asset: dict[str, str], index: int) -> int:
        source = " ".join((asset["name"], asset["notes"])).casefold()
        target = scene_texts[index].casefold()
        words = {word for word in re.findall(r"[\w'-]{3,}", source) if word not in {"the", "and", "with", "from", "that", "this"}}
        return sum(1 for word in words if word in target)

    for rows in assigned:
        covered.update(asset["id"] for asset in rows)

    # Every project card must be used at least once, even when it is not named
    # verbatim in the screenplay. Prefer a scene that describes the card and
    # still has a free image-reference slot.
    for asset in normalized:
        if asset["id"] in covered:
            continue
        candidates = [i for i, rows in enumerate(assigned) if len(rows) < max_refs_per_shot]
        if not candidates:
            raise ValueError("Could not fit every project reference into the music video scene plan.")
        index = min(candidates, key=lambda i: (-relevance(asset, i), len(assigned[i]), i))
        assigned[index].append(asset)
        covered.add(asset["id"])

    for shot, rows in zip(shots, assigned):
        if not rows:
            continue
        current = str(shot.get("h3Prompt") or shot.get("action") or "").strip()
        locks = []
        for asset in rows:
            detail = f" — {asset['notes']}" if asset["notes"] else ""
            voice = f" Voice lock: {asset['voice']}." if asset["voice"] and asset["kind"] == "character" else ""
            kind = asset["kind"]
            role = {
                "character": "character identity and wardrobe",
                "creature": "entity appearance",
                "vehicle": "vehicle appearance",
                "location": "location and set layout",
            }.get(kind, "project reference")
            locks.append(f"{asset['name']} ({role}){detail}.{voice}")
        suffix = "PROJECT REFERENCE LOCKS FOR THIS SCENE: " + "; ".join(locks)
        if suffix.casefold() not in current.casefold():
            shot["h3Prompt"] = (current + "\n\n" + suffix).strip()
        else:
            shot["h3Prompt"] = current
        shot["bindings"] = [
            {"asset_id": asset["id"], "view_pref": "auto"}
            for asset in rows if asset.get("bindable") == "true"
        ]
    brief["shots"] = shots
    for kind, key in (("character", "characters"), ("location", "locations"), ("creature", "creatures"), ("vehicle", "vehicles")):
        brief[key] = _merge_brief_assets(brief.get(key), normalized, kind)
    brief["projectReferenceCoverage"] = {
        "total": len(normalized),
        "assigned": len(covered),
        "assetIds": sorted(covered),
    }
    return brief


def _merge_brief_assets(existing: Any, assets: list[dict[str, str]], kind: str) -> list[dict[str, str]]:
    rows = list(existing) if isinstance(existing, list) else []
    known = {str(row.get("name") or "").casefold() for row in rows if isinstance(row, dict)}
    for asset in assets:
        if asset["kind"] != kind or asset["name"].casefold() in known:
            continue
        rows.append({"name": asset["name"], "description": asset["notes"] or "Use the project reference card exactly."})
        known.add(asset["name"].casefold())
    return rows


def concat_and_mux(
    *,
    video_paths: list[Path],
    audio_path: Path,
    out_path: Path,
) -> Path:
    """Concat clips (video only), then replace audio with the user song."""
    if not video_paths:
        raise ValueError("no videos to join")
    for p in video_paths:
        if not p.exists():
            raise FileNotFoundError(f"no video: {p}")
    if not audio_path.exists():
        raise FileNotFoundError(f"song missing: {audio_path}")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    work = out_path.parent / f"_mux_{out_path.stem}"
    work.mkdir(parents=True, exist_ok=True)
    try:
        list_file = work / "concat.txt"
        lines = []
        for p in video_paths:
            # ffmpeg concat demuxer needs escaped single quotes
            esc = str(p.resolve()).replace("'", r"'\''")
            lines.append(f"file '{esc}'")
        list_file.write_text("\n".join(lines) + "\n", encoding="utf-8")

        silent = work / "concat_silent.mp4"
        cmd1 = [
            _ffmpeg(),
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_file),
            "-c",
            "copy",
            str(silent),
        ]
        r1 = subprocess.run(cmd1, capture_output=True, text=True)
        if r1.returncode != 0 or not silent.exists():
            # re-encode fallback (codec mismatch across clips)
            cmd1b = [
                _ffmpeg(),
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(list_file),
                "-an",
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                "-r",
                "24",
                str(silent),
            ]
            r1b = subprocess.run(cmd1b, capture_output=True, text=True)
            if r1b.returncode != 0 or not silent.exists():
                raise RuntimeError(
                    f"video join failed: {(r1b.stderr or r1.stderr or '')[-600:]}"
                )

        cmd2 = [
            _ffmpeg(),
            "-y",
            "-i",
            str(silent),
            "-i",
            str(audio_path),
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            str(out_path),
        ]
        r2 = subprocess.run(cmd2, capture_output=True, text=True)
        if r2.returncode != 0 or not out_path.exists():
            raise RuntimeError(f"song mux failed: {(r2.stderr or '')[-600:]}")
        return out_path
    finally:
        shutil.rmtree(work, ignore_errors=True)


def _has_audio_stream(path: Path) -> bool:
    cmd = [
        _ffprobe(),
        "-v",
        "error",
        "-select_streams",
        "a:0",
        "-show_entries",
        "stream=codec_type",
        "-of",
        "csv=p=0",
        str(path),
    ]
    r = subprocess.run(cmd, capture_output=True, text=True)
    return bool((r.stdout or "").strip())


SEAM_DECLICK_SEC = 0.015

# Per-clip dialogue level: every clip lands on the same integrated loudness.
TARGET_LUFS = -16.0
MAX_GAIN_DB = 12.0
# Room tone / silent picture: boosting it only raises hiss.
SILENT_LUFS = -50.0
PEAK_CEIL_DBTP = -1.0

# Grade drift between clips of one scene (8-bit YUV levels).
COLOR_STRENGTH = 0.7
COLOR_DEADZONE = 1.5
COLOR_MAX_Y = 14.0
COLOR_MAX_C = 8.0
# Larger jumps are treated as an intentional cut to a new scene.
COLOR_CUT_Y = 30.0
COLOR_CUT_C = 12.0


def _seam_declick_filter(src: Path) -> str:
    """Hard cuts between generated clips click when the waveform jumps; 15 ms fades
    at both ends remove it without audibly touching speech."""
    try:
        dur = probe_duration_sec(src)
    except Exception:
        return ""
    if dur <= SEAM_DECLICK_SEC * 4:
        return ""
    d = SEAM_DECLICK_SEC
    return f"afade=t=in:st=0:d={d},afade=t=out:st={dur - d:.3f}:d={d}"


def _measure_loudness(path: Path) -> tuple[Optional[float], Optional[float]]:
    """Integrated loudness (LUFS) and true peak (dBTP); None when silent/unreadable."""
    cmd = [
        _ffmpeg(),
        "-hide_banner",
        "-nostats",
        "-i",
        str(path),
        "-vn",
        "-af",
        f"loudnorm=I={TARGET_LUFS}:TP={PEAK_CEIL_DBTP}:LRA=11:print_format=json",
        "-f",
        "null",
        "-",
    ]
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    blob = r.stderr or ""

    def _num(key: str) -> Optional[float]:
        m = re.search(rf'"{key}"\s*:\s*"(-?[\d.]+|-?inf)"', blob)
        if not m or "inf" in m.group(1):
            return None
        try:
            return float(m.group(1))
        except ValueError:
            return None

    return _num("input_i"), _num("input_tp")


def clip_gain_db(lufs: Optional[float], peak: Optional[float]) -> float:
    if lufs is None or lufs < SILENT_LUFS:
        return 0.0
    gain = max(-MAX_GAIN_DB, min(MAX_GAIN_DB, TARGET_LUFS - lufs))
    if peak is not None and gain > 0:
        gain = min(gain, max(0.0, PEAK_CEIL_DBTP - peak))
    return round(gain, 2) if abs(gain) >= 0.5 else 0.0


def _measure_yuv_mean(path: Path) -> Optional[tuple[float, float, float]]:
    """Average Y/U/V over ~2 fps of the clip, in 8-bit levels."""
    cmd = [
        _ffmpeg(),
        "-hide_banner",
        "-nostats",
        "-i",
        str(path),
        "-an",
        "-vf",
        "fps=2,format=yuv420p,signalstats,metadata=mode=print",
        "-f",
        "null",
        "-",
    ]
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    blob = r.stderr or ""
    vals: dict[str, list[float]] = {"YAVG": [], "UAVG": [], "VAVG": []}
    for key, num in re.findall(r"lavfi\.signalstats\.(YAVG|UAVG|VAVG)=(-?[\d.]+)", blob):
        try:
            vals[key].append(float(num))
        except ValueError:
            pass
    if not all(vals.values()):
        return None
    return tuple(sum(v) / len(v) for v in (vals["YAVG"], vals["UAVG"], vals["VAVG"]))  # type: ignore[return-value]


def plan_color_offsets(
    means: list[Optional[tuple[float, float, float]]],
) -> list[tuple[float, float, float]]:
    """Pull each clip toward the first clip of its scene; reset on big jumps."""
    out: list[tuple[float, float, float]] = []
    anchor: Optional[tuple[float, float, float]] = None
    prev: Optional[tuple[float, float, float]] = None
    for m in means:
        if m is None:
            out.append((0.0, 0.0, 0.0))
            anchor = None
            prev = None
            continue
        cut = prev is None or (
            abs(m[0] - prev[0]) > COLOR_CUT_Y
            or abs(m[1] - prev[1]) > COLOR_CUT_C
            or abs(m[2] - prev[2]) > COLOR_CUT_C
        )
        if cut or anchor is None:
            anchor = m
            out.append((0.0, 0.0, 0.0))
            prev = m
            continue
        offs = []
        for k, cap in ((0, COLOR_MAX_Y), (1, COLOR_MAX_C), (2, COLOR_MAX_C)):
            d = (anchor[k] - m[k]) * COLOR_STRENGTH
            if abs(d) < COLOR_DEADZONE:
                d = 0.0
            offs.append(round(max(-cap, min(cap, d)), 2))
        out.append((offs[0], offs[1], offs[2]))
        prev = m
    return out


def _color_offset_filter(off: Optional[tuple[float, float, float]]) -> str:
    if not off or not any(off):
        return ""
    dy, du, dv = off
    return (
        "format=yuv420p,"
        f"lutyuv=y='clip(val+{dy},0,255)':u='clip(val+{du},0,255)':v='clip(val+{dv},0,255)'"
    )


def _prepare_concat_clips(
    video_paths: list[Path],
    work: Path,
    *,
    level_audio: bool = True,
    color_match: bool = True,
    report: Optional[dict[str, Any]] = None,
) -> list[Path]:
    gains = [0.0] * len(video_paths)
    if level_audio:
        for i, p in enumerate(video_paths):
            if _has_audio_stream(p):
                gains[i] = clip_gain_db(*_measure_loudness(p))
    offsets: list[tuple[float, float, float]] = [(0.0, 0.0, 0.0)] * len(video_paths)
    if color_match and len(video_paths) > 1:
        offsets = plan_color_offsets([_measure_yuv_mean(p) for p in video_paths])
    normalized: list[Path] = []
    for i, p in enumerate(video_paths):
        dest = work / f"clip_{i:03d}.mp4"
        _normalize_clip_keep_audio(p, dest, gain_db=gains[i], yuv_offset=offsets[i])
        normalized.append(dest)
    if report is not None:
        report["audio_gain_db"] = gains
        report["color_offsets"] = [list(o) for o in offsets]
        report["audio_leveled"] = sum(1 for g in gains if g)
        report["color_matched"] = sum(1 for o in offsets if any(o))
    return normalized


def _normalize_clip_keep_audio(
    src: Path,
    dest: Path,
    *,
    gain_db: float = 0.0,
    yuv_offset: Optional[tuple[float, float, float]] = None,
) -> None:
    """H264 + stereo AAC so concat/amix stay compatible. Silent clips get room tone."""
    dest.parent.mkdir(parents=True, exist_ok=True)
    vf = _color_offset_filter(yuv_offset)
    vf_args = ["-vf", vf] if vf else []
    if _has_audio_stream(src):
        af = [x for x in (_seam_declick_filter(src), f"volume={gain_db}dB" if gain_db else "") if x]
        cmd = [
            _ffmpeg(),
            "-y",
            "-i",
            str(src),
            *vf_args,
            *(["-af", ",".join(af)] if af else []),
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-r",
            "24",
            "-c:a",
            "aac",
            "-ar",
            "32000",
            "-ac",
            "2",
            "-b:a",
            "160k",
            str(dest),
        ]
    else:
        cmd = [
            _ffmpeg(),
            "-y",
            "-i",
            str(src),
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=32000:cl=stereo",
            *vf_args,
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-r",
            "24",
            "-c:a",
            "aac",
            "-shortest",
            str(dest),
        ]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not dest.exists():
        raise RuntimeError(f"clip normalize failed: {(r.stderr or '')[-600:]}")


def concat_keep_audio(
    *,
    video_paths: list[Path],
    out_path: Path,
    level_audio: bool = True,
    color_match: bool = True,
    report: Optional[dict[str, Any]] = None,
) -> Path:
    """Join clips in order, keep each clip's dialogue/SFX."""
    if not video_paths:
        raise ValueError("no videos to join")
    for p in video_paths:
        if not p.exists():
            raise FileNotFoundError(f"no video: {p}")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    work = out_path.parent / f"_cinema_cat_{out_path.stem}"
    work.mkdir(parents=True, exist_ok=True)
    try:
        normalized = _prepare_concat_clips(
            video_paths, work, level_audio=level_audio, color_match=color_match, report=report
        )
        list_file = work / "concat.txt"
        lines = []
        for p in normalized:
            esc = str(p.resolve()).replace("'", r"'\''")
            lines.append(f"file '{esc}'")
        list_file.write_text("\n".join(lines) + "\n", encoding="utf-8")
        cmd = [
            _ffmpeg(),
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_file),
            "-c",
            "copy",
            str(out_path),
        ]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode != 0 or not out_path.exists():
            raise RuntimeError(f"video join failed: {(r.stderr or '')[-600:]}")
        return out_path
    finally:
        shutil.rmtree(work, ignore_errors=True)


def concat_keep_audio_mix_score(
    *,
    video_paths: list[Path],
    audio_path: Path,
    out_path: Path,
    score_volume: float = 0.16,
    level_audio: bool = True,
    color_match: bool = True,
    report: Optional[dict[str, Any]] = None,
) -> Path:
    """Concat clips keeping dialogue/SFX, then mix one film score underneath."""
    if not video_paths:
        raise ValueError("no videos to join")
    for p in video_paths:
        if not p.exists():
            raise FileNotFoundError(f"no video: {p}")
    if not audio_path.exists():
        raise FileNotFoundError(f"film music missing: {audio_path}")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    work = out_path.parent / f"_cinema_mux_{out_path.stem}"
    work.mkdir(parents=True, exist_ok=True)
    try:
        normalized = _prepare_concat_clips(
            video_paths, work, level_audio=level_audio, color_match=color_match, report=report
        )

        list_file = work / "concat.txt"
        lines = []
        for p in normalized:
            esc = str(p.resolve()).replace("'", r"'\''")
            lines.append(f"file '{esc}'")
        list_file.write_text("\n".join(lines) + "\n", encoding="utf-8")

        concat = work / "concat.mp4"
        cmd1 = [
            _ffmpeg(),
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_file),
            "-c",
            "copy",
            str(concat),
        ]
        r1 = subprocess.run(cmd1, capture_output=True, text=True)
        if r1.returncode != 0 or not concat.exists():
            raise RuntimeError(f"video join failed: {(r1.stderr or '')[-600:]}")

        vol = max(0.02, min(0.6, float(score_volume)))
        cmd2 = [
            _ffmpeg(),
            "-y",
            "-i",
            str(concat),
            "-stream_loop",
            "-1",
            "-i",
            str(audio_path),
            "-filter_complex",
            (
                f"[1:a]volume={vol},aformat=sample_fmts=fltp:sample_rates=32000:channel_layouts=stereo[sc];"
                "[0:a]aformat=sample_fmts=fltp:sample_rates=32000:channel_layouts=stereo[dx];"
                "[dx][sc]amix=inputs=2:duration=first:dropout_transition=2:normalize=0[a]"
            ),
            "-map",
            "0:v:0",
            "-map",
            "[a]",
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            str(out_path),
        ]
        r2 = subprocess.run(cmd2, capture_output=True, text=True)
        if r2.returncode != 0 or not out_path.exists():
            raise RuntimeError(f"film music mix failed: {(r2.stderr or '')[-600:]}")
        return out_path
    finally:
        shutil.rmtree(work, ignore_errors=True)
