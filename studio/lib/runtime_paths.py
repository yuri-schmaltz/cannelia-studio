"""Shared local paths for the installer, Studio and isolated workers."""
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONFIG = ROOT / "config" / "paths.json"


def paths():
    try:
        with CONFIG.open(encoding="utf-8") as config:
            saved = json.load(config)
    except FileNotFoundError:
        saved = {}
    except json.JSONDecodeError as exc:
        raise ValueError(f"JSON inválido em {CONFIG}") from exc
    if not isinstance(saved, dict):
        raise ValueError(f"Esperado um objeto JSON em {CONFIG}")
    defaults = {
        "COMFYUI_DIR": ROOT / "app",
        "ACE_STEP_ROOT": Path.home() / "ACE-Step",
        "STUDIO_PROJECTS_DIR": Path.home() / "Videos" / "Studio",
    }
    return {key: Path(os.environ.get(key) or saved.get(key) or default).expanduser().resolve()
            for key, default in defaults.items()}


if __name__ == "__main__":
    import sys
    import tempfile

    if sys.argv[1] == "save":
        CONFIG.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile("w", dir=CONFIG.parent, delete=False) as tmp:
            json.dump(paths(), tmp, indent=2, default=str)
        os.replace(tmp.name, CONFIG)
    else:
        print(paths()[sys.argv[1]])
