# Tech Particle Style | H3 Execution Rules

Read this file only when the user selects "Tech Particle Style," or when content requires precision, digitalization, scanning, energy aggregation, and a lightweight interface feel. The sense of technology must come from causal particles, light rays, scanning lines, and geometric letterforms—not from random HUDs, garbled text, or pseudo-code.

## 1. Visual Parameters

### Color Palette

Use "Dark Background + Cold White Text + One Energy Color":

- Dark Background: Near-black `#05090F`, deep navy blue `#071726`, or inherit from the original footage's shadows.
- Main Text: Cold white `#EAF6FF` or light gray-blue `#C9DFEA`.
- Energy Color: Choose one of electric cyan `#22D3EE`, ice blue `#4CA6FF`, or acidic green `#9CFF57`.
- Warning color is used only when semantically necessary, in orange-red `#FF5C45`, occupying no more than 8%.

When the original footage features bright scenes, do not forcibly darken the entire image; instead, use dark geometric text with a single electric cyan outline. Prohibit covering the entire frame with a blue-black "tech filter."

### Font Skeleton

- Display A: Wide geometric sans-serif or high-weight narrow grotesk with clear letterforms and straight endpoints; used for full-screen solid Hero text and spatial wall text.
- Display B: Modular broken-edge fonts or geometric outline black type; used for secondary Hero, contour letter arrays, and letter cavity/frame transitions; broken edges must not impair recognition.
- Utility: Medium-weight monospace/half-monospace or neutral sans-serif; displays only real whitelist labels, subtitles, and component names.
- Marks: Transparent grid plates, outline frames, scan lines, particle trails, and real connection lines; do not generate numbers, coordinates, percentages, or code unless provided by the user.
- Material: Display A is primarily solid; Display B may use single-layer 1%–2% glowing outlines/transparent plates; Utility maintains flat high contrast.

### Hierarchy

- `Full-frame Hero`: Display A/B occupies 75%–115%, becoming a full-screen color field, wall text, or lens entry at least once.
- `Spatial Hero`: Occupies 30%–70%, located on the back wall, ground, transparent plate, or product background.
- `Utility`: Occupies 6%–18%, connecting to real subjects or action nodes.
- A single state can simultaneously include one Hero, one Utility, one transparent frame/grid, and one particle trail; only one of particle aggregation, scanning, or lens traversal should carry the strongest motion.

## 2. Language Branches

### English

- Hero prioritizes 1–3 ALL CAPS words.
- Narrow fonts, beveled endpoints, or localized broken lines are permissible, but broken lines must not alter letter recognition.
- Monospace auxiliary text displays only whitelist content; do not generate pseudo-tech terms like `SYSTEM 01`, `LOADING`, `DATA`.

### Chinese

- Use high-weight geometric sans-serif; preserve square letterforms, radical proportions, and clear stroke intersections.
- Particles may aggregate along outer contours and stroke order but must not disperse Chinese characters into unrecognizable English-style fragments.
- Scan reveals proceed by whole character or semantic phrase; do not flash randomly stroke by stroke.

### Mixed

- Each state is carried by one language for the Hero, while another language uses semantically different secondary copy or 1–2 specific labels; across different states, primary and secondary roles are swapped to complete `COPY_DECK`, without restricting auxiliary language to a single word throughout the entire piece.
- English monospace labels and Chinese Hero text are separated by baseline, with a size ratio of 1:2.8–1:4.
- Do not automatically supplement sequence numbers, coordinates, units, dates, or translate word-for-word; also do not fill space with isolated tech terms like `FLOW / GRID / LINK`.

## 3. Space, Depth of Field, and Occlusion

- Particle text should originate from subject highlights, screen reflections, object edges, ground light bands, or existing motion trails.
- Hero can be placed in the midground, allowing the subject's outline to briefly pass in front of the text; faces and mouths must remain clearly in the foreground.
- Annotation uses a thin line connected to the real object edge; the line endpoint must touch the target; do not draw into empty air.
- All glow radii must not exceed 8% of character height; cannot form a fog-like bloom covering the entire frame.
- When text-background contrast is insufficient, first add a local dark backing plate with 40%–65% opacity without changing overall exposure.

## 4. Font Motion Grammar

### Particle Aggregation into Text

```text
Generate 60–120 small glowing particles at [real highlights/object edges/text contours]. Particles move along visible [straight lines/arcs/subject motion trails], aggregating into accurate text "[TEXT]" within 0.45–0.80 seconds. After aggregation, particles stop moving and form complete solid characters; maintain correct spelling and stable readability for at least 0.8 seconds. On the next [action/sound trigger], only the outer contour emits a single scan pulse. Upon exit, text disassembles into particles starting from the reverse edge of entry direction and returns to original highlights/object edges; do not scatter randomly across the screen.
```

### Scan Reveal

```text
An electric cyan scan line with a width of 4% character height moves from left to right through "[TEXT]"; the area traversed by the scan line displays complete solid text. Reveal completes in 0.35 seconds, after which the scan line is removed while maintaining stable readability. Upon exit, the same scan line sweeps back in reverse, and text disappears behind it.
```

