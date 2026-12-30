import json
import shutil
import subprocess
import os
from pathlib import Path

from lib import runtime_paths


def test_overrides_precede_local_config(tmp_path, monkeypatch):
    config = tmp_path / "paths.json"
    config.write_text(json.dumps({"COMFYUI_DIR": str(tmp_path / "Comfy UI")}))
    monkeypatch.setattr(runtime_paths, "CONFIG", config)
    monkeypatch.delenv("COMFYUI_DIR", raising=False)
    assert runtime_paths.paths()["COMFYUI_DIR"] == tmp_path / "Comfy UI"
    monkeypatch.setenv("COMFYUI_DIR", str(tmp_path))
    assert runtime_paths.paths()["COMFYUI_DIR"] == tmp_path


def test_dry_run_from_another_directory(tmp_path):
    root = tmp_path / "my studio"
    (root / "studio/lib").mkdir(parents=True)
    (root / "studio/server.py").touch()
    for path in ("instalar_cannelia.sh", "instalar_cannelia_v2.sh", "studio/lib/runtime_paths.py"):
        shutil.copy(runtime_paths.ROOT / path, root / path)
    (root / "config").mkdir()
    config = root / "config/paths.json"
    config.write_text(json.dumps({"COMFYUI_DIR": str(tmp_path / "custom engine")}))
    env = {"HOME": str(tmp_path), "PATH": os.environ["PATH"]}
    result = subprocess.run(["bash", str(root / "instalar_cannelia_v2.sh"), "--dry-run", "--yes"],
                            env=env, cwd=tmp_path, capture_output=True, text=True, check=True)
    assert f"Cannelia — {root}" in result.stdout
    assert f"ComfyUI — {tmp_path / 'custom engine'}" in result.stdout
    assert "cannelia-studio.git" not in result.stdout
    assert not (tmp_path / "Videos").exists()
