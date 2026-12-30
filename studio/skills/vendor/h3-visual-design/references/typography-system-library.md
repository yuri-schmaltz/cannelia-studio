# Dynamic Font System Library｜H3 Executable Rules

Read this file when generating the final Prompt. It is not a list of font names, but rather a 'font character group + scale hierarchy + color script + graphic components + spatial relationships + motion syntax' that the video model can understand. Standard 15-second packaging uses 2–4 coordinated characters: there must be visible contrast between fonts, but they are continuously reused across different composition states; random font changes per shot are not allowed.

This system is independent of subject type: products, people, logos, real estate, commercial spaces, e-commerce live scenes, natural environments, and spoken-word content all use the same set of font hierarchies. When `preserve_source_space` is active, treat walls/floors/glass/shelves/doors/windows/shadows/person silhouettes as font anchors; when `rebuild_editorial_space` is active, extend the same set of font characters into new stages and camera channels; when `hybrid_local_set` is active, establish spatial fonts on only one local surface. Image processing changes only the environment and camera permissions; it does not delete TYPE CAST, COLOR SCRIPT, GRAPHIC KIT, SPACE BINDING, composition states, or music cues.

## 1. First Establish TYPE CAST and DESIGN SCORE

```text
TYPE CAST:
- language: Mixed by default | English | Chinese
- Display A: [Main Hero skeleton, character width, weight, endpoints/strokes, counters, material, color, scale, and spatial role]
- Display B: [Second Hero forming contrast with A in thickness/narrowness/curviness/straightness/serifs/handwriting; color, scale, and state usage]
- Utility: [Stable skeleton for small-to-medium sizes; subtitles, real labels, auxiliary titles, or annotations]
- Marks: [Stroke/repetition/crop textures for whitelisted characters, or borders/dots/arrows/dot patterns/graffiti/short lines without pseudo-text]

DESIGN SCORE:
- scale_ladder: [full-frame 75–130%] + [mid 22–55%] + [small 6–18%]
- color_script: [Background, Display A, Display B, spot colors, auxiliary colors] → [which state inverts or swaps positions]
- graphic_kit: [2–4 graphic carriers and their usage]
- space_binding: [At least two relationships involving walls/floors/subjects/picture frames/counters/camera entry points]
- composition_states: [3–5 states; for each state, define primary/secondary elements, depth of field, color, and inheritance relationships]
- motion_cue: [For each state, one main cue, one strongest motion focus, and one recovery/inheritance point]
```

The H3 Prompt does not write font names like 'Helvetica / Futura / Didot' that depend on installation; instead, it clearly defines skeleton, strokes, character width, endpoints, and counters. Display A/B are the two protagonists continuously reused throughout the film; Utility and Marks provide reading rhythm and graphic pacing. For content under 6 seconds, only Display A + Utility may be used. Spoken-word subtitle skeletons must remain unified, but viewpoint words must be taken over by a contrastingly distinct Display character; 'unified' should not be misunderstood as using one bold font throughout the entire film.

## 2. English Main Font System

For each item, write sequentially: `skeleton and role; scale/layout; motion; color; applicability/boundaries`. After selection, visible parameters must be expanded into the Prompt; do not merely write an ID number.

