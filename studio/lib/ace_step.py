"""Local ACE-Step music generation module for Cannelia Studio.

Designed to stay isolated from the video render process (same pattern as
``lib.music_workspace``). Supports two local backends without external SaaS:

1. Local ACE-Step Python package / repo (``acestep`` importable or via ``ACE_STEP_ROOT``).
2. Local ACE-Step HTTP server (``ACE_STEP_URL``, e.g. ``http://127.0.0.1:8000``).

All job metadata and generated audio files live under ``<data_dir>/ace_step/``.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
import uuid
from . import runtime_paths
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = ROOT.parent

DEFAULT_SERVER_URL = "http://127.0.0.1:8000"
ALLOWED_FORMATS = ("wav", "mp3", "flac")
MIN_DURATION_SEC = 5.0
MAX_DURATION_SEC = 360.0
SAFE_ID_RE = re.compile(r"^[a-zA-Z0-9_-]{1,64}$")


@dataclass
class AceStepRequest:
    prompt: str
    lyrics: str = "[instrumental]"
    duration_sec: float = 60.0
    bpm: int | None = None
    key: str = ""
    seed: int | None = None
    steps: int = 60
    guidance_scale: float = 15.0
    output_format: str = "wav"
    title: str = ""
    chapter_id: str = ""
    backend: str = "auto"  # "auto" | "python" | "http"

    def normalized(self) -> "AceStepRequest":
        prompt = (self.prompt or "").strip()
        if not prompt:
            raise ValueError("prompt é obrigatório para gerar música com ACE-Step.")
        dur = float(self.duration_sec)
        if dur < MIN_DURATION_SEC or dur > MAX_DURATION_SEC:
            raise ValueError(
                f"duration_sec deve estar entre {MIN_DURATION_SEC:.0f} e {MAX_DURATION_SEC:.0f} segundos."
            )
        fmt = (self.output_format or "wav").strip().lower()
        if fmt not in ALLOWED_FORMATS:
            raise ValueError(f"output_format inválido '{fmt}'. Use: {', '.join(ALLOWED_FORMATS)}.")
        lyrics = (self.lyrics or "").strip() or "[instrumental]"
        backend = (self.backend or "auto").strip().lower()
        if backend not in ("auto", "python", "http"):
            raise ValueError("backend inválido. Use: auto, python ou http.")
        steps = max(1, min(200, int(self.steps)))
        guidance = max(1.0, min(30.0, float(self.guidance_scale)))
        bpm = int(self.bpm) if self.bpm is not None else None
        if bpm is not None and not (30 <= bpm <= 260):
            raise ValueError("bpm deve estar entre 30 e 260.")
        return AceStepRequest(
            prompt=prompt,
            lyrics=lyrics,
            duration_sec=dur,
            bpm=bpm,
            key=(self.key or "").strip(),
            seed=int(self.seed) if self.seed is not None else None,
            steps=steps,
            guidance_scale=guidance,
            output_format=fmt,
            title=(self.title or "").strip(),
            chapter_id=(self.chapter_id or "").strip(),
            backend=backend,
        )

    def full_tags(self) -> str:
        parts = [self.prompt]
        low = self.prompt.lower()
        if self.bpm is not None and "bpm" not in low:
            parts.append(f"{self.bpm} bpm")
        if self.key and self.key.lower() not in low:
            parts.append(self.key)
        return ", ".join(p for p in parts if p)


@dataclass
class AceStepStatus:
    available: bool
    python_package: bool
    repo_root: str | None
    http_url: str
    http_reachable: bool
    active_backend: str | None
    detail: str
    extra: dict[str, Any] = field(default_factory=dict)


def _jobs_root(data_dir: Path) -> Path:
    root = Path(data_dir) / "ace_step"
    root.mkdir(parents=True, exist_ok=True)
    return root


def _job_dir(data_dir: Path, job_id: str) -> Path:
    if not SAFE_ID_RE.match(job_id):
        raise ValueError(f"job_id inválido: {job_id!r}")
    return _jobs_root(data_dir) / job_id


def _write_json_atomic(path: Path, payload: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(f".{os.getpid()}.tmp")
    tmp.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(tmp, path)


def _check_python_acestep() -> bool:
    try:
        import importlib.util

        return importlib.util.find_spec("acestep") is not None
    except Exception:
        return False


def _find_repo_root() -> Path | None:
    candidates = [runtime_paths.paths()["ACE_STEP_ROOT"]]
    candidates.extend([
        REPO_ROOT / "ACE-Step",
        REPO_ROOT / "ace-step",
        Path.home() / "ACE-Step",
        Path.home() / "pinokio" / "api" / "ace-step.git" / "app",
    ])
    for cand in candidates:
        if cand.is_dir() and (
            (cand / "acestep").is_dir() or (cand / "infer.py").is_file() or (cand / "app.py").is_file()
        ):
            return cand
    return None


def _check_http_server(url: str, timeout: float = 0.8) -> bool:
    if not url:
        return False
    probe = url.rstrip("/") + "/health"
    req = urllib.request.Request(probe, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status == 200 and json.load(resp).get("status") in ("healthy", "ok")
    except Exception:
        return False


def detect_status() -> AceStepStatus:
    http_url = os.environ.get("ACE_STEP_URL", DEFAULT_SERVER_URL).strip()
    has_pkg = _check_python_acestep()
    repo = _find_repo_root()
    http_ok = _check_http_server(http_url)

    active: str | None = None
    if has_pkg or (repo and os.access(repo / ".venv/bin/python", os.X_OK)):
        active = "python"
    elif http_ok:
        active = "http"

    available = active is not None
    if active == "python":
        detail = "Backend Python local do ACE-Step detectado."
    elif active == "http":
        detail = f"Servidor HTTP local do ACE-Step acessível em {http_url}."
    else:
        detail = (
            "ACE-Step ainda não está instalado/ativo neste ambiente. "
            "Defina ACE_STEP_ROOT (repositório local), instale o pacote 'acestep' no env "
            "ou inicie um servidor HTTP local em ACE_STEP_URL."
        )
    return AceStepStatus(
        available=available,
        python_package=has_pkg,
        repo_root=str(repo) if repo else None,
        http_url=http_url,
        http_reachable=http_ok,
        active_backend=active,
        detail=detail,
    )


def create_job(data_dir: Path, req: AceStepRequest) -> dict[str, Any]:
    norm = req.normalized()
    job_id = f"ace_{time.strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}"
    folder = _job_dir(data_dir, job_id)
    folder.mkdir(parents=True, exist_ok=True)
    record: dict[str, Any] = {
        "id": job_id,
        "status": "queued",
        "created_at": time.time(),
        "updated_at": time.time(),
        "request": asdict(norm),
        "full_tags": norm.full_tags(),
        "output_file": None,
        "error": None,
        "pid": None,
    }
    _write_json_atomic(folder / "status.json", record)
    return record


def get_job(data_dir: Path, job_id: str) -> dict[str, Any] | None:
    folder = _job_dir(data_dir, job_id)
    status_file = folder / "status.json"
    if not status_file.is_file():
        return None
    try:
        return json.loads(status_file.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def list_jobs(data_dir: Path) -> list[dict[str, Any]]:
    root = _jobs_root(data_dir)
    jobs: list[dict[str, Any]] = []
    for entry in sorted(root.iterdir(), reverse=True):
        if not entry.is_dir():
            continue
        status_file = entry / "status.json"
        if not status_file.is_file():
            continue
        try:
            jobs.append(json.loads(status_file.read_text(encoding="utf-8")))
        except (OSError, ValueError):
            continue
    return jobs


def delete_job(data_dir: Path, job_id: str) -> bool:
    folder = _job_dir(data_dir, job_id)
    if not folder.exists():
        return False
    shutil.rmtree(folder)
    return True


def launch_worker(data_dir: Path, job_id: str) -> None:
    folder = _job_dir(data_dir, job_id)
    repo = _find_repo_root()
    worker = repo / ".venv/bin/python" if repo else None
    python = worker if worker and worker.is_file() else Path(sys.executable)
    log_path = folder / "worker.log"
    with log_path.open("ab") as log:
        subprocess.Popen(
            [str(python), "-m", "lib.ace_step", str(folder)],
            cwd=ROOT,
            stdout=log,
            stderr=log,
            creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
        )


def _run_http_backend(folder: Path, rec: dict[str, Any], url: str) -> Path:
    req_data = rec["request"]
    # infer-api.py writes to a shared filesystem. Never open arbitrary paths
    # supplied by an HTTP response.
    output = (folder / "output.wav").resolve()
    payload = {
        "checkpoint_path": str(runtime_paths.paths()["ACE_STEP_ROOT"] / "checkpoints"),
        "output_path": str(output), "prompt": rec["full_tags"], "lyrics": req_data["lyrics"],
        "audio_duration": req_data["duration_sec"], "infer_step": req_data["steps"],
        "guidance_scale": req_data["guidance_scale"], "scheduler_type": "euler",
        "cfg_type": "apg", "omega_scale": 10,
        "actual_seeds": [] if req_data.get("seed") is None else [req_data["seed"]],
        "guidance_interval": 0.5, "guidance_interval_decay": 0.0,
        "min_guidance_scale": 3, "use_erg_tag": True, "use_erg_lyric": True,
        "use_erg_diffusion": True, "oss_steps": [],
    }
    request = urllib.request.Request(url.rstrip("/") + "/generate",
        data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=600) as resp:
        result = json.load(resp)
    if (result.get("status") != "success" or result.get("output_path") != str(output)
            or not output.is_file() or output.is_symlink() or not output.stat().st_size):
        raise RuntimeError("ACE-Step não produziu o WAV local esperado.")
    out_path = output.with_suffix("." + req_data["output_format"])
    if out_path != output:
        subprocess.run(["ffmpeg", "-nostdin", "-y", "-i", str(output), str(out_path)], check=True)
    return out_path


def _run_python_backend(folder: Path, rec: dict[str, Any], repo_root: Path | None) -> Path:
    if repo_root is not None and str(repo_root) not in sys.path:
        sys.path.insert(0, str(repo_root))
    from acestep.pipeline_ace_step import ACEStepPipeline  # type: ignore

    req_data = rec["request"]
    out_path = folder / f"output.{req_data['output_format']}"
    pipe = ACEStepPipeline(
        checkpoint_dir=str(repo_root / "checkpoints") if repo_root else "",
        dtype="bfloat16",
        torch_compile=False,
    )
    pipe(
        format=req_data["output_format"],
        audio_duration=float(req_data["duration_sec"]),
        prompt=rec["full_tags"],
        lyrics=req_data["lyrics"],
        infer_step=int(req_data["steps"]),
        guidance_scale=float(req_data["guidance_scale"]),
        manual_seeds=[int(req_data["seed"])] if req_data.get("seed") is not None else None,
        save_path=str(out_path),
    )
    return out_path


def _worker_main(folder_str: str) -> int:
    folder = Path(folder_str)
    status_file = folder / "status.json"
    rec = json.loads(status_file.read_text(encoding="utf-8"))
    rec["pid"] = os.getpid()
    rec["status"] = "running"
    rec["updated_at"] = time.time()
    _write_json_atomic(status_file, rec)

    try:
        st = detect_status()
        wanted = rec["request"].get("backend", "auto")
        backend = st.active_backend if wanted == "auto" else wanted
        if backend == "python":
            out = _run_python_backend(folder, rec, Path(st.repo_root) if st.repo_root else None)
        elif backend == "http":
            out = _run_http_backend(folder, rec, st.http_url)
        else:
            raise RuntimeError(st.detail)

        if not out.is_file() or not out.stat().st_size:
            raise RuntimeError("ACE-Step não criou o arquivo de áudio.")
        rec["status"] = "done"
        rec["output_file"] = out.name
        rec["error"] = None
        rec["updated_at"] = time.time()
        _write_json_atomic(status_file, rec)
        return 0
    except Exception as exc:
        rec["status"] = "error"
        rec["error"] = str(exc)
        rec["updated_at"] = time.time()
        _write_json_atomic(status_file, rec)
        return 1


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Uso: python -m lib.ace_step <pasta_do_job>", file=sys.stderr)
        raise SystemExit(2)
    raise SystemExit(_worker_main(sys.argv[1]))
