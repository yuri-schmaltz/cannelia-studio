# Movie Title Sequence and Trailer Typography System

Read when generating the final Prompt. The goal is to make the title, character cards, selling-point short phrases, and credits part of the visual design, rather than repeatedly fading in with the same bold black font. H3 does not call local font files; it uses glyph categories, skeletons, weight, width, spacing, endpoints, material, scale, space, and motion to describe visible results.

## 1. First, assign text according to the user-confirmed text pattern

The number of characters is not set with a fixed lower limit by the final film mode; it must comply with Gate 2's `TEXT_CONTENT_MODE`:

- `basic_cast`: Title card, director card, and name cards for 2–3 main characters.
- `basic_cast_plus_hook`: In addition to the basic cast, include one confirmed plot hook that directly corresponds to a visible event.
- `user_exact`: Only arrange the exact text confirmed by the user; if items are missing, return to scheme confirmation without adding content.

Each name card is a complete main and subtitle group: the name is the main layer; English name, character identity, or `STARRING` is the subtitle layer. The director card uses the director's name as the main layer and `Director / DIRECTED BY` as the subtitle layer. At most two groups of accurate text can appear at the same time; no new names are added in the final title segment. Each complete readable group lasts about 0.65–1.35 seconds; the final title segment remains stable for about 1.4–2.4 seconds according to the final film mode. Film narrative can retain text-free segments; live-action AE, fictional effects, and collages can involve accurate text in composition earlier.

## 2. Default Bilingual and English-Only

New tasks must confirm one option between `bilingual_cn_en` and `english_only` via Gate 2; the fixed options are only bilingual Chinese-English and English-only. Stop if Gate fails or does not return results; do not select a default value automatically.

### Bilingual Chinese-English

- Chinese carries the main information; English carries the subtitle information; both belong to the same semantic group and reading moment.
- Specify skeleton, weight, width, spacing, line height, and material separately for Chinese and English; do not mechanically shrink the same geometric bold black font twice.
- The Chinese main layer usually occupies 60%–75% of the visual weight of that card, while the English subtitle layer occupies 25%–40%; character English names can be wider than Chinese names, but the hierarchy must remain clear.
- Title, character identity, and selling-point short phrases must have accurate English equivalents; character names follow the project's adopted accurate English name or consistent romanization, without temporary spelling changes.
- Chinese and English can share baseline, left edge, arcs, paper sheets, or spatial planes, but retain their respective glyph cavities and reading order.

### English-Only

All titles, character cards, selling points, and credits use only English; do not automatically add Chinese, French, or a third language.

## 3. Accurate Text Ledger

Established internally; do not copy verbatim into the H3 Prompt:

```text
TEXT LEDGER:
- id | exact_cn | exact_en | source=user_exact|confirmed_original_proposal | role | main_or_sub | first_full_read | hold | occurrences=1
```

- The whitelist, per-shot list, and final release must be character-for-character consistent; capitalization, punctuation, line breaks, and romanization are fixed.
- Text proposed by the Agent must first appear in a plain text scheme and be confirmed by the user before being referenced to the film's theme, character identity, conflict, or selling point; once confirmed, no text can be added temporarily.
- Before submitting original proposal copy for user confirmation, perform a "static poster reading test" on each piece: after removing animation, it should still sound like one person introducing specific characters, events, world rules, costs, or choices; stock phrases such as `Fate Unveiled / Future Arrived / Enter the Unknown / Legend Returns / REALITY RECONSTRUCTED / ENTER THE UNKNOWN` that can be applied to any film must be rewritten.
- When changing style, hard-lock `user_exact`; after rebuilding cast, short phrases, language combinations, fonts, and timing points in original proposals according to the new style, the text scheme must be resubmitted for confirmation.
- Outlines, reflections, low-contrast repetitions, and cropping belong to the same text and do not create new words.
- Before assigning tasks, compare all Chinese homophones, English spellings, and repeated instances item by item to eliminate variant spellings of the same title.

## 4. Three-Layer Font Roles

Each film must use at least two, typically three distinctly different but visually system-aligned font roles:

```text
TYPE SYSTEM:
- Display A / Hero: [Title; skeleton, width, weight, spacing, endpoints/strokes, glyph cavity, material, color, scale, spatial position, primary motion]
- Display B / Character: [Character name/second title; complete same-category parameters; must form at least two obvious contrasts with A]
- Utility / Identity: [English name, character identity, STARRING, director/DIRECTED BY; stable small-font skeleton, weight, spacing, alignment edge, carrier, and short motion]
- Marks: [Borders, lines, dots, halftones, paper edges, arrows, film perforations, or low-contrast repetitions of whitelist words without new semantics; color, source, and recycling method]
```