- **E1 Extra-condensed Impact Grotesk｜High-Impact Screen Compression**: extra-bold condensed sans, character width 55%–72%, weight 850–950, straight endpoints/tight tracking/clear counters; Hero 60%–130%, Keyword 20%–35%; stacking/crossing edges/vertical layout/background behind subject; frame edge 0.12–0.24s compression → readable 0.55–1.0s → vertical compression 82% over two frames → hard cut reset; black/warm white + red/sour green/electric blue; used for cool effects, black-field Hero, and action impacts.
- **E2 Wide Geometric Sans｜Bright Futuristic Feel**: wide geometric sans, round O, open C/G, optional single-layer a/g, weight 650–820; Hero 35%–70%, Keyword 12%–26%; horizontal long titles/central axis/tabletop perspective; unified baseline expanded tracking → 0.35s positioning → light band sweep once → normal tracking stable exit; cold white/deep navy + electric cyan or cream white/mint + deep ink; used for tech particles and minimalist product spaces.
- **E3 Neutral Neo-grotesk｜Spoken Word and Annotations**: neutral sans, weight 550–800, normal width, open counters, clear punctuation; Regular from same family used for Annotation; Spoken Hero 18%–45%, Annotation 7%–14%; outside shoulder/bottom third/edge labels; slide in 0.05–0.12s before stress → stable during pronunciation → baseplate enlarges 6%–10% once → fade out on pause; original black-and-white high contrast + coral/yellow/electric blue; used for spoken word, annotations, and functional direction.
- **E4 High-contrast Editorial Serif｜Premium Editorial Feel**: high-contrast serif, thin horizontal/thick vertical strokes, sharp serifs, high x-height; Hero 650–750, auxiliary 400–500, paired with narrow sans labels; Hero 45%–95%, auxiliary 8%–16%; first character crosses screen/two-line offset; thin strokes outline → thick strokes fill → readable 0.8s → vertical stretch 112% once → light erasure; paper white/ink black + burgundy/cobalt/warm metallic gray; used for art products, collages, and glass spaces.
- **E5 Slab Serif Block｜Mechanical Blocks**: uniform-thick slab serif, rectangular feet, weight 750–900; Hero 45%–100%, Keyword 15%–30%; architectural component-style landing platforms/horizontal-vertical modules; each line slides in as a whole → snaps to same grid → 2–3 frame short shake → fully maintained → reverse extraction; oxidized red/ivory white/charcoal or cobalt blue/paper white/black; used for industrial, collage, and mechanical spaces.
- **E6 Monospaced Technical｜Precision Annotations**: medium-weight monospace/half-monospace sans, slightly wider tracking, carries only real whitelisted labels, paired with E2/E1 Hero; Annotation 6%–15%; along real component edges, connection line endpoints, or macro corners; thin lines grow from real components → whole word appears at point → scan once → lines and text retract together; cold white + electric cyan/sour green, deep gray-blue background; used for tech particles and product details.
- **E7 Rounded Soft Grotesk｜Fresh Toy Feel**: high-weight rounded sans, wide x-height/open counters/round endpoints, weight 700–850, paired with light handwriting or same-family Regular; Hero 30%–62%, Keyword 14%–28%; above round table/side negative space/short arcs; 86% arc slides in → 106% → 100% stable → original arc recovery; cream white + deep cocoa + mint/apricot/coral pink; used for fresh, cute, and lifestyle products.
- **E8 Modular Stencil Sans｜Font Module Cutouts**: modular geometric sans, 6%–12% safe cutouts, weight 700–900; Hero 40%–90%; establish external independent grid using product axis and leave at least one main stroke width spacing; nodes outside protective layer expand → negative space loads complete word → cutout lights once → returns to external grid, not entering seams/sticking to body/disassembling product; black-and-white + single high-saturation spot color; used for tech and cool effects, not for long sentences.
- **E9 Chunky Playful Display｜Quirky Blocks**: ultra-thick uneven width, rounded corners + local sharp angles, high width difference 8%–16%, clear counters, paired with E7 and neutral round Utility; two-line offset/first-last enlargement/rounded frame/2×3 array; whole word lands on baseline → largest character horizontally stretches 115% → returns to baseline → rounded frame takes over; purple-yellow or cobalt blue/cream white/coral, or material main color + complementary color; used for fun titles, young people content, and lifestyle content.
- **E10 Casual Marker / Brush｜Handwritten Emotional Layer**: uneven-thickness marker/short brush, obvious start/end strokes, tilt 2°–8°, used only as semantically different Display B/Marks, paired with E1/E3/E7; crosses negative space short words/annotations/homogeneous underlines; single-direction write-out → maintain 0.7–1.0s → brush stroke extends into frame/underline → erase into next state; used for cute, collage, spoken-word stress, not for long subtitles, small text, or random signatures.

## 3. Chinese Main Font System

