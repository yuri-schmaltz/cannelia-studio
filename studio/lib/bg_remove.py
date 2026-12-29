"""Background removal helper for character reference images."""
from __future__ import annotations

import io
from pathlib import Path


def strip_background_bytes(raw: bytes) -> bytes:
    """Remove background from image bytes using rembg (returns PNG RGBA)."""
    try:
        from rembg import remove  # type: ignore
    except ImportError as exc:
        raise RuntimeError(
            "rembg is not installed. Run: pip install rembg[cpu] (or rembg[gpu]) in the Studio environment."
        ) from exc
    return remove(raw)


def strip_background_file(src_path: str | Path, dest_path: str | Path | None = None) -> Path:
    src = Path(src_path)
    out = Path(dest_path) if dest_path else src.with_name(src.stem + "_nobg.png")
    out.write_bytes(strip_background_bytes(src.read_bytes()))
    return out
