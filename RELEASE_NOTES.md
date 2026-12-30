## 2026-10-10 — Scene workspace and LoRA interface update

- Aligned Scene, player, queue, LoRA and settings panels; compact player and queue actions.
- Icon dropdowns for project type, visual style, duration, aspect and quality.
- Scene Seed and Steps controls with Draft (480p/12), Medium (736p/15) and Quality (1088p/20) presets.
- Clear green selected states for switches, checkboxes and speed presets.
- Collapsible LoRA categories and model-storage folders; bilingual step-by-step LoRA guide.
- Engine and appearance controls in Scene settings; themed image-to-video upload/generation controls.
- Scene no longer pulls Director library assets; Director library remains accessible in seamless mode.
- Removed duplicate queue controls and explanatory clutter; improved Turkish/English labels.
- Known LoRA catalog triggers take precedence over saved notes and apply automatically.
- Scene audio remains available. Audio-driven motion and exact lip sync are planned, not part of this update.

Update through Pinokio, restart Studio, and refresh the browser to load the new assets.

---
# H3 Studio — Release Notes

**Version:** 2026-08-20 (Studio patch 2)
**Repo:** https://github.com/erdinoral/minimax-h3-studio
**Pinokio:** `minimax-h3-studio` → **Update** → **Stop** → **Start** (tarayıcıda **Ctrl+F5**)

---

## Summary

Bundle of fixes and improvements for the Director LLM (Gemini / NVIDIA), Plan mode, Cinema Studio, interface (Turkish/English), file picker, and production queue.

---

## 1. Director LLM — Gemini, NVIDIA, Save / Apply

### Gemini
- `/api/director/chat` now accepts `ui_lang` and `plan_mode`; the **“request failed”** / server error was fixed.
- The saved model (for example, `gemini-3.6-flash`) remains selected in the list and status bar.
- **Settings** → provider **Gemini** → key (`AIza…`) → model → **Save API settings** → **Apply Director** in the Director panel.

### NVIDIA NIM
- `nvapi-…` keys use the separate **NVIDIA NIM** provider (automatic migration from the OpenAI field remains supported).
- Status probe: if the default model is unavailable, a lightweight fallback model is tried; false “all NVIDIA models unavailable” results were reduced.
- Clear **429 rate limit** guidance (for example, try `meta/llama-3.1-8b-instruct` when the `minimaxai/minimax-m3` quota is exhausted).

### Save / Apply Director
- Buttons no longer get stuck on “Saving…” / “Applying…”.
- Warns about an unsaved key before saving; the provider selected in the production panel stays in sync with Settings.

> Video generation (Comfy / H3) is **not affected** by these LLM settings; they apply only to Director chat, Plan, and screenplay ingestion.

---

## 2. Plan Mode

- **One prompt field** per shot; unnecessary subfields were removed.
- The **Delete** button works on every shot.
- The Plan → Save / Import to Studio / Start Production flow is unchanged.

---

## 3. Cinema Studio

- Fixed cards not appearing after **Add character+** / **Add location+**.
- Cards are force-rendered after deletion or addition; the relevant section opens and scrolls to the new card.
- Queue / music / save toasts now follow the selected language.

---

## 4. Interface — Turkish / English

- **Default language: English** for new users.
- The last selection is remembered in `localStorage` (if Turkish was selected, Turkish opens next time).
- Cinema Studio hints (for example, *Add characters / locations → name them in shots → queue*) and missing translations were completed.
- Scene panel: production type / visual style chips remain clickable while the Director modal is open.

---

## 5. File Picker (Choose Image)

- Removing an image with × now resets the filename (such as **yamal.png**) to **Not selected**.
- The same behavior applies to first/last frame, reference, face, and V2V lists.

---

## 6. Launcher / Backend

- `start.js`: `--timeout-graceful-shutdown 8` for graceful Comfy shutdown.
- Studio: improved single-instance locking on shutdown and Comfy memory cleanup.

---

## After Updating

1. Pinokio → **Update** (or pull the repository).
2. **Stop** → **Start**.
3. In Studio, press **Ctrl+F5** (cache version: `cinema54`).
4. LLM: Settings → provider + key + model → **Save** → Director → **Apply Director**.

---

## Pinokio Post Summary (Copy and Paste)

**Turkish:** H3 Studio updated — Gemini/NVIDIA Director fixes, Plan shot deletion, Cinema cards, English default + remembered Turkish, file picker reset, Scene chips. Update → Stop → Start → Ctrl+F5.

**EN:** H3 Studio update — Director LLM (Gemini/NVIDIA), Plan delete, cinema cards fix, default EN + remembered locale, file-picker label reset, scene chips under modal. Update → Stop → Start → hard refresh.

---

## Technical Details (Developers)

| Alan | Dosyalar |
|------|----------|
| LLM | `studio/lib/llm.py`, `studio/server.py` |
| Director / cinema API | `studio/server.py`, `studio/lib/cinema.py` |
| UI | `studio/static/app.js`, `app.css`, `i18n.js`, `index.html` |
| Launcher | `start.js` |

---

## English (short)

- **Gemini director** chat fixed (`ui_lang`, `plan_mode`); save/apply buttons no longer stuck.
- **NVIDIA NIM** status probe improved; 429 hints for rate-limited models.
- **Plan mode:** one prompt field per shot + working **Delete**.
- **Cinema studio:** character/location cards render after add/remove; i18n toasts.
- **i18n:** default **EN**, last choice remembered; cinema hints translated.
- **File picker:** removing a thumb clears the filename label.
- **Scene chips** clickable while director modal is open.
- **Launcher:** graceful Comfy shutdown timeout.

After update: **Stop → Start**, **Ctrl+F5**, re-save LLM in Settings.