- **C1 Ultra-Bold Square Black｜Full-Screen Compression**: square center of gravity, uniform-thick strokes, tight x-height, clear radicals, weight 850–950; 2–4 characters horizontal/vertical layout, 55%–120%; whole group compresses in → fully readable → 3–5 horizontal slices once and reset over 2–4 frames; black/warm white + red/blue/sour yellow; used for cool effects and poster large text.
- **C2 Geometric Round Black｜Fresh and Cute**: rounded corners uniform-thick, square x-height, open counters, 2–6 characters; one/two-line offset, single character angle difference 2°–4° but clear baseline; pop in by semantic group and form complete word within 0.4s, whole word rebounds only once; cream white, deep cocoa/ink green, mint/apricot/pink; used for lifestyle, parent-child, food, and daily necessities.
- **C3 Modern Songti｜Editing and Art**: thin horizontal/thick vertical strokes, triangular/wedge-shaped stroke endings, spacious x-height, paired with 25%–35% height neutral black; 2–6 characters vertical layout/two-line offset/cross paper seam while protecting radicals; thin strokes appear → thick strokes fill → stable 0.8s → paper/glass erasure; paper white/ink black + burgundy/cobalt/metallic gray; used for collage and cool quiet segments.
- **C4 Narrow Black｜Tech and Vertical Space**: Chinese black body compressed horizontally up to 12%–15%, weight 700–850, maintaining radical proportions; 2–8 characters vertical layout along both sides/narrow columns; scan line reveals by whole character → after completion, outline pulses once, not flashing stroke-by-stroke; dark background + cold white + electric cyan/ice blue; used for tech particles and 9:16 product side titles.
- **C5 Bold Song/Square Black Mix｜Poster Titles**: main characters choose only one from ultra-bold square black/bold Songti, other skeleton used only for 1–3 character auxiliary, forbidding font change per character; main title 60%–110%, labels 12%–22% land on paper strips/color blocks; main character snaps to grid → label bottom node slides in → spot color outline offset printing 2–3 frames; used for collage and experimental posters.
- **C6 Humanist Black Body｜Spoken Word and Explanations**: natural strokes, open counters, medium-high weight, readable at small sizes without calligraphic stylization; basic subtitles advance one by one with speech rate, single presentation of one complete semantic group/sentence, short sentences per line, long sentences can fold into 1–2 lines; key short sentences outside shoulder/label area, enter as whole with real stress and stabilize, only letting baseplate/underline respond once; original black-and-white high contrast + one accent color; used for spoken word and functional explanations.
- **C7 Quirky Bold Black｜Uneven Width Fun Titles**: slightly uneven thickness, rounded corners + short sharp angles, radicals exaggerated 6%–12% but strokes/center of gravity complete, usable as Display A/B, paired with C2/C6; 2–6 characters two-line height offset, one character enlarged 130%–170% + short handwritten annotation; 0.35s sequential positioning → largest character rebounds once → graffiti grows → unified recovery; used for food, daily necessities, cute pets, travel, and relaxed spoken word.
- **C8 Bold Brush Handwriting｜Emotional Hero**: bold brush, uneven thickness, visible start/end strokes/local flywhites but not damaging radicals, tilt ≤8°; Display B or 2–5 character single-character Hero, paired with C1/C2/C6; cross-screen/two-side offset/following action direction + handwritten circles short lines; same brush stroke forms → readable → extends into frame/underline → erase/become next edge; used for cute, collage, spoken-word stress, and character emotions.
- **C9 Geometric Outline Black Body｜Spatial Tech Auxiliary**: square geometric black body single/double-line outline, clear internal white space, used only as Display B/background repeat/Marks, Display A keeps solid; wall/floor perspective/crop on four sides/3×2 array/separated from solid characters by 4%–8%; real edge long line → complete hollow character → partial fill → font entry or return to line frame; used for tech, cool effects, and logo geometric fields.
- **C10 Modern Handwritten Thin Font｜Annotation Breath Layer**: medium-thin strokes, natural writing, wide tracking, light tilt without cursive connection, used only as Utility/Annotation, paired with C1/C2/C3/C7/C8; outside shoulder/product edge/paper strip above/Hero short annotations + homogeneous lines; line arrives first → short word whole fade-in/write-in → stable 0.8–1.2s → line and text retract together; used for cute, editorial collage, lifestyle, and spoken word.

## 4. Mixed Chinese-English Typesetting System

Non-spoken-word content defaults to mixed Chinese-English typesetting. Specify main language and editing language, letting them respectivelyserve as Display A, Display B, or Utility; both languages share the same content angle but add different information separately, without translating each line individually, nor filling with isolated English nouns:

```text
Mixed hierarchy: Display A [main language] height = 100%; Display B or Utility [secondary language] height = 22–45%. Keep separate baselines and one shared alignment edge. A later composition state may promote the secondary language to a 55–85% Display B while the main language becomes Utility. Do not fuse two scripts into one unreadable glyph block.
```

Recommended combinations:

- Chinese ultra-bold square black Display A + English condensed sans Display B + neutral black body Utility: high impact, cool art.
- English heavy condensed Display A + Chinese ultra-bold square black/narrow black Display B + half-monospace Utility: dark film glitch, logo/model release covers.
- English high-contrast serif Display A + Chinese modern Song/neutral black body Display B + narrow Utility: editorial collage.
- English wide geometric Display A + Chinese narrow black Display B + monospace Utility: tech products.
- Chinese quirky bold black or round black Display A + English chunky/rounded Display B + handwritten Utility: fresh and cute.
- English neutral grotesk / Chinese humanist black body stable subtitles + one quirky or handwritten keyword Display B: spoken word.

## 5. Font and Color Pairing Library

Each color palette specifies roles; do not write 'colorful':

