# Verified Case Calibration Matrix

Only one `primary_calibration` is selected per generation. The matrix stores the methods already used to generate target visuals in user cases: medium formulas, photography/layout, materials, font relationships, effect chains, transition seeds, and musical tone. It does not store case-specific titles, actors, real-world works, brands, or complete stories.

Calibration is not 'copying a case Prompt' nor selecting by genre terms like romance, sci-fi, or campus. First determine `OUTPUT_MODE` and the four main routes, then select cases within that route; only realistic narrative films approved by users calibrate `cinematic_narrative`, and they cannot become the unified aesthetic standard for the other three routes.

## 1. 12 Calibration Modes

| id | Main Route | Verified Visual Outcome | Must Inherit | Must Replace/Exclude |
| --- | --- | --- | --- | --- |
| `N1_bright_road_cast` | Cinematic Narrative | Bright road, three-person friendship, environmental cast text, car window sunset ending title | 35mm, wide panoramic shots, natural warm light, sky/eaves/road perspective text, vehicle/license plate occlusion, guitar and natural sounds | Original title, names, camper van, fixed location; add trigger/hinder/choice during teaser |
| `N2_period_profession_cast` | Cinematic Narrative | Era profession ensemble, hangar morning light, mechanical action, true departure | Large format, 40/50/75mm, era objects, structural horizontal pan, low-angle tracking shot, prop occlusion, orchestral and mechanical sounds | Aircraft profession, names, era-specific props; add task change/cost during teaser |
| `N4_sunlit_coastal_romance_cast` | Cinematic Narrative | Bright coastal romance, two characters appear separately, daily actions converge, open space ending title | 35mm, cream white/sea blue/pale yellow, wide negative space, bookstore/port/street action conditions, fabric/wheel/foreground occlusion, object passing, light film score | Original title, names, fixed couple, fixed coastal location; reference scene occupies only one segment per Gate 3 or is strictly locked |
| `V1_photoreal_impossible_world` | Fictional VFX | Giant anomalies in real city, caustics/refraction, character awe and action, medium-internal ending title | 70mm, traditional optical compositing, real weight, one physical law, three-layer scale, hollow/solid giant text, low strings and medium sounds | Inverted ocean, whale, original title, fixed city; do not remove wonders due to 'realism' |
| `G1_urban_live_action_ae` | Live-Action Motion Graphics | Multi-location city live-action, multi-window characters, dynamic fonts, glass/space layers, optical merging | Foreground/midground/background compositing, 3–5 people or single protagonist with basis, 5 plate types, three-layer fonts, three font processes, tracking/occlusion/reflection, mature rhythm | Original names, specific city, fixed golden color palette; do not degenerate into wall signs and single bold black text |
| `V2_miniature_fantasy_world` | Fictional VFX | Map/book page generates miniature world, real macro, material particle assembly, model posters | Handcrafted models, parchment/wood/copper, warm-cool separation, material→model→internal space, paper page transitions, fantasy orchestral | Existing magic school/IP, original short phrase, castle shape, characters; do not become game CG |
| `C1_romcom_editorial_map` | Editorial Collage | City map, character patches, red-line relationships, Polaroid desk, romantic film poster | French New Wave, 60–70s magazines, folded maps, envelope/photo stacks, relationship lines, neo-jazz/indie pop | Original names, fixed couple story, map place names, magazine body text |
| `V3_retro_space_archive` | Fictional VFX | Deep space negative space, mechanical objects, engineering surfaces, celestial photos, ice-blue orbits, geometric deep space | 70s space archive tone, black field negative space, kraft paper, orbit particles, photo/mechanical entry, pipe organ/piano | Existing sci-fi films, directors, characters, mission names, scores; do not become flat archive stacks or fake UI |
| `C2_anime_punk_zine` | Editorial Collage | 2D anime, torn paper/Xerox/halftone, red-line connections, giant text mixing, animation posters | Anime film feel, punk zine, copy noise, halftone, registration, scan distortion, paper parallax, train/wind/shutter sounds | Existing animation style credits, original characters, Japanese titles, cities; do not become clean vector animation |
| `C3_youth_diary_album` | Editorial Collage | Old diaries, campus photos, specimens/letters, growth timeline, album final state | Youth documentary, Super 8, old paper/pencil/specimens, page-turn/photo, indie folk | Original characters, school names, titles, specific growth plots; do not become ordinary love MVs |
| `G2_campus_ensemble_ae` | Live-Action Motion Graphics | Campus live-action, character cards, note/window compositing, ensemble quick cuts, photo wall titles | Live-action character protection, 6 campus plate types, notes/Polaroid/highlighter mixed with space text, handwritten marks, clear rhythm | 20-person full roster, original names, school names, fake full cast small text; still need three-layer fonts and AE binding |
| `C4_european_art_editorial` | Editorial Collage | Black-and-white city/characters, projection light, magazine spreads, red-black geometry, fashion film posters | European art films, black-and-white photography+warm beige paper+deep red/silver, projection/page-turn, editorial serif, neo-jazz | Real brands, original names, specific cities, magazine body text; suspense genres also cannot become evidence boards |

