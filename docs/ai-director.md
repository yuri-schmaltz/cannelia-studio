# AI Director

The AI Director button inside Director asks for a story and target runtime. Clip duration comes from the current film settings; the target runtime is rounded up to a whole number of clips (up to 40 scenes).

The active LLM provider and model from Settings are used. The Director receives the existing character, location, creature, and vehicle cards as context. It writes visual fields in English and dialogue in the story's spoken language. Main model, quality, step, and LoRA selections remain in the film settings.

`POST /api/cinema/ai-plan` returns a valid `h3-cinema/v1` package. Scene count, action/camera direction, opening and closing frames, card names, and continuation links are validated; an incomplete response is requested once more. This endpoint does not write to the film.

The interface adds the result to a separate chapter through the existing `POST /api/cinema/import-json` endpoint. New cards are added; existing cards keep their LoRAs, audio, images, and notes. The `expected_film_id` check prevents importing into another film. No image or video generation starts automatically; the user reviews the scenes and starts production with **Produce**.

JSON import and export remain available. If story generation fails, the story field is preserved and no incomplete package is imported into the film.

Validation: a live Gemini run generated two detailed scenes (`t2v` + `continue`); the real package was imported into a temporary film and the scene editor fields were checked. The user's open film was not changed. A whitespace loss in Gemini streaming was also fixed so character and location names no longer run together at chunk boundaries.