| Color System | Background | Hero | Spot Color | Auxiliary Text | Suitable For |
|---|---|---|---|---|---|
| Ink Signal | `#050505` | `#F4F2EC` | `#FF2B2B` | `#9A9A9A` | Cool Art |
| Blood Zine | `#050607` | `#F4F1EA` | `#E82018` | `#77706B` | Dark film glitch / Logo release |
| Acid Night | `#07090D` | `#F6F5EE` | `#C7FF2E` | `#8D96A3` | Tech/Art |
| Electric Lab | `#071726` | `#EAF6FF` | `#22D3EE` | `#6F91A6` | Tech particles |
| Cobalt Paper | `#F2EBDD` | `#101010` | `#2457D6` | `#6D665B` | Poster collage |
| Brick Print | `#F7F5EF` | `#111111` | `#D94A3A` | `#81796F` | Editorial poster |
| Mint Cream | `#FFF6E8` | `#173F36` | `#78DCC6` | `#FFAA73` | Fresh and cute |
| Coral Milk | `#F7FBFA` | `#3A2C2A` | `#FF7F96` | `#FFD86B` | Fresh and cute |
| White Gallery | `#F4F4F0` | `#151515` | `#275DFF` | `#777777` | Minimalist product / Voiceover |

When the main subject or original environment already has a high-saturation primary color, spot colors should be sampled from assets first; other new packaging colors use neutral black/white/gray. When the subject is white, establish outlines using spot colors from surrounding graphic layers without re-coloring the subject or original environment.

You don't need to use the same type color relationship throughout a 15-second clip. Maintain one set of 3–5 colors but write out 2–3 state transitions:

```text
COLOR SCRIPT:
- State 1: background=[base], Display A=[light], Display B=[accent], Utility=[neutral].
- State 2: background becomes [accent]; Display A reverses to [dark/light]; Display B becomes [base]; subject color stays unchanged.
- State 3: return to [base] with one [accent] frame/underline; all roles settle to the final palette.
```

Color changes are achieved through color block takeover, paper flip, light wipe-in, full-screen Hero, or occlusion cut; not by randomly swapping filters.

## 6. AE-level text layout mechanism library

Select 2–4 mechanisms from the list below for each 15-second clip and arrange their sequence; do not stack all at the same moment.

### M1. Full-frame Hero takeover

```text
"[TEXT]" expands from 30% to 110% frame width over 0.25 seconds, becomes a full-screen foreground plane, remains complete for 0.55 seconds, then the product passes in front through a real silhouette mask. The word moves behind the product and settles at 65% width in the background.
```

### M2. Subject/type depth exchange

```text
Start with the real subject or architectural edge in the foreground and "[TEXT]" in the background. In rebuild mode, use a controlled camera orbit; in preserve mode, keep the source camera fixed and move only the type layer with matched parallax. The word crosses an independent carrier or architectural negative-space opening into the foreground; product structure and product negative space never become the portal. The subject briefly occludes no more than 30% of the word. End with the complete word in front and the subject readable.
```

### M3. Scale ladder

```text
Show the same whitelist word only once at a time: 18% Keyword → hard cut to 65% Hero → hard cut to 115% cropped Hero. Each size holds complete for at least 0.35 seconds. The previous size exits before the next enters; no echo copies remain.
```

### M4. Split-stack assembly

```text
Divide the exact phrase into 2–3 semantic lines. Line 1 slides from the left, line 2 from the right, and both snap to one shared grid. After the complete phrase is readable, the two lines move together as one block and exit along the product motion direction.
```

### M5. Contour wrap

```text
Place "[TEXT]" on one independent flat plane beside the product. Keep at least one main-stem width of visible clearance from the complete product silhouette. A thin baseline follows no more than one-quarter of the outer contour on an offset path; the letters remain front-facing, stay on their own depth layer, and do not attach to the product or wrap into unreadable 3D. The baseline detaches from the contour and straightens before exit.
```

### M6. Counter-rotation

```text
The product rotates clockwise by 90° while the Hero block rotates counter-clockwise by only 6° around its own center. The Hero remains front-facing and readable; when the product stops, the type returns to 0° and locks to the stage grid.
```

### M7. Material transition

```text
The solid word "[TEXT]" is readable first. A product-generated light/airflow/paper edge crosses the word once, changing only the passed area into [outline/particle/ink/transparent glass]. The effect stops at the far edge, and the entire word returns to one solid material before exit.
```

### M8. Typographic portal cut

```text
The counter of a real letter in "[TEXT]" grows to fill the frame while the word remains readable for the first half of the move. The camera passes through that opening and cuts to the next product angle. The same word does not reappear immediately after the cut.
```

### M9. Baseline as motion trail

```text
The product movement leaves one light/ink trail. The trail straightens into a baseline, the exact word grows upward from it, holds complete, then collapses back into the baseline and returns to the product's motion endpoint.
```

### M10. Annotation choreography