## 2. Fixed Selection Order

```text
OUTPUT_MODE → Main Route → primary_calibration → calibration_base → Project Variables → Lens/Layout/Font/Music Compilation
```

1. User says 'Opening Title/Cast' select `opening_title`; say '15-second teaser/trailer' select `single_clip_trailer`.
2. Select four routes by main visual carrier: continuous live-action, live-action+AE, fictional world/model/space, paper/photo/magazine.
3. Select only one closest case within the chosen route.
4. Genre only modifies characters, events, locations, objects, and accurate copy; do not reverse-modify main medium.
5. Allow borrowing one partial mechanism from a second case, e.g., N1 borrows C4's sourced projection light; do not borrow a second complete color palette, fonts, layouts, music, and ending structure.

### Common Ambiguities

- 'Sci-fi epic' is not a route: real city giant anomalies→V1; handcrafted models/miniature stage→V2; deep space mechanics, particle orbits, and 3D channels→V3; paper space archive spreads→editorial collage, reselect parent in C1/C4.
- 'Retro' is not a route: continuous era live-action→N2; live-action+advanced motion graphics→G1/G2; paper/photo/magazine→C1/C3/C4; 2D anime copy magazines→C2.
- 'Romance/Campus' are not collage synonyms: continuous performance selects cinematic narrative, live-action characters+dynamic packaging selects G1/G2, paper/photos become main visuals only then select C1/C3/C4.

## 3. CALIBRATION_BASE_LOCK

| calibration | Unique Parent | Irreplaceable Visual Organization |
| --- | --- | --- |
| `N1_bright_road_cast` | `live_action_road_movie` | Continuous road/journey live-action, character action, environmental negative space text |
| `N2_period_profession_cast` | `live_action_period_profession` | Continuous era live-action, profession actions, mechanical/architecture occlusion |
| `N4_sunlit_coastal_romance_cast` | `live_action_coastal_romance` | Continuous bright live-action, characters act separately, objects converge, reference scene appears once, open title composition |
| `V1_photoreal_impossible_world` | `photoreal_impossible_world` | Real space, one impossible law, character action and three-layer scale |
| `G1_urban_live_action_ae` | `live_action_multiplane_motion_graphics` | Multi-location live-action, multi-windows, dynamic fonts, glass/geometric depth layers |
| `V2_miniature_fantasy_world` | `miniature_crafted_world` | Handcrafted models, macro depth of field, real material generates space |
| `C1_romcom_editorial_map` | `map_archive` | Map/route/envelope/Polaroid relationship layouts |
| `V3_retro_space_archive` | `abstract_spatial_archive` | Black field negative space, mechanical entry, engineering surfaces, star charts/orbits and deep space |
| `C2_anime_punk_zine` | `punk_anime_zine` | Anime slices, Xerox/halftone/torn paper/registration magazine layers |
| `C3_youth_diary_album` | `diary_album` | Diaries, albums, specimens, pencils and growth timeline |
| `G2_campus_ensemble_ae` | `live_action_campus_motion_graphics` | Campus live-action, character cards, multi-windows, notes/Polaroid AE composite layers |
| `C4_european_art_editorial` | `magazine_editorial` | Black-and-white photography, warm beige paper, projection light, deep red/silver geometry spreads |

