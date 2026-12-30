import unittest

from lib.film_project import approved_chapter_job_ids, signature


class ApprovedChapterTakesTest(unittest.TestCase):
    def setUp(self):
        self.shots = [
            {"id": "s1", "chapter": "Chapter A", "text": "Open the door.",
             "review": "approved", "selected_job": "j1"},
            {"id": "s2", "chapter": "Chapter A", "text": "Walk outside.",
             "review": "approved", "selected_job": "j2"},
            {"id": "other", "chapter": "Chapter B", "text": "Other chapter.",
             "review": "draft", "selected_job": "j3"},
            {"id": "disabled", "chapter": "Chapter A", "text": "Disabled.",
             "enabled": False, "review": "draft"},
        ]
        for shot in self.shots:
            if shot.get("review") == "approved":
                shot["approved_signature"] = signature(shot)
        self.jobs = [
            {"id": "j1", "status": "done", "film_id": "f1", "shot_id": "s1"},
            {"id": "j2", "status": "done", "film_id": "f1", "shot_id": "s2"},
            {"id": "j3", "status": "done", "film_id": "f1", "shot_id": "other"},
        ]

    def resolve(self):
        return approved_chapter_job_ids(self.shots, self.jobs, "Chapter A", "f1")

    def test_returns_only_selected_approved_done_takes_in_scene_order(self):
        self.assertEqual(self.resolve(), ["j1", "j2"])

    def test_rejects_unapproved_scene_even_when_a_finished_take_exists(self):
        self.shots[1]["review"] = "review"
        with self.assertRaisesRegex(ValueError, "does not have an approved take"):
            self.resolve()

    def test_rejects_missing_selection(self):
        self.shots[0]["selected_job"] = ""
        with self.assertRaisesRegex(ValueError, "no selected take"):
            self.resolve()

    def test_rejects_scene_changed_after_approval(self):
        self.shots[0]["text"] = "The door opens."
        with self.assertRaisesRegex(ValueError, "changed after its take was approved"):
            self.resolve()

    def test_rejects_missing_unfinished_or_unrelated_job(self):
        self.jobs[0]["status"] = "running"
        with self.assertRaisesRegex(ValueError, "missing or unfinished"):
            self.resolve()
        self.jobs[0].update(status="done", shot_id="other")
        with self.assertRaisesRegex(ValueError, "does not belong"):
            self.resolve()

    def test_collapses_one_continuum_take_used_by_adjacent_scenes(self):
        self.shots[1]["selected_job"] = "j1"
        self.shots[1]["approved_signature"] = signature(self.shots[1])
        self.jobs[0]["continuum_scene_ids"] = ["s1", "s2"]
        self.assertEqual(self.resolve(), ["j1"])


if __name__ == "__main__":
    unittest.main()