```text
A line starts at a visible product component, reaches the label position, then the exact label appears. The line and label hold together for 0.8–1.2 seconds. The label disappears first; the line retracts to the same component. No additional UI is generated.
```

### M11. Spatial type corridor｜Type spatial channel

```text
Place the exact Display A word across the floor and back wall as two connected flat planes sharing one vanishing point. The camera starts above the first full readable word, travels forward between its enlarged strokes or counters, then reveals the same word complete on the rear wall. Display B remains on a side plane; one frame edge from the floor becomes the next state's border.
```

### M12. Multi-panel poster state｜Multi-column dynamic poster

```text
Build one full-frame composition from 2–4 panels: one subject panel, one Display A panel, one Display B/Utility panel and one color/texture panel. All panels snap to one grid over 0.25–0.45 seconds. Hold the complete poster state, then let one panel expand to full frame and become the next scene's wall or background.
```

### M13. Repetition field｜Repeating type array/pattern field

```text
Repeat only one whitelist word or one verified Logo/name in a 2×3 or 3×4 grid. Use outline or low-contrast copies as Marks and keep one solid copy as the reading focus. The grid follows one plane and vanishing direction. A subject or color block wipes through the grid, leaving one enlarged solid word for the next state.
```

### M14. Glyph-to-graphic transformation｜Glyph to graphic conversion

```text
Show the exact Chinese character/English word complete first. Enlarge one real stroke, counter or outer contour until it becomes a frame, divider, floor line or mask; keep enough of the word visible to preserve identity during the move. The enlarged shape carries the camera into a new poster state, where the complete word returns in a different scale or color role.
```

### M15. Frame ecology｜Border and mark system

```text
Generate one thick frame, one partial corner frame and 2–5 short marks from a visible subject edge, baseline or paper seam. Display A may cross one frame edge; Utility locks to a corner; Marks follow the subject motion direction. The full frame closes once, then one side becomes the wipe boundary for the next state.
```

### M16. Playful doodle dialogue｜Fun doodle response

```text
Use 2–5 content-related non-text doodles such as citrus wedges, airflow arcs, stars, dots, eyes or short arrows. Each doodle starts from a visible object/action edge, responds to Display B or a hand-drawn Hero, and joins one border/baseline before exit. Pair a stable rounded or bold Display A with one irregular hand-drawn Display B and one small handwritten Utility.
```

### M17. Talking-head evidence card｜Voiceover assets/evidence cards

```text
Keep the speaker visible in one protected panel or a corner mini-head inset. When a source video exists, build at least one editorial popup card from a source-derived crop/PiP or a real frame detail; otherwise use an uploaded image/chart, exact quote, verified number, real step or comparison. State which spoken phrase it proves. Match card form to meaning: quote/definition card, large-number card, numbered-step stack, split comparison, process connector, or verified location/architecture detail. Use a 1:1 or 4:3 card with one Display keyword, one Utility line and one shared border/accent color. The card enters on a paper flick, restrained UI click or hand-gesture cue, holds 0.8–1.4 seconds, then one edge becomes the next layout divider. Never invent data, names, screenshots, logos or stock B-roll.
```

### M18. Talking-head layout swap｜Voiceover layout switch

```text
REVEAL: one caption unit appears by a directional mask in 0.12–0.24 seconds, carrying only one spoken sentence or one complete semantic beat; short units stay on one line and long units may wrap to two lines, never stacking multiple spoken sentences at once. EMPHASIS: one real stressed phrase becomes a contrasting Display role and performs one 106%–112% pulse, width stretch or foreground step with a tactile cue. SWAP: the Display phrase takes a full-frame/side-column/behind-speaker position while the caption clears; a source-derived popup card or divider inherits the old baseline, and the speaker may shrink into a 12%–22% top-left/top-right mini-head inset while remaining lip-readable. SETTLE: all roles return to a shared grid and hold complete for 0.55–1.0 seconds. For every swap, specify outgoing action → transition type and 0.12–0.35 second duration → semantic relationship → incoming composition and viewer focus. Do not animate every character independently, keep one rounded box throughout, or write only “smooth transition”.
```

### M19. Architectural axis transfer｜Architectural axis cross-shot inheritance

```text
For each preserved-space clip, identify one real axis or edge and one attach plane. Choose one shared geometric motif across the sequence. Reveal the master title from clip 1's real axis, lock it to the plane and track the original camera with matched perspective and parallax. Let one real foreground object occlude part of the title, then transfer only the axis/edge/light path—not a floating sticker—through a 0.12–0.35 second match cut into clip 2's corresponding structure. Repeat the same motion spine once, then settle the title into clip 3's architectural grid. Use one master title, one medium label and one Utility role; no independent bounce routine per room.
```

