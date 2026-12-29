import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from lib import cinema
from lib.film_project import parse_markdown


class DirectorOutlineTest(unittest.TestCase):
    def test_review_and_bindings_survive_save(self):
        film = parse_markdown("""# Encontro
### Personagens
- **Ana** — viajante
### Locais
- **Estação** — exterior
## Capítulo 1
- **Cena 1**
  - Elenco: Ana
  - Local: Estação
  - Ação: Ana desembarca.
""")
        shot = film["shots"][0]
        self.assertEqual(shot["chapter"], "Capítulo 1")
        self.assertEqual(shot["scene"], "Estação")
        shot.update(review="approved", selected_job="take-1", first_frame_name="test.png")
        with TemporaryDirectory() as folder:
            root = Path(folder)
            with patch.object(cinema, "CINEMA_FILE", root / "cinema.json"), patch.object(cinema, "FILMS_DIR", root / "films"):
                cinema.save(film)
                loaded = cinema.load()
        saved = loaded["shots"][0]
        for field in ("id", "review", "selected_job", "first_frame_name", "bindings"):
            self.assertEqual(saved[field], shot[field])
        self.assertEqual([b["asset_id"] for b in saved["bindings"]],
                         [loaded[k][0]["id"] for k in ("characters", "locations")])

