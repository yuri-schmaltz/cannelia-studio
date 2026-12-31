"""Filesystem-backed project manager for Cannelia Studio."""
from __future__ import annotations

import json
import hashlib
import re
import shutil
import subprocess
import tempfile
import threading
import time
import uuid
from pathlib import Path
from typing import Any

STUDIO_DIR = Path(__file__).resolve().parent.parent
CONFIG_PATH = STUDIO_DIR / "data" / "projects_config.json"
_PROJECT_WRITE_LOCK = threading.RLock()


def _write_json_atomic(path: Path, data: dict[str, Any]) -> None:
    temp = path.with_name(f".{path.name}.{uuid.uuid4().hex}.tmp")
    try:
        temp.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
        temp.replace(path)
    finally:
        temp.unlink(missing_ok=True)


def _write_bytes_atomic(path: Path, data: bytes) -> None:
    temp = path.with_name(f".{path.name}.{uuid.uuid4().hex}.tmp")
    try:
        temp.write_bytes(data)
        temp.replace(path)
    finally:
        temp.unlink(missing_ok=True)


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
    with _PROJECT_WRITE_LOCK:
        p = Path(raw_path).expanduser().resolve() if raw_path.strip() else default_projects_dir()
        p.mkdir(parents=True, exist_ok=True)
        CONFIG_PATH.parent.mkdir(parents=True, exist_ok=True)
        _write_json_atomic(CONFIG_PATH, {"projects_dir": str(p)})
        return {"projects_dir": str(p), "default_dir": str(default_projects_dir())}


def _root() -> Path:
    p = Path(get_config()["projects_dir"]).expanduser()
    p.mkdir(parents=True, exist_ok=True)
    return p


def _slug(name: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9_-]+", "-", name.strip().lower()).strip("-")
    return (s[:40] or "project") + "-" + str(int(time.time())) + "-" + uuid.uuid4().hex[:8]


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
    request_id: str = "",
) -> dict[str, Any]:
    clean_name = name.strip() or "Untitled project"
    clean_type = "music" if str(project_type).strip().lower() == "music" else "director"
    request_key = str(request_id or "").strip()
    if len(request_key) > 128:
        raise ValueError("Project creation request ID is too long")
    request_digest = hashlib.sha256(request_key.encode("utf-8")).hexdigest() if request_key else ""
    with _PROJECT_WRITE_LOCK:
        root = _root()
        if request_digest:
            for candidate in root.iterdir():
                meta = candidate / "project.json"
                if not candidate.is_dir() or not meta.is_file():
                    continue
                try:
                    existing = json.loads(meta.read_text(encoding="utf-8"))
                except Exception:
                    continue
                if existing.get("create_request_id") == request_digest:
                    existing["path"] = str(candidate)
                    return existing
        pid = _slug(clean_name)
        folder = root / pid
        folder.mkdir(parents=True, exist_ok=False)
        try:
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
            if request_digest:
                payload["create_request_id"] = request_digest
            meta = folder / "project.json"
            _write_json_atomic(meta, payload)
            payload["path"] = str(folder)
            return payload
        except Exception:
            shutil.rmtree(folder, ignore_errors=True)
            raise


def load_project(pid: str) -> dict[str, Any] | None:
    with _PROJECT_WRITE_LOCK:
        root = _root()
        folder = root / pid
        meta = folder / "project.json"
        if not meta.is_file() or folder.parent.resolve() != root.resolve():
            return None
        _ensure_structure(folder)
        data = json.loads(meta.read_text(encoding="utf-8"))
        data["path"] = str(folder)
        return data


def save_import_file(
    pid: str,
    filename: str,
    raw_bytes: bytes,
    *,
    import_content: bool = True,
) -> dict[str, Any] | None:
    with _PROJECT_WRITE_LOCK:
        root = _root()
        folder = root / pid
        if not folder.is_dir() or folder.parent.resolve() != root.resolve():
            return None
        imports = folder / "imports"
        imports.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(prefix=".import-stage-", dir=imports) as stage_dir:
            return _save_import_file_locked(
                pid,
                filename,
                raw_bytes,
                import_content=import_content,
                stage_dir=Path(stage_dir),
            )