## 7. Text rhythm and density

- Establish 3–5 complete `COMPOSITION STATE`s within 13–15 seconds, not 3–5 isolated words. Each state uses 3–6 layers from Subject + Display A/B + Utility/Marks + Carrier.
- Hero is not the end-title: at least once during the first 20%–40% of duration, achieve full-screen or near-full-screen takeover; subsequently it can become a background wall, ground text, mask, or repeating type array, returning to a stable layout at the end.
- Display A/B rotate primary/secondary roles between states: e.g., narrow bold large text → high-contrast serif/handwritten emotional text → Utility/Marks takeover transition → Display A recovery.
- Each state has at most one strongest motion focus, but can simultaneously include one Hero, one mid-scale auxiliary title, one stable Utility, and 1–3 non-text graphic components.
- After strong impact, allow 0.35–1.0 seconds of full readability; breathing comes from stable composition, not emptying the entire packaging.
- For each state, write: `cue → carrier enter → type cast locks → readable hold → focal response → depth/layout change → inherited transition`.
- Use 1–2 states and 1–2 font roles in 4–5 seconds; 2–3 states and 2–3 roles in 6–8 seconds; 3–4 states in 9–12 seconds; 3–5 states and 2–4 roles in 13–15 seconds.
- For voiceover in 13–15 seconds, use at least three of: `single-sentence subtitle base → viewpoint Hero state → asset popup/evidence card state → small head window/person and type coexistence final state`; do not only swap text within the same black rounded box. Stable subtitles use E3/C6; Display selects one from E4/E9/E10/C1/C3/C7/C8 based on content; Card Utility uses E3/C6/C10, sharing the same alignment edge and spot color.
- For architecture/interior original footage, prioritize `E2/E4/C3/C6 + E3/C10 Utility`: one medium-weight geometric/humanist sans-serif handles space titles, one modern Song/high-contrast editorial serif handles contrast, one stable small text handles real labels. Normal state main text 20%–55%, unique full-clip Hero 55%–85%. Do not use thick black/white outlines, short hard shadows, bubble sticker text, or an ultra-bold round black Hero per paragraph; for bright backgrounds, solve contrast using partial transparent architectural surfaces, monolithic solid text, subtle soft shadows, and real occlusion.

## 8. Pre-assignment selector

```text
Select typography system by content:
- real-estate / architecture with preserved environment → Display A E2/E4/C3/C6 + one contrasting E4/C3 role + Utility E3/C10; use M2/M10/M15/M19 on real walls, floors, glass, axes and vanishing lines. One master title, one motion spine, at most one 55–85% Hero; no thick outline, sticker shadow or generic room labels
- e-commerce / retail / lived-in scene with preserved environment → Display A E1/E7/C1/C2 + Display B E4/E10/C3/C8 + Utility E3/C10; use M2/M3/M12/M13/M15 without replacing the scene
- general image/video creative rework → choose roles from content mood; keep M1/M11/M12/M14/M15, then select preserve, hybrid or rebuild camera permissions
- cool art → first read `style-cool-art.md` and use one fused type family across all states: Display A combines E2/E8/C1/C4 modular geometric structure; Display B uses E1/E3/C6 width/italic/curved neo-grotesk variants; Utility uses E6/C6. The same roles flow through plastic refraction, subject type morph, 3D event poster and dark scan fracture; use M11/M12/M14/M15 so type occupies floor/wall/glass/foreground planes and camera perspective, not a side label; do not select separate chassis or return to “condensed + serif/brush + generic glitch”.
- dark-pop glitch / logo launch → first read `style-dark-pop-glitch.md`; infer `logo_layout_type` from the reference. Display A is the verified Logo/model/title in E1/E8/C1/C4 heavy condensed or modular black type, Display B uses a different editorial phrase only when provided or semantically grounded; otherwise use glyph counters, outline crops, scan slits and low-contrast repetition as non-readable Marks. For `pure_logo`, design from glyph geometry and reassembly. For `logo_with_cover_anchor`, keep the anchor protected and central while the Logo remains the typographic owner. Use M1/M11/M12/M13/M14/M15 as hard-cut magazine-cover states; include one logo-only/abstract scan state before final cover, allow 1-frame negative flash, 2–4-frame scan tear and red/black registration offset, but restore exact wordmark spelling and anchor visibility immediately. No RGB neon, random letters, fake issue data, persistent giant text pasted over the anchor, or body/logo deformation.
- precise technology product → Display A E2/C4 + Display B E8/C9 + Utility E6/C6; M5/M9/M11/M13
- editorial / art object → Display A E4/C3 + Display B E1/C8 + Utility E3/C10; M2/M12/M14/M15
- industrial / mechanical → Display A E5/E8/C1 + Display B E1/C9 + Utility E6/C6; M4/M6/M9/M15
- friendly lifestyle product → Display A E7/C2/C7 + Display B E9/E10/C8 + Utility E3/C10; M3/M12/M15/M16
- talking-head / explanation → stable E3/C6 single-sentence caption base + one contrasting E4/E9/E10/C1/C3/C7/C8 keyword role + Utility E3/C10; M10/M15/M16/M17/M18. Require two keyword packaging hits with tactile SFX, one verified popup card/PiP, one speaker mini-head corner inset, two layout states and reveal → emphasis → swap → settle; never default to one black rounded caption box.
- poster collage → standard editorial route uses Display A E1/E4/E5/C1/C3/C5 + Display B E10/C8/C9 + Utility E3/C10; retro collage paper-cut enhancement route switches to Display A E1/E5/C1/C3 + Display B E4/C5/C9 + Utility E3/C10, and maps M4/M7/M12/M13/M15 to paper adhesion, cross-seam, repeating type array, and info cards; do not revert to a single black-white-red large-text poster, nor introduce cute variety show bubble/star default decorations
- logo packaging → first infer `logo_layout_type`; verified Logo/name as Display A + outline/repetition/glyph-crop Display B + stable Utility only when semantically grounded. `pure_logo` uses real glyph contour/counters/spacing as the motion skeleton; `logo_with_cover_anchor` keeps Logo as typographic owner and the anchor as protected cover center; M11/M12/M13/M14/M15
```

