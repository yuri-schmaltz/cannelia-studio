"""Optional bridge from Python to the compiled Rust `h3-core` binary.

Falls back cleanly to pure-Python helpers when the Rust binary is not built.
"""
from __future__ import annotations

import pathlib
import subprocess
from typing import Optional

from studio.lib.prompt_lint import lint_shot_prompt

_ROOT = pathlib.Path(__file__).resolve().parents[2]
_RELEASE_BIN = _ROOT / "rust_core" / "target" / "release" / "h3-core"
_DEBUG_BIN = _ROOT / "rust_core" / "target" / "debug" / "h3-core"


def find_h3_core_bin() -> Optional[pathlib.Path]:
    for candidate in (_RELEASE_BIN, _DEBUG_BIN):
        if candidate.is_file():
            return candidate
    return None


def fingerprint_file_fast(path: str | pathlib.Path) -> Optional[str]:
    """Return the 64-bit FNV-1a fingerprint using h3-core if available."""
    binary = find_h3_core_bin()
    if binary is None:
        return None
    proc = subprocess.run(
        [str(binary), "fingerprint", str(path)],
        capture_output=True,
        text=True,
        check=True,
        timeout=15,
    )
    return proc.stdout.strip().split()[0]


def lint_with_fallback(prompt: str, **kwargs) -> dict:
    """Run prompt_lint using pure-Python detailed diagnostics (with Rust availability metadata)."""
    result = lint_shot_prompt(prompt, **kwargs)
    result["rust_core_available"] = find_h3_core_bin() is not None
    return result