`Display A` and `Display B` must form strong contrasts in at least two of the following six items: serif/sans-serif, wide/narrow, bold/thin, high-contrast/equal-weight, solid/wireframe, static/constructed. Utility cannot simply be a proportional shrink of Display A.

The final Prompt must list the per-card mapping from "accurate text card → Display/Utility role." If mapping is missing, or only terms like "premium, clean, modern, cinematic, bold black, elegant" are written without expanding skeleton, width, weight, spacing, endpoints/strokes, glyph cavity, material, color, scale, space, and dynamics, then `type_program_complete=false`.

Scale ladder: Hero 50%–95% of screen width; Character 18%–55%; Utility 5%–16%. Only one maximum text focus is set per frame.

Also create a `TYPE DESIGN SCORE` that does not enter the final Prompt, then expand it in natural language:

```text
scale_ladder=[Full-screen/near-full-screen Hero + mid-scale character/selling point + small-scale identity]
color_script=[Basic color relationships → mid-segment once inverted/spot-color takeover → final recycling]
graphic_kit=[2–4 reusable frames, lines, panels, paper sheets, rings, halftones, or glyph components that persist across shots]
space_binding=[At least three spatial relationships]
motion_cue=[Trigger, completion, response, and inheritance for each group of text]
```

Color changes must be triggered by light, color blocks, paper flips, projections, window expansions, or world rules, not random filter swaps. Graphic components are reused continuously and enter transitions; do not change the entire decoration set per shot.

## 5. Font Skeleton Library

The final Prompt does not write numbers; instead, expand the selected visible features:

- **E1 Ultra-Narrow Heavy Sans-Serif**: Width 55%–72%, weight 850–950, straight endpoints, clear glyph cavity; suitable for action, fantasy, and campus Hero.
- **E2 Extended Geometric Sans-Serif**: Wide face, open ports, weight 650–850, relaxed spacing; suitable for modern urban, road, architectural, and tech main titles.
- **E3 Humanist Sans-Serif**: Normal width, open glyph cavity, clear punctuation, medium weight; suitable for character names and identities.
- **E4 High-Contrast Editorial Serif**: Thin horizontal, thick vertical strokes, sharp or needle-like serifs, high face, wide spacing; suitable for epic, period, fashion, and art film Hero.
- **E5 Bold Serif / Slab**: Rectangular feet, heavy blocks, medium-tight spacing; suitable for industrial, vintage print, and architectural character cards.
- **E6 Monospace Engineering Sans-Serif**: Medium weight, slightly wider spacing; suitable for identity, mission, crew, and accurate technical subtitle layers.
- **E7 Modular Sans-Serif**: Clean breaks and intact counters; suitable for secondary titles, spatial framing, and main character responses; not intended for long sentences.
- **E8 Restrained Handwritten/Marker**: Clear start and end strokes, slight tilt, no illegible cursive connections; used only for diaries, youth-themed content, and editorial annotations.
- **E9 Playful Blocky**: Extra-bold with uneven stroke widths, combining rounded corners with a few short sharp angles; clear counters and character width-to-height ratios of approximately 8%–16% within words; suitable for youth, light comedy, campus settings, and lively character name layers; can use staggered two-line layouts or enlarged first/last characters, but complete words should bounce back only once.
- **E10 Emotional Marker/Short Brush**: Uneven stroke width, clear start and end points, slight tilt; used only for Display B or annotations with distinct semantic meaning; can extend from a single stroke into long underlines or frames; not intended for long sentences, director names, or small Utility text.
- **C1 Extra-Bold Square Black**: Square center of gravity, intact radicals, uniform stroke weight; suitable for high-impact Chinese Hero titles.
- **C2 Modern Songti**: Thin horizontal and thick vertical strokes, wedge-shaped terminators, open character faces; suitable for Chinese theatrical releases, epics, and editorial film titles.
- **C3 Narrow Black**: Horizontally compressed by no more than 12%–15%, font weight 700–850, stable radical proportions; suitable for action, tech, and vertical space.
- **C4 Bold Song/Square Black Contrast System**: Choose only one as the Hero; the other handles 1–3 character emphasis; suitable for retro posters and paper-cut collages.
- **C5 Geometric Outline Sans**: Single or double outlines with clear internal white space; suitable for epic hollowed-out text, spatial tech, and secondary titles.
- **C6 Modern Handwritten Thin**: Natural stroke pressure, loose letter spacing, slight tilt; used only for youth-themed content, diaries, and relational annotations.
- **C7 Geometric Round Black**: Square character face, rounded corners with uniform stroke weight, open counters, and complete radicals; suitable for warm youth, light comedy, and campus name/title layers; use staggered two-line layouts or rounded frames; the entire group should resolve completely within 0.4 seconds and bounce back only once.
- **C8 Playful Bold Black**: Slightly uneven stroke weight, combining rounded corners with short sharp angles; radicals can be exaggerated locally but must maintain a complete center of gravity; suitable for relaxed character cards or Hero elements, paired with stable humanistic small text; not every Chinese character should deform randomly.
- **C9 Emotional Brush**: Thick brush, uneven stroke width, local flywhites but complete radicals, controlled tilt; used only for 2–5 character Display B, relational annotations, or confirmed plot hooks; must contrast with stable solid main titles.
- **C10 Humanistic Sans/Stable Small Text**: Natural strokes, open counters, medium weight, clear at small sizes; exclusively for character identity, English name layers, `STARRING`, `DIRECTED BY`, and other Utility elements; fixed alignment with edges and letter spacing.