### Data Slice Response

```text
When [accent/object contact] occurs, horizontally divide "[TEXT]" into three equal-height slices; the middle slice shifts right by no more than 4% of character width for 2–3 frames before immediately resetting. Complete character shape, spelling, and baseline remain unchanged; trigger only once.
```

Prohibit continuous glitches, full-sentence garbled text, character scrolling, infinite loading animations, or particles floating indefinitely.

## 5. Small Effect Continuity

Particles and light use the same causal chain:

```text
[visible source] emits [countable particles/light line] → follows [specific path] → forms or touches [exact text] → produces [one response] → returns to [source] or is absorbed by [text/object]
```

Executable examples:

```text
Eighty cyan particles detach from the moving metallic highlight on the object's right edge, travel along that same edge path, converge into the exact word "[TEXT]" in the upper-right negative space, become a solid readable word for 1.0 second, then reverse along the same path and merge back into the metallic highlight.
```

```text
A thin cyan line grows from the subject's visible contact point to the lower-left corner of "[TEXT]". When it touches the word, one outline pulse travels clockwise around the letters and stops at the contact point. The line retracts to the original contact point; no extra interface appears.
```

## 6. Two Video Modes

### Lock Original Footage, Perform Only Packaging

- Do not artificially create a 'tech feel' by altering the original footage's brightness, color grading, scenes, or shots.
- Select trigger points from the original footage's real highlights, edges, motion paths, or audio accents.
- Particles appear only in the localized area between the text and the trigger source.
- Do not cover existing screen content; do not fake buttons, data, or scanning interfaces.

### Secondary Creation of Original Footage

- Preserve the core subject, motion, and semantics.
- Adjust the ratio between the subject and negative space; add a single visible edge light or reflection as a particle source.
- Use a short push-in or lateral truck combined with particle aggregation; do not convert the entire footage into a spaceship, cyber city, or UI demo.
- For each state, choose only one primary motion: particle text aggregation, scanning reveal, contour fill, or font channel traversal. Display A/B, Utility, transparent panels, and connecting lines can align simultaneously.

## 6B. Multi-Layer Branches Preserving the Original Environment

When `space_mode=preserve_source_space`, do not apply a blue-black filter to source material; video retains the original camera settings, and images retain their original composition and spatial structure. A new font layer simulates a precise title/scanning system:

```text
Utility: exact, stable, cold-white caption or context label in the existing lower/side safe area; no random numbers or code.
Display A: one exact solid geometric Hero binds to an existing wall, floor, glass or rear plane at 45–105% width. It becomes fully readable before any particle or scan response.
Display B: one exact outline/modular keyword follows a visible object edge or real highlight at 22–58% width; it enters with a thin connection line and may form one repetition field or type portal.
Marks/Carrier: one translucent plate, one perspective frame and a restrained line/particle path reuse the source scene's vanishing direction.
Type camera: Hero makes one slow type lateral truck or 4° counter-orbit; Keyword uses one 0.35s scan reveal. The footage camera and original screen remain unchanged.
Overlay/depth: a translucent grid plate or outline can sit between the original footage and the new Hero for 0.5–1.0s; the real subject may occlude up to 25% of the Hero once.
Light/effect: 60–120 particles or one cyan contour line must originate from a real highlight/edge in the footage, form/touch the exact text, make one outline pulse, then return to the source.
```

Maintain one particle motion pattern and one scanning pattern throughout the entire footage; rotate between solid text, wireframe text, repeated text arrays, and transparent panels across 3–5 states. Preserve the original environment without reducing font hierarchy. All readable labels must come from `TEXT_WHITELIST`.

## 6A. Product Fictionalized Display Branch

When `visual_treatment_mode=product_hero_stage`, the tech-particle style must place the product into a precise, visible-depth display space, rather than applying a blue-black filter to the original image:

```text
Stage: reflective dark laboratory or translucent acrylic chamber; use a near-black/blue floor, one rear plane, one transparent depth plate and a narrow light strip. Remove the ordinary source background and preserve the product's exact silhouette, material and visible components.
Camera: start on a 35mm front 3/4 medium shot → robotic-arm orbit 90° around the product while the camera height rises 10% of product height → hard cut to a macro push-in on one real edge, grille, control or surface reflection → end on a stable 3/4 hero angle.
Lighting: fixed cool-white key from upper-right, thin cyan rim from rear-left, one moving highlight sliding along the real contour. The highlight is the only particle source; it does not jump between surfaces.
Product motion: slow axial rotation 10–20°/s or a controlled turntable 180°; every new angle exposes a real structure or material response. No random disassembly.
Effect chain: 60–120 cyan particles detach from the moving rim highlight → follow the same contour arc → converge in the negative space into the exact Hero word → become a solid cold-white readable word for 0.8–1.2s → one outline scan pulse → particles reverse and merge back into the rim.
Typography depth: Display A begins as a midground wall/floor title during the orbit, then one real counter or frame becomes a camera portal. Display B appears as an outline/repetition field on one transparent plane; Utility connects to one visible detail. The final state returns to one solid full word and the product.
```

