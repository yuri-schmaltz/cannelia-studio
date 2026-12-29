#!/usr/bin/env python3
"""Scan studio source files for non-English (Turkish / Portuguese) strings outside i18n.js."""
from __future__ import annotations

import argparse
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
TR_CHARS = re.compile(r"[ğĞşŞıİ]")
PT_WORDS = re.compile(
    r"\b(não|voce|você|cenas|capitulo|capítulo|personagens|produção|direção|gerar|salvar|configuração)\b",
    re.I,
)
SKIP_PARTS = {"data", "tests", "__pycache__", "node_modules"}
SKIP_FILES = {"i18n.js"}
EXTS = {".py", ".js", ".html", ".css"}


def scan(root: pathlib.Path = ROOT) -> dict[str, dict[str, int]]:
    report: dict[str, dict[str, int]] = {"tr": {}, "pt": {}}
    for p in sorted(root.rglob("*")):
        if not p.is_file() or p.suffix not in EXTS:
            continue
        if p.name in SKIP_FILES or any(part in SKIP_PARTS for part in p.parts):
            continue
        text = p.read_text(encoding="utf-8", errors="ignore")
        tr_count = sum(1 for line in text.splitlines() if TR_CHARS.search(line))
        pt_count = sum(1 for line in text.splitlines() if PT_WORDS.search(line))
        rel = str(p.relative_to(root.parent))
        if tr_count:
            report["tr"][rel] = tr_count
        if pt_count:
            report["pt"][rel] = pt_count
    return report


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--strict", action="store_true", help="Exit with status 1 if any matches are found.")
    args = parser.parse_args()

    report = scan()
    print(f"Turkish-character files: {len(report['tr'])}")
    for rel, count in sorted(report["tr"].items(), key=lambda x: (-x[1], x[0])):
        print(f"  [TR] {rel}: {count}")
    print(f"Portuguese-keyword files: {len(report['pt'])}")
    for rel, count in sorted(report["pt"].items(), key=lambda x: (-x[1], x[0])):
        print(f"  [PT] {rel}: {count}")

    if args.strict and (report["tr"] or report["pt"]):
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