## 6. Calibrating Font Recipes

Each main calibration choice uses a set of `TYPE PROGRAM`, maintaining system consistency without requiring all text to belong to the same family.

| calibration | Display A | Display B | Utility |
| --- | --- | --- | --- |
| `N1_bright_road_cast` | E2 Extended Geometric Sans or Chinese C2 Fresh Theatrical Main Title | E3 Humanistic Sans Character Names; Light Youth Can Switch to E9/C7 | Small Italic Serif or C10 Humanistic Small Text Identity Layer |
| `N2_period_profession_cast` | E4 High-Contrast Classic Film Serif / Chinese C2 | E3 Humanistic Sans or E5 Bold Serif Character Names | E6 Stable Engineering/Period Small Layer |
| `V1_photoreal_impossible_world` | E4/C2 Epic High-Contrast Hollow-Solid Hero | E2/C3 Wide-Narrow Contrast Character/Selling Point Cards | E6 Engineering Small Layer |
| `V2_miniature_fantasy_world` | E1 Ultra-Narrow Heavy Text or Metal Relief Final Title | E4 Classical Serif Character/Short Sentence | E6/C6 Restrained Inscription Small Layer |
| `V3_retro_space_archive` | E2 Wide Engineering Main Title | E5 Bold Serif or E7 Framed Selling Point/Character Card | E6 Monospace Archive Small Layer |
| `C1_romcom_editorial_map` | E4 Retro Fashion Serif | E8/C6 Handwritten Relational or E3 Character Card | E6 Typewriter/Monospace Signature |
| `C2_anime_punk_zine` | C1 Extra-Bold Square Black / E1 Bold Narrow Latin Hero | C3/E3 Character Cards | E8/C6 Annotations and Marks |
| `C3_youth_diary_album` | E5 Old Book Bold Serif / Chinese C2 or C7 | Choose One from E9/E10/C8/C9 for Name or Emotional Layer | C10/Pencil Thin Text Utility |
| `C4_european_art_editorial` | E4 Ultra-High-Contrast Fashion Serif | E2 or E3 Geometric Sans Character Cards | E6 Ultra-Thin Monospace Signature |
| `G2_campus_ensemble_ae` | E2/C1/C7 Campus Poster Hero | E3/E9/C8 Character Cards | E10/C9 Annotations + C10 Stable Identity Layer |

### G1 Three Optional Font Solutions for Live-Action AE

Choose only one set based on the subject matter; do not mix all three sets within a single film:

1. **Urban/Romance/Fashion AE**: E4 High-Contrast Editorial Serif Hero + E2 Extended Geometric Character Names + E6 Ultra-Thin Utility; materials include black/white, warm gold, glass, and silver editorial layers.
2. **Sci-Fi/Tech AE**: E2 Extended Geometric Hero + E1 Narrow Heavy Character Names + E6 Monospace Utility + E7 Framed Responses; materials include cold silver glass, scan lines, and controlled particles.
3. **Action/High-Energy AE**: E1 Narrow Heavy Hero + E2 Wide Character Cards + E6 Engineering Utility; text blocks sliced, speed compressed, and stroke transitions serve action direction.