Internally write `calibration_base` first then compile. Stop and reselect when cross-row combinations like C4+map_archive, C1+magazine_editorial, V2+abstract_spatial_archive, V3+pure desktop collage appear; cannot bypass parent lock with 'fusion'.

## 4. OUTPUT_MODE_ADAPTATION

Same case uses different information density depending on mode:

| Main Route | Opening Title | Single-clip Trailer |
| --- | --- | --- |
| Cinematic Narrative N1/N2/N4 | No lens count; text per `TEXT_CONTENT_MODE`; complete action, cast reading, world and departure priority | No lens count; text per `TEXT_CONTENT_MODE`; merge trigger/hinder/action/upgrade/choice into minimum necessary complete performance and natural cut points |
| Live-Action AE G1/G2 | 5–8 states; text per `TEXT_CONTENT_MODE`; character cards and visual identity priority | 8–11 states; text per `TEXT_CONTENT_MODE`; characters, graphics and story events continuously upgrade |
| Fictional V1/V2/V3 | 5–8 states; text per `TEXT_CONTENT_MODE`; physical laws and wonder display priority | 7–9 lenses; text per `TEXT_CONTENT_MODE`; add affected characters, costs, actions and unresolved choices |
| Collage C1–C4 | 6–9 states; text per `TEXT_CONTENT_MODE`; cast/layout assembly priority | 8–12 states; text per `TEXT_CONTENT_MODE`; trigger materials, relationship changes, actions, costs and poster convergence |

Cannot write trailer with only credits and title just because case was originally Opening Title; also cannot break case's verified medium chain due to trailer.

## 5. VISUAL_PAYLOAD_LOCK

Each main calibration must inherit complete verification chain from corresponding style Reference, then concretize to per-shot:

```text
CASE CALIBRATION
primary=[unique id]
calibration_base=[unique base]
output_mode=[opening_title or single_clip_trailer]
inherit=[medium formula, cinematography/space, material/color, typography relationship, transition seed, musical temperament]
scene_or_state_density=[per OUTPUT_MODE_ADAPTATION]
text_content_mode=[basic_cast / basic_cast_plus_hook / user_exact; use exact text confirmed by the user per card]
hero_effects=[4–6 main effects with sources and memorability]
support_effects=[8–14 physical/material/composite feedbacks]
replace=[project characters/subjects, events, world, exact text, project color palette variables]
exclude=[case-specific entities, existing IP, second complete visual system]
```

Film narrative does not mandate a specific number of shots; it is determined by complete performance and causal readability. `multi_scene` must establish at least three instantly distinguishable locations/action conditions, which can be carried by longer continuous performances or natural cuts, not for the sake of adding fragmented shots. Live-action AE, fictional effects, and editorial collages must form at least five instantly distinguishable environments/scales/layouts, using state density according to their respective References. At least three of the following must change during transitions between adjacent segments: location/carrier, shot size/perspective, light/color, character action, material, or typography.

Each Hero effect must document its visible source, path, contact object, result, and end state; each major shot should be paired with 2–3 supporting feedbacks. Film grain, color grading, ordinary shadows, depth of field, and “premium feel” cannot serve as Hero effects.

## 6. TYPOGRAPHY_CALIBRATION

The case only locks the 'typography relationship'; it does not require all text to use the same font family:

- N1/N2/N4: Environment cast text is restrained, but Display A, character card Display B, and Utility still require clear hierarchy.
- G1/G2: Select a three-tier scheme from `typography-and-credits.md`; include at least three typography processes and three spatial relationships. Golden space text is an optional material, not the default answer.
- V1/V2/V3: Giant Hero and character/selling-point cards must use different widths, weights, solid/outline, or serif relationships; do not use a single giant text throughout the entire film.
- C1–C4: The exact title must remain stable; large text, vertical layout, handwriting, typewriter style, editorial serifs, and Marks can be mixed around it; do not randomly cut out clippings to assemble the exact title.

Language must only adopt the confirmed results from Gate 2: when using Chinese-English bilingualism, design separate skeletons, font weights, letter spacing, and scales for the Chinese primary layer and English secondary layer; for pure English, retain only English. English/Japanese in cases belong to case content only and cannot override the language gate, nor substitute user selection when the gate fails.

