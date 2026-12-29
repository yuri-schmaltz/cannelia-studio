from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock, patch

from lib import cinema, cinema_planner
from studio.tests.test_cinema_ai_planner import sample


class VariableDuration(IsolatedAsyncioTestCase):
    def test_import_and_reopen(self):
        film, package = sample()
        film["variable_duration"] = True
        package["sections"][0]["duration"] = 8
        package["sections"][1]["durationSec"] = 6
        validated = cinema_planner.validate_package(package, film, 2)
        with TemporaryDirectory() as folder:
            root = Path(folder)
            with patch.multiple(cinema, CINEMA_FILE=root/"film.json", FILMS_DIR=root/"films", REFS_DIR=root/"refs"):
                cinema.save(film)
                cinema.import_project_json(validated, mode="merge", new_film=False, chapter="Test", keep_stills=True)
                stored = cinema.load()
        self.assertTrue(stored["variable_duration"])
        self.assertEqual([cinema.clip_seconds(s, 5, True) for s in stored["shots"]], [5, 8, 6])
        self.assertEqual([cinema.clip_seconds(s, 5, False) for s in stored["shots"]], [5, 5, 5])

    async def test_continuum_handoff(self):
        import server
        shots = [{"id":str(i), "mode":"continue" if i else "t2v", "durationSec":d}
                 for i,d in enumerate([4,4,8,None])]
        with patch.multiple(server, _jobs=[], _save_jobs=lambda:None,
                            workflow_capabilities=AsyncMock(return_value={"continuum_ready":True})):
            result = await server._queue_cinema_seamless(
                body=server.CinemaProduceBody(variable_duration=True, duration=5),
                parsed=shots, prompts=["Walk","Run","Stop","Sit"], lib={"film_id":"test"},
                audio={}, cinema_batch="test", silent=True, purpose="short_film")
        jobs = result["jobs"]
        self.assertEqual([j["duration"] for j in jobs], [4,8,5])
        self.assertEqual([j["planned_duration"] for j in jobs], [8,8,5])
        self.assertEqual([j["continue_from"] for j in jobs[1:]], [j["id"] for j in jobs[:-1]])