All three sets belong to `G1_urban_live_action_ae`, but the three-layer differences of the chosen solution must be explicitly stated in the final Prompt. Do not assume a single ultra-wide bold black font set simply because it is AE.

## 7. Text Entering Space

Choose one primary spatial relationship per text group; the entire film must use at least three:

- `negative_space`: Sky, walls, roads, sea surfaces, black fields, or paper white space.
- `perspective_lock`: Align along roads, buildings, floors, glass, or layout vanishing directions; restore accurate proportions when complete.
- `foreground_occlusion`: Characters, vehicles, columns, props, giant objects, paper pages, or photos pass in front of the text and restore completeness after leaving.
- `reflection_reveal`: True reflections revealed in glass, water surfaces, metal, or projections.
- `carrier_bound`: Accurate text pre-exists on paper strips, cards, files, screens, or panels; the carrier moves.
- `independent_depth_plane`: Text resides in an interpretable three-dimensional depth layer with camera tracking, parallax, projection/reflection, and correct depth of field.

Characters do not read, touch, or manipulate cast text unless the project explicitly sets physical text as world props.

## 8. Font Motion Grammar

Each group follows:

```text
TRIGGER → BUILD/REVEAL → FULL WORD → READABLE HOLD → ONE RESPONSE → SETTLE/EXIT
```

Available mechanisms:

1. **Optical Revelation**: Light, focus, or shadows pass over complete character forms, revealing them in 0.25–0.6 seconds.
2. **Occlusion Reveal**: The entire group already exists after foreground objects leave.
3. **Spatial Locking**: Text shares perspective and parallax with the camera; accurate proportions restore at stop points.
4. **Outline Construction**: Lines, light dots, geometric blocks, or controlled fragments aggregate along accurate contours, filling solid characters in 0.35–0.75 seconds.
5. **Subject/Font Depth Exchange**: Subject clear → Text depth layer clear → Both stabilize together.
6. **Text Block Reassembly**: Complete phrases slide, rotate, or swap as 2–3 semantic blocks before restoring accurate typesetting.
7. **Glyph Morphing**: A real stroke or cavity of a complete character is enlarged to fill columns, frames, roads, roundabouts, or transition occlusions, with the text restored in the next state.
8. **Material Pass**: Water, light, particles, paper edges, projections, or glass refraction only alter the area they pass through and stabilize upon completion.
9. **Carrier Assembly**: Pages, cards, film strips, or panels printed with accurate text slide in, flip, or magnetically adhere.
10. **Repeated Word Array**: The same whitelisted word is repeated using low-contrast outlines while retaining one solid reading focal point, then receding to a single word.
11. **Full-Screen Hero Takeover**: A set of accurate short phrases expands from about 30% to 75%–110% of screen width; after becoming fully stable, they are realistically occluded by characters or objects, then recede into the background or become structural planes for the next state. Large text cannot be used only at the end of the film.
12. **Three-Tier Scale Jump Cuts**: The same whitelisted text does not repeat simultaneously; it appears sequentially in three tiers: medium scale → Hero → cropped Hero. Each tier exits before the next enters; each tier must be fully readable first to avoid ghosting or stacked characters.
13. **Font Space Channel**: Accurate main text crosses the ground plane, rear wall, glass, or an independent foreground panel sharing a single vanishing point; the camera moves along strokes or character cavities, restoring complete words on new planes while Display B remains in a side depth layer.
14. **Multi-Column Dynamic Poster**: 2–4 windows respectively handle characters, Display A, Display B/Utility, and color/material; they magnetically adhere to a grid within 0.25–0.45 seconds. Once fully established, one window expands into the next scene.
15. **Border Ecology**: A main frame, a partial corner frame, and 2–5 short marks grow from character actions, building edges, paper seams, or text baselines; Utility locks the corner, and one edge of the frame becomes an occlusion/cutting edge for the next shot.

The teaser/AE route must use at least three different mechanisms forming a progression: establish rules with character/proposition Hero in the first 20%–40%, upgrade scale, depth, or grid with characters/selling points in the middle section, and recycle existing structure for the final title. Do not reserve the only large text for the end, nor use only fade-ins, wall stickers, or the same scan for all text.

## 9. Font Discipline for Four Routes

### Film Narrative

Fonts should be flat and elegant, combined with environmental negative space and real perspective; character names at 18%–35%, titles at 32%–60%. Dynamics come from occlusion by characters/vehicles/doors/windows/light, not continuous letter flying.

Character cards and director cards use a "restrained theatrical cast double-layer structure." Do not make positions, identities, or `STARRING / DIRECTED BY` into scaled-down versions of names using the same font:

