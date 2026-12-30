"""FastAPI router for the local ACE-Step music generation module."""
from __future__ import annotations

import asyncio
import json
import logging
import re
import subprocess
import time
from dataclasses import asdict
from pathlib import Path
from typing import Any, Callable

from fastapi import APIRouter, Body, HTTPException
from fastapi.responses import FileResponse

from lib import ace_step

_JSON_BLOCK_RE = re.compile(r"\{.*\}", re.DOTALL)


def _extract_json(text: str) -> dict[str, Any] | None:
    if not text:
        return None
    m = _JSON_BLOCK_RE.search(text)
    if not m:
        return None
    try:
        data = json.loads(m.group(0))
        return data if isinstance(data, dict) else None
    except ValueError:
        return None


def _heuristic_music_suggestion(
    description: str,
    duration_sec: float,
    instrumental: bool,
    mood: str,
) -> dict[str, Any]:
    low = f"{description} {mood}".lower()
    if any(w in low for w in ("ação", "acao", "action", "chase", "battle", "persegui", "batalha", "luta")):
        bpm, key, style = 132, "C minor", "driving orchestral percussion, rapid staccato strings, dynamic brass hits, urgent action adventure"
    elif any(w in low for w in ("triste", "sad", "saudade", "melanc", "perda", "lost", "lonely", "drama")):
        bpm, key, style = 72, "A minor", "intimate solo piano, warm sustained cello, fragile high strings, tender melancholic score"
    elif any(w in low for w in ("suspense", "tenso", "tension", "dark", "sombrio", "terror", "villain", "ameaça")):
        bpm, key, style = 86, "D minor", "tense tremolo strings, sparse low piano, subtle timpani pulse, dark cinematic suspense"
    elif any(w in low for w in ("feliz", "alegre", "happy", "comédia", "comedia", "playful", "aventura")):
        bpm, key, style = 104, "G major", "playful pizzicato strings, warm acoustic guitar, light flute and marimba, upbeat cinematic score"
    else:
        bpm, key, style = 88, "F major", "warm cinematic orchestra, gentle piano, soft woodwinds, expressive strings, emotional film score"

    prompt = f"{style}, {bpm} bpm, {key}" + (", instrumental" if instrumental else "")
    return {
        "prompt": prompt,
        "lyrics": "[instrumental]" if instrumental else "",
        "bpm": bpm,
        "key": key,
        "duration_sec": max(ace_step.MIN_DURATION_SEC, min(ace_step.MAX_DURATION_SEC, float(duration_sec))),
        "source": "heuristic",
    }


def _mix_jobs_into_video(
    base_data: Path,
    video_path: Path,
    job_ids: list[str],
    volume: float = 0.22,
    fade: float = 1.2,
    ducking: bool = True,
) -> dict[str, Any]:
    if not video_path.is_file():
        raise FileNotFoundError(f"Vídeo não encontrado: {video_path}")
    if not job_ids:
        raise ValueError("Informe ao menos um job_id em 'job_ids'.")

    audio_paths: list[Path] = []
    for jid in job_ids:
        rec = ace_step.get_job(base_data, jid)
        if rec is None:
            raise FileNotFoundError(f"Job não encontrado: {jid}")
        out_name = rec.get("output_file")
        if not out_name:
            raise ValueError(f"Job {jid} ainda não possui áudio pronto.")
        ap = base_data / "ace_step" / jid / out_name
        if not ap.is_file():
            raise FileNotFoundError(f"Arquivo de áudio ausente para {jid}: {ap}")
        audio_paths.append(ap)

    mixed_dir = base_data / "ace_step" / "mixed"
    mixed_dir.mkdir(parents=True, exist_ok=True)
    stamp = time.strftime("%Y%m%d_%H%M%S")
    out_name = f"mix_{stamp}_{video_path.stem}.mp4"
    out_path = mixed_dir / out_name

    temp_concat = mixed_dir / f"_concat_{stamp}.txt"
    temp_music = mixed_dir / f"_music_{stamp}.wav"
    temp_segs: list[Path] = []

    try:
        lines: list[str] = []
        for idx, ap in enumerate(audio_paths):
            seg = mixed_dir / f"_seg_{stamp}_{idx}.wav"
            temp_segs.append(seg)
            af = f"afade=t=in:st=0:d={max(0.0, fade):.3f}"
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error",
                    "-i", str(ap),
                    "-ar", "48000", "-ac", "2",
                    "-af", af,
                    "-c:a", "pcm_s16le",
                    str(seg),
                ],
                check=True,
            )
            lines.append(f"file '{seg.name}'\n")
        temp_concat.write_text("".join(lines), encoding="utf-8")

        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-f", "concat", "-safe", "0", "-i", str(temp_concat),
                "-c:a", "pcm_s16le",
                str(temp_music),
            ],
            check=True,
        )

        if ducking:
            fc = (
                f"[0:a]asplit=2[vo_sc][vo_mix];"
                f"[1:a]volume={volume:.3f}[mus_in];"
                f"[mus_in][vo_sc]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=350[mus_duck];"
                f"[vo_mix][mus_duck]amix=inputs=2:duration=first:dropout_transition=0,alimiter=limit=0.95[aout]"
            )
        else:
            fc = (
                f"[1:a]volume={volume:.3f}[mus];"
                f"[0:a][mus]amix=inputs=2:duration=first:dropout_transition=0,alimiter=limit=0.95[aout]"
            )

        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(video_path),
                "-i", str(temp_music),
                "-filter_complex", fc,
                "-map", "0:v", "-map", "[aout]",
                "-c:v", "copy",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                "-movflags", "+faststart",
                str(out_path),
            ],
            check=True,
        )
    finally:
        for p in [*temp_segs, temp_concat, temp_music]:
            try:
                if p.exists():
                    p.unlink()
            except OSError:
                pass

    return {
        "output_file": out_name,
        "output_path": str(out_path),
        "download_url": f"/api/ace-step/mixed/{out_name}",
        "job_ids": job_ids,
        "ducking": ducking,
        "volume_trilha": volume,
    }