The final Prompt must write selection results as visible parameters, not just numbers: models don't recognize `E1` or `M3`.

## 9. Translation from case sources to execution rules

- [RCA Visual Communication](https://www.rca.ac.uk/study/programme-finder/visual-communication-ma/) juxtaposes type design, sound, performance, moving image, and VR. Translation: Type is not just a label; it can serve as foreground planes, background structures, occluders, and lens transitions; retain readable moments when changing depth of field.
- [RCA Typographic Abstraction](https://www.rca.ac.uk/news-and-events/news/in-session-typographic-abstraction-the-shift-from-semantics-to-spectacle/) discusses typography shifting from semantics to spectacle. Translation: Allow full-screen Hero, scale jumps, type cavities becoming transition entrances and material conversions, but whitelist text must appear fully first.
- [RISD Graphic Design](https://www.risd.edu/academics/graphic-design) public course scope includes offset typography, grid, 3D display, projection, package design, and title sequences. Translation: First lock a shared grid and one spatial axis, then perform overprinting, 3D layering, projection, and title switching.
- [UAL MA Graphic Media Design](https://www.arts.ac.uk/subjects/communication-and-graphic-design/postgraduate/ma-graphic-media-design) emphasizes research-led graphic practice and places print, photography, emerging technologies, 3D production, and sound in the same production context. Translation: Type systems must simultaneously define planar print texture, photographic depth of field, spatial/3D layering, and sound triggers; do not just write "dynamic type"; specify what plane it falls on, how it's occluded by product/light, and how it returns to layout.
- [Mat Voyce — Type in Motion](https://abduzeedo.com/type-motion-mat-voyce-animates-experimental-kinetic-typography-stickers/) module grid, bounce/warp/stretch, and glyph characterization. Translation: Rounded fonts align to a unified baseline with only one rebound; small sizes prioritize clear type cavities.
- [SVGator kinetic typography examples](https://www.svgator.com/blog/50-kinetic-typography-examples/) snap, stack, pulse, hard cut, fluid type. Translation: Each text event selects only one main motion and one short response; hard cut is a beat boundary, fluid changes maintain overall word readability.
- [TechSmith Talking Head Video](https://www.techsmith.com/blog/talking-head-video/) suggests pairing voiceover with annotations, images, lower thirds, simple graphics, B-roll, zoom, and transitions. Translation: Choreograph dialogue and visual assets at the same timestamp; H3 voiceover must include stable subtitles, viewpoint Hero, and one clearly sourced asset/evidence card; when locking original footage, use only uploaded assets or original-derived PiP, do not fabricate B-roll.
- [FontsArena Kinetic Type](https://fontsarena.com/blog/kinetic-type-for-the-rest-of-us-a-practical-guide-for-designers/) emphasizes hierarchy from weight, scale, and easing, letting motion return to stable readable states. Translation: Voiceover uniformly uses `reveal → emphasis → swap → settle`; editing layer punch-in/parallax controlled at 2%–3%, preventing continuous text floating.
- [SEGD — Wayfinding Is Where Place Meets Information Design](https://segd.org/resources/wayfinding-where-place-meets-information-design/) emphasizes architecture as the first spatial clue for humans; graphic systems should provide progressive information disclosure at key nodes while maintaining supportive, harmonious relationships with architecture. Translation: First find original footage's main axis, turns, entrances, and exit edges, then place text; each state shows only currently needed information, preventing decoration from overpowering space.
- [SEGD — The Field Guide to Supergraphics](https://segd.org/resources/field-guide-supergraphics-big-graphics-urban-landscape/)summarizes successful large-scale environmental graphics as having a strong concept, interacting with architecture/light/space, and building a relationship with viewers. Translation: For multi-segment spaces, first find a shared motif and motion spine; large text must change or explain spatial relationships, not just be giant subtitles pasted on walls.
- [Pentagram — Philadelphia Museum of Art](https://www.pentagram.com/work/philadelphia-museum-of-art-2/story) and [Bibliothèque nationale du Luxembourg](https://www.pentagram.com/work/bibliotheque-nationale-du-luxembourg/story) use restrained, modular wayfinding that responds to column rows, stone blocks, and spatial proportions, covering different viewing distances with three type sizes. Translation: Interior packaging maintains three type tiers and architectural white space; carrier size, axes, and proportions come from real architectural components, avoiding excessive intervention.
- [Adobe — Tracking 3D Camera Movement](https://helpx.adobe.com/after-effects/desktop/work-with-3d-composition/3d-camera-tracker-effect/tracking-3d-camera-movement.html) extracts camera motion and scene data to correctly composite text into 2D live-action. Translation: H3 Prompt must write camera vector, attach plane, vanishing direction, perspective foreshortening, parallax, and occlusion segment by segment; missing any item means no spatial attachment.
- [TypeFlow kinetic typography](https://www.typeflow.studio/kinetic-typography-maker) flip, wave, scanline, spring, scale, odometer reveal. Translation: Reveal mechanisms are mutually exclusive; specify direction, completion time, and reset; do not stack all templates simultaneously.
- [MiniMax H3 Dynamic Poster Case](https://www.xiaohongshu.com/discovery/item/6a6b4b5e0000000008013c1b): same person transitions between paper white, black-red, halftone, silhouette, and warm orange states; `MiniMax / H3 / 001` is not a side label but a full-screen composition skeleton, with the person repeatedly crossing through text surfaces. Translation: Write 3–5 complete poster states in 15 seconds; type, person, color field, and halftones switch positions together, with at least one instance where text moves from background to foreground.
- [Guofeng H3 Character Graphic Case Study](https://www.xiaohongshu.com/discovery/item/6a6d8add0000000021021369): Chinese bold-line characters first become a full-screen abstract structure, then reassemble into a red-black-white module layout. Translation: Use M14 to scale real strokes into frames, columns, or masks; complete characters appear first and return in the next state.
- [Empty Booth Figures + Typography Space Camera Movement](https://www.xiaohongshu.com/discovery/item/69d9cce30000000022003dbc): Large text laid on the ground and back wall; camera travels through the perspective of the text before revealing figures. Translation: Use M11 to write a single vanishing point, connect ground/wall surfaces, define camera start/end points, and render complete text after traversal—do not attach text beside figures.
- [Fun Typography Motion Effects Collection](https://www.xiaohongshu.com/discovery/item/67d189f3000000002803c611): Width-narrow stretching, cubes, repeating character arrays, curved text, color-background inversion, and multi-column layout continuous switching. Translation: Use fixed TYPE CAST and COLOR SCRIPT; rotate among E7/E9/E10 or C2/C7/C8 across multiple states instead of relying on a single round font.
- [Quirky Chinese Font Atlas](https://www.xiaohongshu.com/discovery/item/69861f05000000001a01e9d4): Visible uneven stroke weights, round-point hybrid styles, exaggerated radicals, hand-painted brushes, and combinations of stable sans-serif with small annotations. Translation: Fresh and cute does not mean using only a round font; prioritize `C2/C7 Display A + C8 Display B + C10 Utility + M16 Marks`.
- [Spoken Word Tight Editing Unlocks Fashion Editorial Texture](https://www.xiaohongshu.com/discovery/item/6a1c285e000000003601daed): Public title defines the goal as eliminating conventional spoken-word formats to achieve magazine-cover-style tight editing. Translation: Spoken-word packaging cannot degenerate into bottom subtitles; must create multi-state editorial layouts using large text, figures, cards, columns, gentle push-ins, and tactile sound effects while maintaining authentic dialogue and figure performance.

Shared Principles: `Font roles have contrast and are consistently reused; each state is a complete combination of subject, text, graphics, color, and space; scale and spatial hierarchy are bold; motion includes trigger, completion, inheritance, and reset; complexity does not come from random fonts or pseudo-small text.`
