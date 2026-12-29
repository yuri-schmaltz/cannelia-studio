"""Comprehensive unit tests for prompt linting, lint API, and language audit."""
from __future__ import annotations

import pathlib
import tempfile
import unittest

from studio.lib.prompt_lint import (
    BASE_SECTIONS,
    REF2VA_SECTIONS,
    lint_shot_prompt,
    summarize_lint_results,
)
from studio.lib.prompt_lint_api import lint_batch_payload, lint_shot_payload
from studio.tools.check_language import scan as scan_languages


class TestPromptLintExhaustive(unittest.TestCase):
    def test_empty_and_whitespace_prompts(self):
        for value in ("", "   ", "\n\t"):
            res = lint_shot_prompt(value)
            self.assertFalse(res["ok"])
            self.assertIn("Prompt is empty.", res["errors"])

    def test_picture_video_audio_slot_bounds(self):
        prompt = "Show <Picture 0>, <Picture 2>, <Video 2>, and <Audio 3>."
        res = lint_shot_prompt(prompt, picture_count=1, video_count=1, audio_count=2)
        self.assertFalse(res["ok"])
        self.assertEqual(len(res["errors"]), 4)

    def test_valid_all_media_slots(self):
        prompt = "Begin on the supplied first frame. <Picture 1> enters with <Video 1> and <Audio 1>."
        res = lint_shot_prompt(prompt, picture_count=1, video_count=1, audio_count=1, has_first_frame=True)
        self.assertTrue(res["ok"])
        self.assertEqual(res["errors"], [])
        self.assertEqual(res["warnings"], [])

    def test_suspicious_phrases_all_trigger_warnings(self):
        for phrase in ("reference sheet", "turnaround", "collage", "split screen"):
            res = lint_shot_prompt(f"A cinematic {phrase} of the hero.")
            self.assertTrue(res["ok"])
            self.assertGreaterEqual(len(res["warnings"]), 1)

    def test_ref2va_complete_vs_incomplete_sections(self):
        complete = "\n".join(f"{s}: ok" for s in REF2VA_SECTIONS)
        res_ok = lint_shot_prompt(complete, mode="ref2va")
        self.assertEqual(res_ok["warnings"], [])

        incomplete = "subject_definitions: ok\nsummary: ok"
        res_warn = lint_shot_prompt(incomplete, mode="ref2va")
        self.assertTrue(any("Incomplete REF2VA structure" in w for w in res_warn["warnings"]))

    def test_base_mode_complete_vs_incomplete_sections(self):
        complete = "\n".join(f"{s}: ok" for s in BASE_SECTIONS)
        res_ok = lint_shot_prompt(complete, mode="base")
        self.assertEqual(res_ok["warnings"], [])

        incomplete = "integrated_multimodal_description: ok"
        res_warn = lint_shot_prompt(incomplete, mode="base")
        self.assertTrue(any("Incomplete BASE structure" in w for w in res_warn["warnings"]))

    def test_dialogue_density_boundary(self):
        # 6 words in 2s = 3.0 wps (ok)
        ok_res = lint_shot_prompt("Normal shot.", duration_sec=2, dialogue="one two three four five six")
        self.assertEqual(ok_res["warnings"], [])
        # 8 words in 2s = 4.0 wps (warn)
        warn_res = lint_shot_prompt("Normal shot.", duration_sec=2, dialogue="one two three four five six seven eight")
        self.assertTrue(any("too dense" in w for w in warn_res["warnings"]))

    def test_forbidden_terms_case_insensitive_and_blank_ignored(self):
        res = lint_shot_prompt("Total SILENCE on set.", forbidden_terms=("", "  ", "silence"))
        self.assertEqual(len(res["warnings"]), 1)

    def test_summarize_empty_and_mixed(self):
        self.assertEqual(
            summarize_lint_results([]),
            {"total": 0, "ok": 0, "failed": 0, "errors": 0, "warnings": 0},
        )
        summary = summarize_lint_results([
            {"ok": True, "errors": [], "warnings": ["w1", "w2"]},
            {"ok": False, "errors": ["e1"], "warnings": []},
        ])
        self.assertEqual(summary, {"total": 2, "ok": 1, "failed": 1, "errors": 1, "warnings": 2})


class TestPromptLintAPI(unittest.TestCase):
    def test_lint_shot_payload_aliases(self):
        res = lint_shot_payload({
            "prompt": "<Picture 1> stands still.",
            "durationSec": 4,
            "picture_count": 1,
            "first_frame": "k001.png",
        })
        self.assertTrue(res["ok"])
        self.assertTrue(any("first_frame" in w for w in res["warnings"]))

    def test_lint_batch_payload_empty_and_mixed(self):
        empty = lint_batch_payload({})
        self.assertEqual(empty["summary"]["total"], 0)
        self.assertEqual(empty["shots"], [])

        batch = lint_batch_payload({
            "shots": [
                {"section_id": "T001", "prompt": "Begin on the supplied first frame.", "has_first_frame": True},
                {"id": "T002", "prompt": ""},
                "invalid-item",
            ]
        })
        self.assertEqual(batch["summary"]["total"], 3)
        self.assertEqual(batch["summary"]["ok"], 1)
        self.assertEqual(batch["summary"]["failed"], 2)
        self.assertEqual(batch["shots"][0]["shot_id"], "T001")
        self.assertEqual(batch["shots"][1]["shot_id"], "T002")
        self.assertEqual(batch["shots"][2]["shot_id"], "")


class TestLanguageAuditTool(unittest.TestCase):
    def test_scan_detects_tr_and_pt_and_skips_i18n(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp) / "studio"
            (root / "static").mkdir(parents=True)
            (root / "static" / "en.js").write_text("const title = 'Hello world';\n", encoding="utf-8")
            (root / "static" / "tr.js").write_text("const title = 'Yeni kayıt';\n", encoding="utf-8")
            (root / "static" / "pt.js").write_text("const title = 'Unir cenas';\n", encoding="utf-8")
            (root / "static" / "i18n.js").write_text("const tr = 'Yeni kayıt cenas';\n", encoding="utf-8")

            report = scan_languages(root)
            self.assertEqual(list(report["tr"].keys()), ["studio/static/tr.js"])
            self.assertEqual(list(report["pt"].keys()), ["studio/static/pt.js"])


if __name__ == "__main__":
    unittest.main()