def create_router(data_dir: Path, llm: Any = None, jobs_provider: Callable[[], Any] | None = None) -> APIRouter:
    router = APIRouter(prefix="/api/ace-step", tags=["ace-step"])
    base_data = Path(data_dir)

    @router.get("/status")
    def status() -> dict[str, Any]:
        info = asdict(ace_step.detect_status())
        info["llm_available"] = llm is not None
        return info

    @router.get("/jobs")
    def jobs() -> dict[str, Any]:
        return {"jobs": ace_step.list_jobs(base_data)}

    @router.get("/jobs/{job_id}")
    def job_detail(job_id: str) -> dict[str, Any]:
        try:
            rec = ace_step.get_job(base_data, job_id)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        if rec is None:
            raise HTTPException(status_code=404, detail="Job não encontrado.")
        return rec

    @router.get("/jobs/{job_id}/audio")
    def job_audio(job_id: str) -> FileResponse:
        try:
            rec = ace_step.get_job(base_data, job_id)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        if rec is None:
            raise HTTPException(status_code=404, detail="Job não encontrado.")
        out_name = rec.get("output_file")
        if not out_name:
            raise HTTPException(status_code=409, detail="Áudio ainda não está pronto.")
        out_path = base_data / "ace_step" / job_id / out_name
        if not out_path.is_file():
            raise HTTPException(status_code=404, detail="Arquivo de áudio não encontrado.")
        return FileResponse(out_path, filename=out_name)

    @router.post("/suggest-prompt")
    async def suggest_prompt(payload: dict[str, Any] = Body(...)) -> dict[str, Any]:
        description = str(payload.get("description") or payload.get("scene") or "").strip()
        mood = str(payload.get("mood") or "").strip()
        instrumental = bool(payload.get("instrumental", True))
        duration_sec = float(payload.get("duration_sec") or 60.0)
        if not description and not mood:
            raise HTTPException(status_code=400, detail="Informe 'description' ou 'mood'.")

        if llm is not None and hasattr(llm, "chat"):
            sys_prompt = (
                "You are a film composer assistant for ACE-Step music generation. "
                "Respond ONLY with a valid JSON object containing keys: "
                "prompt (English style/instrumentation tags), lyrics (use '[instrumental]' if instrumental), "
                "bpm (integer 40-200), key (e.g. 'F major' or 'D minor')."
            )
            user_prompt = (
                f"Scene/chapter description: {description}\n"
                f"Mood: {mood}\n"
                f"Duration: {duration_sec:.0f}s\n"
                f"Instrumental only: {instrumental}"
            )
            try:
                raw = await asyncio.wait_for(llm.chat(
                    await llm.resolve_model(None),
                    [{"role": "system", "content": sys_prompt}, {"role": "user", "content": user_prompt}],
                    temperature=0.4, format_json=True, think=False, num_predict=512,
                ), timeout=45)
                text = raw if isinstance(raw, str) else str(raw.get("content") or raw.get("text") or raw)
                parsed = _extract_json(text)
                if parsed and parsed.get("prompt"):
                    return {
                        "prompt": str(parsed["prompt"]).strip(),
                        "lyrics": "[instrumental]" if instrumental else str(parsed.get("lyrics") or ""),
                        "bpm": int(parsed.get("bpm") or 90),
                        "key": str(parsed.get("key") or "F major").strip(),
                        "duration_sec": max(ace_step.MIN_DURATION_SEC, min(ace_step.MAX_DURATION_SEC, duration_sec)),
                        "source": "llm",
                    }
            except Exception:
                logging.getLogger(__name__).warning("Falha na sugestão do LLM", exc_info=True)

        return _heuristic_music_suggestion(description, duration_sec, instrumental, mood)

    @router.post("/generate")
    def generate(payload: dict[str, Any] = Body(...)) -> dict[str, Any]:
        try:
            req = ace_step.AceStepRequest(
                prompt=str(payload.get("prompt") or payload.get("tags") or ""),
                lyrics=str(payload.get("lyrics") or "[instrumental]"),
                duration_sec=float(payload.get("duration_sec") or payload.get("duration") or 60.0),
                bpm=int(payload["bpm"]) if payload.get("bpm") not in (None, "") else None,
                key=str(payload.get("key") or ""),
                seed=int(payload["seed"]) if payload.get("seed") not in (None, "") else None,
                steps=int(payload.get("steps") or 60),
                guidance_scale=float(payload.get("guidance_scale") or 15.0),
                output_format=str(payload.get("output_format") or "wav"),
                title=str(payload.get("title") or ""),
                chapter_id=str(payload.get("chapter_id") or ""),
                backend=str(payload.get("backend") or "auto"),
            )
            rec = ace_step.create_job(base_data, req)
        except (ValueError, TypeError) as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

        st = ace_step.detect_status()
        if payload.get("start", True) and st.available:
            ace_step.launch_worker(base_data, rec["id"])
            rec = ace_step.get_job(base_data, rec["id"]) or rec
        elif not st.available:
            rec["warning"] = st.detail
        return rec

    @router.post("/import-plan")
    def import_plan(payload: dict[str, Any] = Body(...)) -> dict[str, Any]:
        chapters = payload.get("capitulos") or payload.get("chapters") or []
        if not isinstance(chapters, list) or not chapters:
            raise HTTPException(status_code=400, detail="Envie uma lista não vazia em 'capitulos'.")
        created: list[dict[str, Any]] = []
        for cap in chapters:
            if not isinstance(cap, dict):
                continue
            try:
                req = ace_step.AceStepRequest(
                    prompt=str(cap.get("ace_step_tags") or cap.get("prompt") or ""),
                    lyrics=str(cap.get("lyrics") or "[instrumental]"),
                    duration_sec=float(cap.get("recommended_gen_sec") or cap.get("duration_sec") or 60.0),
                    bpm=int(cap["bpm"]) if cap.get("bpm") not in (None, "") else None,
                    key=str(cap.get("tom") or cap.get("key") or ""),
                    title=str(cap.get("titulo") or cap.get("title") or ""),
                    chapter_id=str(cap.get("id") or ""),
                )
                created.append(ace_step.create_job(base_data, req))
            except (ValueError, TypeError) as exc:
                raise HTTPException(status_code=400, detail=f"Capítulo {cap.get('id')}: {exc}") from exc
        return {"count": len(created), "jobs": created}

    @router.post("/mix")
    def mix(payload: dict[str, Any] = Body(...)) -> dict[str, Any]:
        video_path_str = str(payload.get("video_path") or "").strip()
        job_ids = payload.get("job_ids") or []
        if isinstance(job_ids, str):
            job_ids = [j.strip() for j in job_ids.split(",") if j.strip()]
        if not video_path_str:
            raise HTTPException(status_code=400, detail="Informe 'video_path'.")
        volume = float(payload.get("volume_trilha") or 0.22)
        fade = float(payload.get("fade") or 1.2)
        ducking = bool(payload.get("ducking", True))
        try:
            return _mix_jobs_into_video(
                base_data,
                Path(video_path_str),
                list(job_ids),
                volume=volume,
                fade=fade,
                ducking=ducking,
            )
        except FileNotFoundError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc
        except (ValueError, subprocess.CalledProcessError) as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @router.get("/mixed/{filename}")
    def get_mixed(filename: str) -> FileResponse:
        if "/" in filename or "\\" in filename or ".." in filename:
            raise HTTPException(status_code=400, detail="Nome de arquivo inválido.")
        path = base_data / "ace_step" / "mixed" / filename
        if not path.is_file():
            raise HTTPException(status_code=404, detail="Arquivo mixado não encontrado.")
        return FileResponse(path, filename=filename)

    @router.delete("/jobs/{job_id}")
    def remove_job(job_id: str) -> dict[str, Any]:
        try:
            ok = ace_step.delete_job(base_data, job_id)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        if not ok:
            raise HTTPException(status_code=404, detail="Job não encontrado.")
        return {"deleted": True, "id": job_id}

    return router