- Names are the Display B main layer, carrying about 70%–80% of visual weight; positions, identities, English corresponding layers, or `STARRING / DIRECTED BY` are Utility, carrying about 20%–30%. Utility font height is typically 22%–38% of name height but must remain clearly readable.
- Main and sub layers must differ in at least two of six attributes: font size, font category, weight, width, spacing. Recommended: "high-contrast serif names + small wide-spaced humanist sans-serif/italic serif identities" or "medium-weight wide sans-serif names + small narrow/equal-width identities." Do not rely solely on color shade differences.
- Choose only one main layout method for all character and director cards in a film: `small-top-large-bottom` (small identity on top, large name below), `same-left-line-offset` (sharing the left edge, identity indented half a character width inward), or `side-signature` (short vertical or horizontal line connecting small identity with large name). Keep the layout method constant; switch left/right placement only based on scene negative space.
- When Chinese names are primary, use complete, clear Chinese theatrical font forms for weight, while English names or identities form the sub-layer with narrower, lighter, sparser Latin characters. For pure English, use uppercase/lowercase or wide/narrow contrast for names, but do not arrange positions and names in identical all-caps bold.
- Main and sub layers share a clear compositional axis or optical edge line; leading is tight but not cramped. Names can span two lines for slight scale difference, but each card retains only one maximum word. Allow a single semantic-free thin line, small dot, or environmental shadow as alignment markers without adding new text or stacking decorative frames.
- Names are fully revealed first via occlusion, focus, or natural light; Utility can establish layout anchors 0.08–0.18 seconds early or appear synchronously with names. After full reveal, only allow one slight spacing relaxation, focus exchange, or light pass, then stabilize for reading. Prohibit character-by-character bouncing, continuous rotation, glitched character splitting, massive 3D extrusion, and multi-layer repeated word arrays.

The final prompt must explicitly state the chosen layout method, name and Utility font combination, visual weight, size relationship, alignment edge, and the single dynamic response. Writing only "name large, position small" is considered incomplete film narrative cast design.

### Live-Action Motion Graphics Compositing

Fonts are primary visual events. Character cards, selling point cards, and titles must use at least three dynamic mechanisms, three spatial relationships, and three font roles each time; always specify camera tracking, perspective, occlusion, reflection/contact shadows, depth of field, and motion blur. Spatial text cannot degenerate into wall signs, plaques, floor stickers, or standard subtitles.

### Fictional World VFX

Hero can occupy 45%–80%, using empty/solid, wide/narrow, or serif/engineering font contrast. Wonders, buildings, models, stars, particles, or media must pass before or after text; giant fonts carry world scale, but character cards still use independent Display B, not a single giant font template for the entire film.

### Editorial Collage

Accurate titles maintain unified fonts; surrounding areas allow large text, vertical layout, handwritten annotations, typewriter signatures, geometric blocks, and unreadable clipping textures for mixed typography. Each layout must feature at least two font sizes and two font roles; offset printing, cross-paper-seam, cropping, and paper-edge occlusion act briefly before restoring accurate reading.

## 10. Final Title and Review

- The teaser final title stabilizes for 1.4–2.0 seconds; Opening Title stabilizes for 1.8–2.4 seconds. Titles coexist with the world/characters/media, not defaulting to a pure black logo page.
- The final title inherits axes, materials, paper edges, particle tracks, reflections, or font strokes already appearing earlier, without suddenly switching to a third font set.
- Are the two bilingual layers each clear, accurate, and hierarchically distinct?
- Is the user-selected `TEXT_CONTENT_MODE` strictly enforced without temporarily adding short phrases to fit timing?
- Does each character/director card have a clear main title and subtitle mapped to fixed font roles?
- Do Display A, Display B, and Utility show at least two obvious differences?
- Is the skeleton expanded per character with font width, weight, spacing, endpoints/strokes, cavities, materials, color, scale, space, and dynamics, rather than just abstract style terms?
- Are there three tiers of text: full/near-full screen, medium scale, and small scale? Does Hero appear once in the middle-front section instead of only at the end?
- Do COLOR SCRIPT, GRAPHIC KIT, and spatial relationships persist across shots and enter transitions without changing templates per shot?
- Does AE feature three dynamic processes instead of static signs and fade-ins?
- Does the collage retain mixed typography, printing materials, and accurate main titles?
- Are all names, character identities, titles, translations, capitalization, and line breaks completely consistent across the whitelist and per-shot?
