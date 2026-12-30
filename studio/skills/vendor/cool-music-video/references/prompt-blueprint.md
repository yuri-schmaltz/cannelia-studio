# Organized Dispatch Blueprint

The final prompt follows the order: 'Project → Reference → Creative → Music/Lyrics/Performance → Visuals/Typography → Shots → Global Negative'. Execution instructions use `working_language`; generated screen copy defaults to English-only packaging, keeping accurate user original text and necessary terms unchanged. Do not write whitelist metadata in the final prompt. Projects featuring characters must read `references/performance-and-space.md` before writing shots, first completing action family selection and spatial routing; do not repeat temporary actions while writing.

The Orchestration Agent must first complete and display the entire prompt; it cannot delegate writing responsibilities to the execution layer. Subsequently, perform only one video generation and pass the exact same displayed string unchanged to the execution layer; sending only character, style, lyrics, and action summaries constitutes failure. Do not expand on underlying implementation details at the orchestration layer.

## Length Budget

H3 input limit is 7000 characters; this Skill's business hard range is 5200–6800, with a safety target of 5700–6500. All Chinese characters, English text, paths, spaces, punctuation, and line breaks are counted. Below 5200 usually means the execution layer compressed the full prompt into a summary; this must be intercepted.

| Section | Target Upper Limit |
|---|---:|
| Project, Reference, Core Creative | 650 |
| Music, Lyrics, Performance | 1300 |
| Visuals and Dynamic Typography System | 1050 |
| Total for 8–10 Shots | 3200 |
| Global and Negative Constraints | 550 |

Keep each shot within 270–350 characters; do not repeat global materials, full typography definitions, or character locks per shot. When adding information, prioritize action start points/power application/landing points, shot feedback, typography layer motion, and music nodes; do not pile on abstract adjectives. If a draft exceeds the limit, first delete repeated adjectives, then merge global rules and adjacent shot descriptions; do not delete real references, actual lyrics, accurate English words, character actions, TYPE LAYER STACK, beats, or character consistency. When precise counting is impossible, write 8 shots with a target of 5600 characters.

## Fixed Structure

```text
[Project Settings]
MiniMax-H3, 15 seconds, 16:9, retro pop collage music short film, with music and visuals generated synchronously.

[Reference Material Description]
Real material paths and their respective uses; write AI-original content for missing dimensions.

[Core Creative]
Write 1–3 sentences covering character, spatial conflict, musical action, and main collage visual.

[Music, Lyrics, and Performance]
Music Prompt: genre, BPM, time signature, groove, drum kit, 3–4 note 808 progression, 4–6 note call-and-response motif, vocal tone or instrumental only, rap flow/cadence, vocal layering, 0–15 second section structure, and clear ending.
Vocal / lyric: Write original rap/K-pop hip-hop following Rap A1, Rap A2, Pre-hook, Hook 1, Hook 2, optional Response/ad-lib, Final tag for 5–7 lines of actual lyrics; specify internal rhymes, end rhymes, and cadence changes. For BGM, write no vocals, no lyrics.
Character Performance: Summarize 5–7 action families, at least 4 spatial segments, spatial leverage/clothing actions, still points, and lip-sync/breathing/eye contact relationship with the beat.

[Visuals and Dynamic Typography System]
Color palette, imaging, main/sub typography, four or more layouts, TYPE LAYER STACK, spatial depth, 4–6 realized shot methods, and hard cut rules.

[Visual Process Description]
Shot N — Time | Shot Size/Camera | Space
Scene and Character: Action Family: [Action Family for this shot]; Spatial Segment: [Segment for this shot]; Entry Path → Center of Gravity/Power Application → Spatial or Clothing Contact → Inertia/Landing Point → Shot Feedback.
Typography: "EXACT ENGLISH TEXT"; character skeleton/scale/material/color; Layer A/B/C (optional D) depth, perspective, occlusion, and readable moments.
Rhythm / Cut: Sound trigger and hard cut method.

[Global Requirements and Negative Constraints]
Character consistency, skin texture, English accuracy, static/dynamic conflict; prohibit face swapping/outfit changing, standard subtitles, single-layer text pasting, garbled text, logos, and soft transitions.
```

## Organization Principles

- Default to 8–10 shots, grouped by 'Establish → Hook → Change/Emptying → Hook Return → Final Convergence'; arrange 1–2 short beat changes within each shot. Every hard cut must change at least two of: shot size, space, orientation, or text depth.
- Explicitly fill in `Action Family` and `Spatial Segment` per shot: use 5–7 different action families throughout the film, with at least 4 coherent spatial segments; adjacent shots must not repeat action families and must change at least two more elements in body axis, motion direction, spatial pivot, or camera relationship.
- At least 3 shots feature large-scale actions, 2 shots involve real spatial leverage, 1 shot utilizes clothing inertia, and 2 shots serve as still points connecting previous and following sequences. Hand touching/covering the lens occurs at most once; do not rely on rushing into the lens or reaching out for all transitions.
- Actions must be written as a complete chain: entry path, center of gravity, power application, contact, inertia/landing point, and shot feedback; avoid empty phrases like 'twisting body,' 'cool gestures,' or 'free dancing' that are unexecutable.
- A 15-second music piece must have a clear beginning and end: for original songs without a specified genre, default to K-pop hip-hop / trap-rap, progressing Intro tag → Rap A → Pre-hook → melodic/chant Hook → Beat switch → Final tag; the last beat should leave a clear accent, tail sound, or clean stop, avoiding same-loop cycling from start to finish or meaningless fades.
- Separate sung lyrics from screen text: a song may have 5–7 lines of continuous lyrics, but the visual should extract only 3–6 English keywords, not turning all lyrics into subtitles.
- At least two shots must be design-led still points, and at least three shots must feature character large actions; visual rhythm and packaging rhythm must work together.
- Each shot must have one semantic main word; split the same word into Hero base, Print plate, Action/foreground, and add Occlusion/recovery if necessary.
- Screen text must be fully readable first, then deform, occlude, tear, or exit; do not generate random pseudo-English.
- The full prompt displayed in chat is the actual generation input; boundary tags, explanatory text, and summaries must not be sent together.
- The full prompt must include at least 8 `Shot` entries, with `Layer A`, `Layer B`, `Layer C`, and `Rhythm / Cut` written separately in each Shot; do not mention 'three layers of typography' only once in a global section.
