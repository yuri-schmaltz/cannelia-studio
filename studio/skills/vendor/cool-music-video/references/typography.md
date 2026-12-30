# Retro Trend Collage Font Reference

Dynamic fonts default to accurate English and must perform like posters, paper, walls, or foreground objects. The `working_language` does not alter this Skill's English-only screen packaging; user original text is retained only when explicitly specified for on-screen display. Font references borrow only structural skeletons, scale, material, letter spacing, and motion mechanisms, without requiring the model to install real fonts.

## Font Direction

### Primary Typeface: Ultra-black condensed grotesk

- ALL CAPS, 700–900 weight, extremely narrow width, tight or negative tracking.
- Flat cut corners, rectangular counters, heavy black blocks; suitable for `Hero type` and screen-pressing words.
- Can be horizontally compressed, vertically stretched, arranged vertically, cropped beyond boundaries, or occluded by foreground/background figures.
- Prioritize ink, copy paper, halftones, and hard shadows; avoid clean white CG 3D text.

### Primary Typeface Alternative: Heavy newspaper serif / slab display

- Use only when user references clearly lean toward newspapers, old posters, or bold serifs; high contrast and rigid serifs create a retro editorial feel.
- Text can span photo seams, paper edges, and tilted frames; ensure full readability first, then allow tearing or overprinting cuts.

### Secondary Typeface: Narrow neutral sans / monospaced technical / marker accent

- Select at most one secondary typeface per project.
- Use only for Lyric type, side notes, parentheses, arrows, or limited numbering; do not generate dense pseudo-UI, tabloid subtitles, or random numbers.
- Marker accents should resemble authentic handwritten English annotations: slightly irregular baseline, subtle stroke variation, clear readability, no cartoon doodles.

## Per-Shot Font Fields

Describe each shot in the following order; do not compress into 'larger text':

1. `Exact text`: Defaults to confirmed English visual words from this project; can be translated or refined from lyrics, titles, character states, or emotions. Retain original text only when explicitly specified by the user for on-screen display. The final prompt includes only actual text, not whitelist metadata.
2. `Role / scale`: Hero 30–150% frame; Action 12–40%; Lyric along edges or character contours; Texture uses only confirmed English character fragments.
3. `Anatomy`: Typeface, ALL CAPS/case, width, weight, terminals, counters, tracking, leading.
4. `Material / color`: Ink, paper, dots, tape, glass, or on-site walls; specify accurate primary and shadow colors.
5. `Depth`: Foreground object text, midground character occlusion, background wall attachment, seam crossing layers, or pure text black field; include vanishing point if perspective is needed.
6. `Layout`: Boundary-breaking block text, vertical arrangement, horizontal compression, irregular columns, negative space isolated words, mask cutouts, mirroring, or seam-crossing connections.
7. `Choreography`: Enter → clearly readable → transform triggered by vocal/snare/hi-hat/808 or action → occlusion/crossing → recover or exit.

## Full-Film Layered Rhythm

- Establish a clear Hero type at the beginning so the model knows which primary typeface to use.
- In the middle section, rotate Action type, vertical text, foreground/background character interweaving, and copy residue effects.
- At the climax, use irregular columns, two-color overprinting, screen-pressing text blocks, or 0.2–0.5 second pure text black fields.
- At the ending, recycle the same primary typeface and color palette; do not suddenly switch to unrelated tech UI or brand logos.
- Text should always have a brief readable moment before transforming; do not generate garbled text from start to finish.
