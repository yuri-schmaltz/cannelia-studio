"""Filesystem-backed project manager for Cannelia Studio."""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import time
from pathlib import Path
from typing import Any

STUDIO_DIR = Path(__file__).resolve().parent.parent
CONFIG_PATH = STUDIO_DIR / "data" / "projects_config.json"


def default_projects_dir() -> Path:
    """Resolve current user's Videos directory (XDG-aware) + H3StudioProjects."""
    from . import runtime_paths
    if runtime_paths.CONFIG.exists():
        return runtime_paths.paths()["STUDIO_PROJECTS_DIR"]
    base: Path | None = None
    try:
        out = subprocess.check_output(["xdg-user-dir", "VIDEOS"], text=True, stderr=subprocess.DEVNULL).strip()
        if out:
            p = Path(out).expanduser()
            if p != Path.home():
                base = p
    except Exception:
        pass
    if base is None:
        for name in ("Videos", "Vídeos", "Movies"):
            cand = Path.home() / name
            if cand.exists():
                base = cand
                break
    if base is None:
        base = Path.home() / "Videos"
    return base / "H3StudioProjects"


def get_config() -> dict[str, str]:
    default_dir = str(default_projects_dir())
    if CONFIG_PATH.exists():
        try:
            data = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
            custom = str(data.get("projects_dir") or "").strip()
            if custom:
                return {"projects_dir": custom, "default_dir": default_dir}
        except Exception:
            pass
    return {"projects_dir": default_dir, "default_dir": default_dir}


def set_projects_dir(raw_path: str) -> dict[str, str]:
    p = Path(raw_path).expanduser().resolve() if raw_path.strip() else default_projects_dir()
    p.mkdir(parents=True, exist_ok=True)
    CONFIG_PATH.parent.mkdir(parents=True, exist_ok=True)
    CONFIG_PATH.write_text(json.dumps({"projects_dir": str(p)}, indent=2, ensure_ascii=False), encoding="utf-8")
    return {"projects_dir": str(p), "default_dir": str(default_projects_dir())}


def _root() -> Path:
    p = Path(get_config()["projects_dir"]).expanduser()
    p.mkdir(parents=True, exist_ok=True)
    return p


def _slug(name: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9_-]+", "-", name.strip().lower()).strip("-")
    return (s[:40] or "project") + "-" + str(int(time.time()))


def list_projects() -> list[dict[str, Any]]:
    root = _root()
    items: list[dict[str, Any]] = []
    for sub in root.iterdir():
        meta = sub / "project.json"
        if not sub.is_dir() or not meta.is_file():
            continue
        try:
            data = json.loads(meta.read_text(encoding="utf-8"))
            items.append({
                "id": data.get("id", sub.name),
                "name": data.get("name", sub.name),
                "description": data.get("description", ""),
                "type": data.get("type", "director"),
                "preset": data.get("preset", "blank"),
                "settings": data.get("settings", {}),
                "cover": data.get("cover", ""),
                "created_at": data.get("created_at", 0),
                "updated_at": data.get("updated_at", 0),
                "path": str(sub),
            })
        except Exception:
            continue
    items.sort(key=lambda x: x.get("updated_at", 0), reverse=True)
    return items


def _ensure_structure(folder: Path) -> None:
    for sub in ("assets", "imports", "scenes", "exports"):
        (folder / sub).mkdir(parents=True, exist_ok=True)


def create_project(
    name: str,
    description: str = "",
    data: dict[str, Any] | None = None,
    cover: str = "",
    project_type: str = "director",
    preset: str = "blank",
    settings: dict[str, Any] | None = None,
) -> dict[str, Any]:
    root = _root()
    clean_name = name.strip() or "Untitled project"
    clean_type = "music" if str(project_type).strip().lower() == "music" else "director"
    pid = _slug(clean_name)
    folder = root / pid
    folder.mkdir(parents=True, exist_ok=True)
    _ensure_structure(folder)
    now = int(time.time() * 1000)
    payload: dict[str, Any] = {
        "id": pid,
        "name": clean_name,
        "description": description.strip(),
        "type": clean_type,
        "preset": str(preset or "blank").strip(),
        "settings": settings if isinstance(settings, dict) else {},
        "cover": cover.strip() if cover else "",
        "created_at": now,
        "updated_at": now,
        "data": data or {},
    }
    (folder / "project.json").write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    payload["path"] = str(folder)
    return payload


def load_project(pid: str) -> dict[str, Any] | None:
    folder = _root() / pid
    meta = folder / "project.json"
    if not meta.is_file() or folder.parent.resolve() != _root().resolve():
        return None
    _ensure_structure(folder)
    data = json.loads(meta.read_text(encoding="utf-8"))
    data["path"] = str(folder)
    return data


def save_import_file(pid: str, filename: str, raw_bytes: bytes) -> dict[str, Any] | None:
    import zipfile
    folder = _root() / pid
    if not folder.is_dir() or folder.parent.resolve() != _root().resolve():
        return None
    _ensure_structure(folder)
    safe_name = Path(filename).name or "import.bin"
    dest = folder / "imports" / safe_name
    dest.write_bytes(raw_bytes)
    extracted = 0
    if safe_name.lower().endswith(".zip"):
        try:
            with zipfile.ZipFile(dest, "r") as zf:
                target = (folder / "assets").resolve()
                for member in zf.infolist():
                    if member.is_dir():
                        continue
                    out = (target / member.filename).resolve()
                    if str(out).startswith(str(target) + "/"):
                        out.parent.mkdir(parents=True, exist_ok=True)
                        with zf.open(member) as src, open(out, "wb") as dst:
                            shutil.copyfileobj(src, dst)
                        extracted += 1
        except Exception:
            pass
    return {"ok": True, "saved_to": str(dest), "extracted": extracted}


def save_project(pid: str, patch: dict[str, Any]) -> dict[str, Any] | None:
    existing = load_project(pid)
    if existing is None:
        return None
    if "name" in patch and str(patch["name"]).strip():
        existing["name"] = str(patch["name"]).strip()
    if "description" in patch:
        existing["description"] = str(patch["description"]).strip()
    if "preset" in patch:
        existing["preset"] = str(patch["preset"] or "blank").strip()
    if "type" in patch:
        existing["type"] = "music" if str(patch["type"]).strip().lower() == "music" else "director"
    if "settings" in patch and isinstance(patch["settings"], dict):
        existing["settings"] = patch["settings"]
    if "cover" in patch:
        existing["cover"] = str(patch["cover"] or "").strip()
    if "data" in patch and isinstance(patch["data"], dict):
        existing["data"] = patch["data"]
    existing["updated_at"] = int(time.time() * 1000)
    folder = _root() / pid
    out = {k: v for k, v in existing.items() if k != "path"}
    (folder / "project.json").write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")
    existing["path"] = str(folder)
    return existing


def delete_project(pid: str) -> bool:
    root = _root().resolve()
    folder = (root / pid).resolve()
    if not folder.is_dir() or folder.parent != root:
        return False
    shutil.rmtree(folder)
    return True
