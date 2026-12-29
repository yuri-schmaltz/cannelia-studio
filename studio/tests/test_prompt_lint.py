import unittest

from studio.lib.prompt_lint import lint_shot_prompt, summarize_lint_results


class TestPromptLint(unittest.TestCase):
    def test_empty_prompt_fails(self):
        res = lint_shot_prompt("   ")
        self.assertFalse(res["ok"])
        self.assertIn("Prompt is empty.", res["errors"])

    def test_unbound_picture_label_fails(self):
        res = lint_shot_prompt("Show <Picture 2> walking in the room.", picture_count=1)
        self.assertFalse(res["ok"])
        self.assertTrue(any("<Picture 2>" in e for e in res["errors"]))

    def test_valid_first_frame_prompt_passes_cleanly(self):
        prompt = (
            "Begin on the supplied first frame; preserve composition. "
            "<Picture 1> is Kiki. Locked camera. One continuous shot."
        )
        res = lint_shot_prompt(prompt, picture_count=1, has_first_frame=True, duration_sec=4)
        self.assertTrue(res["ok"])
        self.assertEqual(res["errors"], [])
        self.assertEqual(res["warnings"], [])

    def test_missing_first_frame_instruction_warns(self):
        res = lint_shot_prompt("<Picture 1> walks slowly.", picture_count=1, has_first_frame=True)
        self.assertTrue(res["ok"])
        self.assertTrue(any("first_frame" in w for w in res["warnings"]))

    def test_dense_dialogue_and_forbidden_term_warn(self):
        res = lint_shot_prompt(
            "Silence in the room.",
            duration_sec=2,
            dialogue="This is way too many words to speak comfortably in two short seconds.",
            forbidden_terms=("silence",),
        )
        self.assertTrue(res["ok"])
        self.assertEqual(len(res["warnings"]), 2)

    def test_summarize_lint_results(self):
        summary = summarize_lint_results([
            {"ok": True, "errors": [], "warnings": ["w1"]},
            {"ok": False, "errors": ["e1"], "warnings": []},
        ])
        self.assertEqual(summary, {"total": 2, "ok": 1, "failed": 1, "errors": 1, "warnings": 1})


if __name__ == "__main__":
    unittest.main()
