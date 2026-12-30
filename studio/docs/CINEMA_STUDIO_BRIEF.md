# Cinema Studio Brief (Claude / Development)

This document is the product brief for H3 Studio **Director · Cinema Studio**: requirements, current system, architecture, New vs. Continue, and roadmap.

## 1. Goal

1. The user defines a **character** (name + appearance template + reference image).
2. The user can optionally define a **location**.
3. The system writes shots; the user can edit them.
4. The system produces videos without breaking continuity.
5. For each shot, the system chooses whether **New Video (t2v)** or **Continue (last frame)** is appropriate.

Success means characters and locations remain recognizable throughout the film, there is no drift after a cutaway, and the user can start production in five minutes.

## 2. Requirements

- When a card name appears in a shot, automatically bind its image and appearance template.
- Understand and apply the `new` / `continue` decision.
- Simple UI flow: cast → shot → queue.
- Build on the existing H3 / Comfy engine without breaking it.
- Keep **Scene** (one clip) and **Director** (a film) as clearly separate workspaces.

## 3. Current capabilities

| Component | Status |
|---|---|
| Cinema UI, character/location cards, shot list | Available |
| `bind_prompt` → Picture + `ref_images` | Available |
| `face_continue` face lock | Available |
| Director phases A/B | Available |
| Hard cut after a cutaway / when cast does not overlap (`apply_reentry_modes`) | Available |
| Scene: t2v / continue / ref / face / v2v | Separate modes |

## 4. Workflow

```text
Card (name + notes + image)
  → name in shot text
  → bind_prompt
  → t2v | continue | face | ref | face_continue
  → Comfy H3 → Gallery
```

A reference image is not the same as an I2V starting frame. Continue uses the **last frame** of the previous clip.

## 5. Components

- UI: `studio/static/`
- API: `studio/server.py`
- Cinema: `studio/lib/cinema.py`
- Director: `studio/lib/director.py`
- LLM: `studio/lib/llm.py`
- Video: ComfyUI + MiniMax H3

## 6. New vs. Continue

| Situation | Mode |
|---|---|
| Same beat / cast / location | Continue |
| Character returns after a cutaway | **t2v + references** |
| First shot / new location and character | t2v + references |

**Do not use Continue for every clip**; it can cause drift across a cutaway.

## 7. Roadmap

- Phase 1: checklist, single CTA, production gate, binding badge, name chip
- Phase 2: guided empty state, advanced section collapse, progress summary
- Phase 3: cast QA, storyboard, genre presets

## 8. Requested from Claude

1. New/Continue decision tree and UX copy
2. Cinema information architecture (Phases 1–2)
3. UX that preserves `bind_prompt` and reentry behavior
4. File-by-file task list

Constraint: do not rewrite the H3 graph; preserve the card → name → reference contract.