def _save_import_file_locked(
    pid: str,
    filename: str,
    raw_bytes: bytes,
    *,
    import_content: bool,
    stage_dir: Path,
) -> dict[str, Any] | None:
    from io import BytesIO
    import zipfile
    folder = _root() / pid
    if not folder.is_dir() or folder.parent.resolve() != _root().resolve():
        return None
    _ensure_structure(folder)
    safe_name = Path(filename).name or "import.bin"
    suffix = Path(safe_name).suffix.lower()
    if import_content and suffix not in {".zip", ".json", ".md", ".markdown"}:
        raise ValueError("Select a .zip, .json, or .md film package")
    dest = folder / "imports" / safe_name
    extracted = 0
    imported_film: dict[str, Any] | None = None
    if suffix == ".zip":
        try:
            with zipfile.ZipFile(BytesIO(raw_bytes), "r") as zf:
                # Native H3 film packages must also populate the active cinema
                # library; copying their files into assets alone is not an import.
                cine_name = next((n for n in zf.namelist() if Path(n).name.lower() == "cinema.json"), None)
                if import_content and not cine_name:
                    raise ValueError("Film package does not contain cinema.json")
                target = (stage_dir / "assets").resolve()
                for member in zf.infolist():
                    if member.is_dir():
                        continue
                    out = (target / member.filename).resolve()
                    if out != target and out.is_relative_to(target):
                        out.parent.mkdir(parents=True, exist_ok=True)
                        with zf.open(member) as src, open(out, "wb") as dst:
                            shutil.copyfileobj(src, dst)
                        extracted += 1
                if cine_name and import_content:
                    payload = json.loads(zf.read(cine_name).decode("utf-8-sig"))
                    if not isinstance(payload, dict):
                        raise ValueError("cinema.json must contain an object")
                    from . import cinema
                    current_film = cinema.load()
                    try:
                        imported_film = cinema.import_zip(raw_bytes)
                    finally:
                        cinema.save(current_film)
        except Exception as exc:
            raise ValueError(f"Could not import {safe_name}: {exc}") from exc
    elif import_content and suffix == ".json":
        try:
            payload = json.loads(raw_bytes.decode("utf-8-sig"))
            if not isinstance(payload, dict):
                raise ValueError("Film JSON must contain an object")
            from . import cinema
            current_film = cinema.load()
            try:
                imported = cinema.import_project_json(payload, mode="replace", new_film=True, keep_stills=False)
                imported_film = imported.get("cinema")
            finally:
                cinema.save(current_film)
        except Exception as exc:
            raise ValueError(f"Could not import {safe_name}: {exc}") from exc
    elif import_content and suffix in {".md", ".markdown"}:
        try:
            from . import cinema, film_project
            outline = film_project.parse_markdown(raw_bytes.decode("utf-8-sig"))
            current_film = cinema.load()
            try:
                imported = cinema.import_project_json(outline, mode="replace", new_film=True, keep_stills=False)
                imported_film = imported.get("cinema")
            finally:
                cinema.save(current_film)
        except Exception as exc:
            raise ValueError(f"Could not import {safe_name}: {exc}") from exc

    if isinstance(imported_film, dict):
        project = load_project(pid)
        if project is None:
            raise ValueError("Project disappeared while the film package was being imported")
        data = project.get("data") if isinstance(project.get("data"), dict) else {}
        data = {**data, "cinema": imported_film}
        saved = save_project(pid, {"data": data})
        persisted = saved.get("data") if isinstance(saved, dict) else None
        persisted_film = persisted.get("cinema") if isinstance(persisted, dict) else None
        if not isinstance(persisted_film, dict):
            raise ValueError("Film package was extracted but its project data was not saved")
        if str(persisted_film.get("film_id") or "") != str(imported_film.get("film_id") or ""):
            raise ValueError("Saved project film does not match the imported package")
        if len(persisted_film.get("shots") or []) != len(imported_film.get("shots") or []):
            raise ValueError("Saved project film is missing imported scenes")
        imported_film = persisted_film
    _write_bytes_atomic(dest, raw_bytes)
    staged_assets = stage_dir / "assets"
    if staged_assets.is_dir():
        shutil.copytree(staged_assets, folder / "assets", dirs_exist_ok=True)
    return {"ok": True, "saved_to": str(dest), "extracted": extracted, "film": imported_film}


def save_project(pid: str, patch: dict[str, Any]) -> dict[str, Any] | None:
    with _PROJECT_WRITE_LOCK:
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
        if isinstance(patch.get("data_patch"), dict) or isinstance(patch.get("data_remove"), list):
            data = existing.get("data")
            data = dict(data) if isinstance(data, dict) else {}
            data_patch = patch.get("data_patch")
            if isinstance(data_patch, dict):
                data.update(data_patch)
            data_remove = patch.get("data_remove")
            if isinstance(data_remove, list):
                for key in data_remove:
                    if isinstance(key, str):
                        data.pop(key, None)
            existing["data"] = data
        existing["updated_at"] = int(time.time() * 1000)
        folder = _root() / pid
        out = {k: v for k, v in existing.items() if k != "path"}
        _write_json_atomic(folder / "project.json", out)
        existing["path"] = str(folder)
        return existing


def delete_project(pid: str) -> bool:
    with _PROJECT_WRITE_LOCK:
        root = _root().resolve()
        folder = (root / pid).resolve()
        if not folder.is_dir() or folder.parent != root:
            return False
        shutil.rmtree(folder)
        return True