Recommended 9–12 second rhythm: `Full-stage overview 0.0–1.0s → 90° orbit shot with particle text aggregation 1.0–4.5s → Hero stable shot 4.5–5.5s → Real detail macro 5.5–7.5s → Side-rear 3/4 angle with one scanning response 7.5–10.5s → Particle recovery 10.5–11.5s`. Use only one particle motion pattern and one scanning pattern throughout the entire footage.

## 7. Density for 4–15 Seconds

- `4–5 seconds`: 1–2 states; Display A + Utility; choose either particles or scanning.
- `6–8 seconds`: 2–3 states; one solid/wireframe switch for Display A/B, plus one transparent frame.
- `9–12 seconds`: 3–4 states; full-screen Hero, space wall/floor text, and real detail Utility each once.
- `13–15 seconds`: 3–5 states; Display A/B/Utility + grid/transparent frame/particle trails; maintain one particle pattern and one scanning pattern.

## 8. Execution Blocks Ready to Write Directly into H3 Prompts

```text
Typography packaging style: precise technical type cast with localized energy particles. Display A is [wide geometric/heavy condensed] solid type; Display B is [modular stencil/geometric outline] for repetition fields and portals; Utility is [monospaced/neutral] for exact whitelist labels. Use [deep base or inherited color], cold white and one [cyan/blue/acid-green] energy accent; apply one color reversal state without recoloring the product.

Text hierarchy and depth: Display A "[HERO]" appears once at [75–115%] full-frame scale and once at [30–70%] on a wall/floor/rear plane. Display B creates one outline/repetition field at [35–90%]. Utility sits at [6–18%] and every connection line terminates on a visible real object. One type counter/frame becomes the camera transition surface.

Particle choreography: [60–120] small [accent-color] particles detach from [visible highlight or object edge], follow [specific path], and converge into the exact text "[TEXT]" over [0.45–0.80] seconds. At [time], stop all particle motion and form a solid, correctly spelled, fully readable word. Hold it stable from [time] to [time]. On [real trigger], send one thin outline pulse around the word. Exit by reversing the same path and merge every particle back into [source].

Glitch limit: on [single trigger], split the solid word into three horizontal slices, offset only the middle slice by no more than 4% of one letter width for 2–3 frames, then restore the complete word. No continuous glitch and no random characters.
```

## 9. Style-Specific Reverse Constraints

```text
Reverse constraints: Do not use random HUDs, fake code, garbled text, unsourceful numbers, coordinates, percentages, loading bars, or data panels; do not apply a full blue-black filter; do not cover original screen content; do not use full-screen bloom; do not sustain glitch effects; do not have particles appear from thin air or fill the entire frame; do not rewrite whitelisted text; do not obscure faces, mouths, hands, or existing subtitles; do not show logos, selling points, prices, or CTAs.
```

## 10. Pre-Assignment Checklist

- Is the particle's real source, clear trajectory, and final destination specified?
- After aggregation, does solid, accurate, stable, and readable text form?
- Does Chinese maintain radical and stroke structure?
- Are there absolutely no numbers, code, or UI copy outside the whitelist?
- Do glow and particles affect only localized areas without altering the overall original footage?
- Does glitch trigger only once and reset within 2–3 frames?

## 11. Web Case Study Anchors: Borrow Motion Mechanics Only

The following websites are used to calibrate the causal relationship between particles, scanning, and digitized text, without copying interfaces, text, or 3D scenes from the source code:

- [Generative Kinetic Typography Engine](https://github.com/zfryrgnci/kinetic-typography): Splits font contours into many particles/vertices; uses physics, noise, and shaders to cause wave, fracture, and aggregation of character shapes, using interaction positions as response sources. Translate to H3: Set 'object highlights/edges/motion trajectories' as particle sources, first aggregating into complete solid whitelisted text, then performing only one localized pulse; do not require H3 to generate continuous mathematical simulations.
- [TypeFlow Kinetic Typography Maker](https://www.typeflow.studio/kinetic-typography-maker): Provides explicit templates such as flip-board sequential text placement, wave/color surge, CRT scanlines, and spring/scale reveals. Translate to H3: Choose only one reveal mechanism per shot—for example, a single scanline revealing an entire word from left to right, or particles placing text sequentially; clearly define start point, direction, completion time, and reset; do not stack flip, wave, CRT, and glitch all together.
- [Pinned-Point Text Flash Case](https://www.xiaohongshu.com/discovery/item/680f6bf70000000009014498): In a blue color field, Chinese solid text, English oversized transparent text, rings, spheres, and dot-grid waves reorganize across multiple states. Translate to H3: Display A uses solid geometric text; Display B uses low-contrast outline/large transparent text; Utility remains stable. Spheres, dot grids, and rings belong to the GRAPHIC KIT; only one component drives primary motion per state.

Execution rules extracted from cases: `Digital effects must have a source and response object`; `Display A solid, Display B wireframe/module, Utility stable`; `Particles return to source or are absorbed by text`; `Scanning/flip/wave are mutually exclusive primary reveal mechanisms`; `HUDs, numbers, and code without sources do not constitute tech feel`.