## 7. Verified Camera Movements and Transition Seeds

First inherit the main calibration seed, then use `cinematography-and-transitions.md` to complete the start point, path, end point, cut points, inherited items, and audio bridges:

- `N1`: Low-angle lateral move/side tracking → vehicle foreground occlusion → road sign/building occlusion → shutter or sunlight exposure → interior/door frame composition → glass reflection reveals the title.
- `N2`: Lateral move along mechanical structure → large component occlusion → toolbox/hatch closing → low-angle wheel tracking → dust/steam dispersing → true departure in a large space.
- `N4`: Coastal traffic/foreground occlusion established → characters complete actions and name cards in respective living spaces → Gate 3 default reference environment appears only in one scene → fabric/doorframe/mast/wheel occlusions switch into at least two divergent locations/action conditions → object transfer and reunion → open space concludes with the title, without forcing replication of reference image composition.
- `V1`: Ground-level push-in → abnormal shadows/caustics lead first → follow-up camera tilts up → ascend/descend through medium → giant object/water surface occlusion → reveal title within medium or at new scale.
- `G1`: City descent/building axis → multi-window cutting and expansion → pass through glass → reflection/depth-of-field exchange reveals text → text block reassembly/stroke transition → multi-plate optical merge.
- `V2`: Overhead view of real material → descend into model → hard transition via book pages/map → particles assemble along material → traverse inside model → pull back to become a model poster.
- `C1`: Map folds into envelope → photo collision becomes Polaroid → photo stack expands → red line becomes mask/baseline → materials merge into poster.
- `V3`: Mechanical/record circular entrance → engineering surface/photo creates depth → track particles pull → enter photo/channel → particles cut straight or along title strokes → celestial bodies/characters/text space lands on layout.
- `C2`: Tear paper/photo slide-in → ink trace/scanning strip → magazine page turn/film swipe → large text mixing and overprinting → animation poster freezes.
- `C3`: Leaf/paper mask → textbook closes → push into photo/eyes/tree texture → album page turn with sunlight exposure → memory poster freezes.
- `G2`: Campus aerial positioning → multi-window/stripe character cards → action-matched switch between clubs and locations → highlight pen/sticker/space text upgrade → group photo wall merges with title.
- `C4`: Projection light establishes → film reel circular light wipe → city poem hard cut → magazine page overlay → red/black/silver geometry aligns → photography and typography freeze into an art poster.

Allow adding one instance of graphic similarity, action match, causal cut, or audio bridge to a seed; do not replace the main medium, entire transition chain, or final layout method.

## 8. Music Inheritance Boundaries

Inherit only the case's main temperament and 2–4 tone anchors; do not copy existing melodies, lock BPM, time signature, key, chords, or second-by-second instrumentation. Regardless of whether the original case style leans atmospheric, the final output must be compiled into a complete 15-second short piece: opening motif → middle progression → later variation/layering/brief drop → title climax and clear termination. Ambient sounds, page turns, machinery, wind, water, and whooshes serve only as sync layers and cannot replace BGM.

## 9. Pre-Dispatch Calibration Checks

- Is OUTPUT_MODE and main route determined first, then the unique case selected? Not misled by 'sci-fi/romance/school/vintage' genre terms into wrong routing?
- Is only one complete base inherited? Can a second case contribute at most one partial mechanism?
- Does the user-approved N1/N2/N4 realistic result affect only film narrative, without converting AE, fictional, and collage elements into restrained live-action?
- Is the full verification chain of the corresponding style Reference read completely, rather than just copying general terms from the matrix?
- Do shots/states match the final film mode; is text strictly matching `TEXT_CONTENT_MODE`; do trailers use visuals to complete causal stories without breaking the medium?
- Does film narrative change scenes only when action conditions, obstacles, or results change? Do the other three routes have at least five different environments/scales/layouts? Are there 4–6 Hero effects and 8–14 supporting feedbacks?
- Does typography inherit case relationships while still having 2–4 distinct roles? Is the default language Chinese-English bilingual?
- Are transition seeds retained and completed with start point, path, cut points, inherited items, and new landing points?
- Does music retain the case temperament but become an original 15-second short piece with clear beginning, development, climax, and ending?
