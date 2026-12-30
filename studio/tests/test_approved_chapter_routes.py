import copy
import sys
import unittest
from unittest.mock import AsyncMock
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
from lib import film_project


class ApprovedChapterRouteTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.film = {"film_id": "film-1", "shots": [{
            "id": "shot-1", "chapter": "Chapter A", "text": "A enters.",
            "review": "draft", "selected_job": "", "approved_signature": "",
        }]}
        self.jobs = [{"id": "take-1", "film_id": "film-1", "shot_id": "shot-1", "status": "done"}]
        self.patches = [
            patch.object(server.cinema, "load", side_effect=lambda: copy.deepcopy(self.film)),
            patch.object(server.cinema, "save", side_effect=lambda data: self._save(data)),
            patch.object(server, "_jobs", self.jobs),
            patch.object(server, "_job_record", side_effect=lambda job_id: next(
                (job for job in self.jobs if job["id"] == job_id), None)),
        ]
        for item in self.patches:
            item.start()

    def tearDown(self):
        for item in reversed(self.patches):
            item.stop()

    def _save(self, data):
        self.film = copy.deepcopy(data)
        return self.film

    async def test_approval_endpoint_records_server_computed_current_signature(self):
        result = await server.cinema_approve_take(server.ApproveCinemaTakeBody(
            film_id="film-1", shot_id="shot-1", job_id="take-1"))
        shot = result["shot"]
        self.assertEqual(shot["review"], "approved")
        self.assertEqual(shot["selected_job"], "take-1")
        self.assertEqual(shot["approved_signature"], film_project.signature(shot))
        self.assertTrue(shot["approved_signature"])

    async def test_approval_endpoint_rejects_unfinished_and_unrelated_takes(self):
        self.jobs[0]["status"] = "running"
        with self.assertRaises(server.HTTPException) as unfinished:
            await server.cinema_approve_take(server.ApproveCinemaTakeBody(
                film_id="film-1", shot_id="shot-1", job_id="take-1"))
        self.assertEqual(unfinished.exception.status_code, 409)
        self.jobs[0].update(status="done", shot_id="another-shot")
        with self.assertRaises(server.HTTPException) as unrelated:
            await server.cinema_approve_take(server.ApproveCinemaTakeBody(
                film_id="film-1", shot_id="shot-1", job_id="take-1"))
        self.assertEqual(unrelated.exception.status_code, 409)

    async def test_chapter_endpoint_fails_closed_then_returns_single_approved_take(self):
        request = server.ApprovedChapterBody(film_id="film-1", chapter="Chapter A")
        with self.assertRaises(server.HTTPException) as unapproved:
            await server.cinema_approved_chapter_concat(request)
        self.assertEqual(unapproved.exception.status_code, 409)

        shot = self.film["shots"][0]
        shot.update(review="approved", selected_job="take-1")
        shot["approved_signature"] = film_project.signature(shot)
        result = await server.cinema_approved_chapter_concat(request)
        self.assertEqual(result["job_ids"], ["take-1"])
        self.assertEqual(result["clips"], 1)
        self.assertEqual(result["final_url"], "/api/gallery/take-1/video")

    async def test_chapter_endpoint_rejects_changes_after_approval(self):
        shot = self.film["shots"][0]
        shot.update(review="approved", selected_job="take-1", approved_signature="old-signature")
        with self.assertRaises(server.HTTPException) as stale:
            await server.cinema_approved_chapter_concat(server.ApprovedChapterBody(
                film_id="film-1", chapter="Chapter A"))
        self.assertEqual(stale.exception.status_code, 409)
        self.assertIn("changed after", str(stale.exception.detail))

    async def test_chapter_endpoint_concatenates_only_selected_approved_takes_in_order(self):
        first = self.film["shots"][0]
        first.update(review="approved", selected_job="take-1")
        first["approved_signature"] = film_project.signature(first)
        second = {"id": "shot-2", "chapter": "Chapter A", "text": "She leaves.",
                  "review": "approved", "selected_job": "take-2"}
        second["approved_signature"] = film_project.signature(second)
        self.film["shots"].append(second)
        self.jobs.extend([
            {"id": "take-2", "film_id": "film-1", "shot_id": "shot-2", "status": "done"},
            {"id": "unselected-render", "film_id": "film-1", "shot_id": "shot-2", "status": "done"},
        ])
        concat_result = {"ok": True, "clips": 2, "job_ids": ["take-1", "take-2"]}
        with patch.object(server, "clips_concat", new=AsyncMock(return_value=concat_result)) as concat:
            result = await server.cinema_approved_chapter_concat(server.ApprovedChapterBody(
                film_id="film-1", chapter="Chapter A"))
        self.assertIs(result, concat_result)
        self.assertEqual(concat.await_args.args[0].job_ids, ["take-1", "take-2"])


if __name__ == "__main__":
    unittest.main()
