# Studio Skill Set (Portable)

Source: MiniMax Design **Skill Connector** (`~/.hub-global/skills`) + Design `agent-profiles`.

## What does it do?

| Layer | Role |
|---|---|
| `vendor/` | Original Hub skill text (reference only; Midjourney/canvas is not run) |
| `packs/genre_craft.json` | Our values: setup bundle + craft + avoid + sound |
| `catalog.json` | Look ID ↔ pack mapping |
| `lib/skills.py` | Injects craft into Compose / `setup_preamble` |

## Production quality

Yes — **craft lines written into the prompt** affect H3 output (lighting, materials, and clichés to avoid).
No — the Hub's STEP 2–3 Midjourney / four-view / canvas pipeline does not run automatically here; quality gains come from **prompt discipline + look preset**.

## Add a genre

1. Add the look ID and setup/craft/avoid values to `packs/genre_craft.json`.
2. Add it to the pack list in `catalog.json`.
3. Update the UI `CINEMA_LOOK_PRESETS` and i18n key `cinema.look.<id>`.
4. Update the `SETUP_HINTS["look"]` entry in `cinema.py` (or leave the guidance to the skill craft).
