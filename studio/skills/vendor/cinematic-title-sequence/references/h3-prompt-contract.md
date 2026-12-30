# MiniMax H3 Opening and 15-Second Trailer Dispatch Contract

Read when generating `final_h3_prompt`. The goal is to have H3 directly execute a visible, audible, and timed 15-second final cut, without outputting creative proposals, internal ledgers, effect name lists, or downstream briefs awaiting rewrite.

## 1. Parameters and One-Shot Drafting

- Default: MiniMax H3, 15 seconds, 16:9, 2K, 24fps, with synchronized generation of music and ambient sound.
- Compile only when `TRAILER_FLOW_STATE=ready_to_compile` and `scope_confirmed=true / design_confirmed=true / reference_scope_confirmed=true / proposal_confirmed=true`; if reference images exist but the usage gate is not completed, return Gate 3 and do not generate the dispatch prompt.
- Valid aspect ratios, durations, and reference modes are subject to the current capability summary.
- Prompts use Chinese natural language; screen text maintains accurate language according to `TITLE_BIBLE`.
- Hard range: 5000–7000 characters, target: 5600–6500.
- Write in one go with a stable structure; count once after the first draft. If out of bounds, perform only one silent adjustment, then recount and lock. Prohibit a third round of estimation, sentence-by-sentence replacement to pad characters, or live counting for users.
- When under the limit, add "visible actions in new scenes, main effects, supporting feedback, font processes, and transition causality"; when over, delete internal fields, repeated adjectives, repeated identities, repeated boundaries, and overly detailed music descriptions. Do not compress accurate text, story causality, scene changes, or main effects.
- Reuse material responsibilities, poster extension scope, scene conditions, transition landing points, and main calibrations already displayed and locked before user confirmation. During compilation, do not temporarily rewrite, add new issues, media analysis, independent validation rounds, or character counts.

Internal `TITLE_INPUT / STORY_SPINE / CAMERA SCORE / EFFECT MAP / TEXT LEDGER / TYPE PROGRAM SCORE / Character Count` do not enter the final generation prompt. The final prompt retains only content that H3 can directly see, hear, and execute.

## 2. Unique Generation Execution

When no materials are available, use the current valid pure-text path; when materials exist, select the reference method based on the latest capability summary while retaining all confirmed materials. Only after the dispatch lock passes completely and the state enters `ready_to_dispatch` should `final_h3_prompt` be displayed and directly executed in the same assistant turn.

Display and execution must read the same locked string. Do not transfer via a second writer, summary file, or another version of "dispatch prompt"; do not summarize, shorten, translate, polish, rearrange, or serialize before execution.

If execution validation fails, only supplement missing capability information and resend using character-identical prompts, material order, and settings. During operation, clearly inform the user that dispatch has occurred; if completion occurs but output includes runtime errors, treat it as a failure.

Dispatch Lock:

```text
scope_confirmed=true
design_confirmed=true
proposal_confirmed=true
prompt_length=5000..7000
type_program_complete=true
camera_plan_complete=true
transition_plan_complete=true
TRAILER_FLOW_STATE=ready_to_dispatch
```

Video generation is prohibited if any item is false, unknown, or missing. The tool itself accepting short prompts does not mean this contract is passed.

Before dispatch, the same batch of check records must be written within this Skill, not replaced with a single "checked" statement: seven confirmation/compilation statuses, unique case calibration, reference scope and sequence mode, reference scenes and usage methods, distinguishable visual conditions and transition landing points must all be checked item by item and set to true. The default mode still requires the reference environment to fall within only one scene, with the entire film diverging to at least two new locations; strict same-scene mode is valid only after the user actively selects it.

TheOrchestration Agent must check 5000–7000 based on the actual character count of the final prompt, not trusting estimates. `identity_grade_one_scene` must use `multi_scene`: reference image environment corresponds to only one scene, plus at least two different locations, with two complete transitions landing on new conditions. `strict_same_scene_people` uses `single_scene_locked_reference` only when the user actively selects it at Gate 3, and even in the same location, there must be at least three distinguishable actions/scales/lighting states. If any item fails, stop within this Skill and do not start generation.

## 3. Final Prompt Structure

Delete reference sections when no materials are available; do not create empty columns if certain credits are missing:

```text
[Project Settings and Film Mode]
[Reference Materials and Identity Lock] (as needed)
[Film Proposition and Story Hook]
[Characters, World, and Visual System]
[Accurate Text, Fonts, and Layout]
[Complete 15-Second Music and Sound]
[Shot Process and Final Cut]
[Continuity and Final Delivery]
```

Recommended allocation, without segment-by-segment character acceptance:

| Section | Suggested Characters | Focus |
| --- | ---: | --- |
| Settings and Materials | 250–450 | Parameters, OUTPUT_MODE, Reference Contribution |
| Proposition, Characters, and World | 900–1250 | Causal story/cast relationships, identity, scenes, cinematography, color palette |
| Text and Fonts | 750–1050 | Accurate whitelist, bilingual relationships, three-layer font roles, text process |
| Music and Sound | 260–420 | Complete short song structure, timbre, progression, climax, resolution, mixing |
| Shot Process | 2800–3900 | Different scenes, actions, main effects, text, transitions, sound |
| Continuity | 150–300 | Retain only identities, worlds, text, and sound that will truly drift |

## 4. Project, Materials, and Identity

Start directly with:

```text
MiniMax H3｜2K｜15 seconds｜16:9｜24fps｜Synchronized generation of complete original score, ambient sound, and action sounds｜OUTPUT_MODE=[opening_title or single_clip_trailer]｜Main Route=[one of four types]｜Screen Language=[Chinese-English bilingual or pure English].
```

Bind materials item by item; do not write "reference all." Each material has only one primary responsibility, with an optional secondary contribution:

```text
@Image1: REFERENCE_SCOPE_MODE=[confirmed mode]. Default mode locks [character identity, main clothing features, color palette, lighting, and film texture], using the image environment only for [unique scene and time period]; other scenes maintain character and tone but actively change location and action conditions; original image stance/composition does not carry through. Strict mode locks [character and same location] but changes action, shot size, camera position, foreground/midground/background, lighting, and sourced effects. Custom mode writes out lock and divergence whitelist item by item.
@Video1: Primarily references [action/camera movement/editing/style]; extracts [specific rhythm or spatial relationship].
@Audio1: References only [beat, accent, pause, energy curve, or authorized content].
```

Identity lock writes character/subject count, face, age, hairstyle, clothing, props, relationships, and era consistency; each character retains only 4–6 anchors recognizable in the frame. Scene lock writes era, location, building/stage, physical laws, main materials, foreground/midground/background, and scale evidence.

Even if a static image looks like a complete poster, it cannot be self-upgraded to a full-film composition lock. Default mode lets characters, main clothing features, and color tone carry through, placing the original image environment into the confirmed unique scene; additionally, at least two scenes actively diverge to new locations and action conditions. Strict same-scene mode allows the entire film to stay in one location but still requires action, scale, spatial layers, and lighting changes; custom mode executes only the user's whitelist.

## 5. Two Final Cut Modes

### `single_clip_trailer`

Propositions must include visible causality:

```text
TRAILER STORY: [Subject Current State] → [Trigger Event] → [Obstacle/Opponent/Cost] → [Subject Action] → [World or Relationship Upgrade] → [Unresolved Problem/Choice] → [Title].
```

The final Prompt writes the user-confirmed causal chain as a natural Chinese paragraph without retaining field names. Each major shot must advance at least one element: new action, new evidence, new obstacle, new relationship, new scale, or new suspense. Simply changing shot size, having characters walk, look at spectacles, pose for the camera, or fading in a title does not count as plot advancement. Once confirmed, no temporary additions of character relationships, past events, secrets, place names, numbers, disasters, or time spans are allowed.

During silent viewing, it must be answerable: who is the subject, what happened, what is the obstacle, and what question remains at the end. The genre can remain subtle, but the plot cannot rely solely on text explanations within the Prompt without corresponding events in the visuals.

### `opening_title`

The prompt focuses on the film's world, character relationships, profession/journey actions, and visual motifs. Casting, typography, and spatial design are protagonists, but each person is recognized through different actions; simply changing faces, names, and backgrounds is not allowed.

## 6. Scenes, Effects, and Cinematography

Complete the following judgments internally first, then convert them into natural language for each shot:

- `SCENE DIVERSITY`: The default reference image mode uses `multi_scene`, forming at least three confirmed different locations/action conditions, with the reference image environment occupying only one. Live-action AE, fictional effects, and editorial collages must still form at least five physical locations, scale areas, or layout states. Film narrative does not mandate a specific number of shots; in strict original scene mode, no new locations are added, but within the same location, at least three actions/scale/lighting states with information growth must be formed.
- `HERO EFFECTS`: Four to six main effects throughout the film that change composition or world state and are clearly perceptible to the audience.
- `SUPPORT EFFECTS`: Eight to fourteen distributed around the main effects, including material, reflection, light, parallax, particles, paper edges, environmental feedback, or action details.
- Film grain, basic color grading, standard depth of field, and conventional shadows count only as texture, not main effects.
- For each main effect, clearly state the visible source, motion/change path, contact objects, visual result, and ending state; do not list 26 technical terms separately for the model to average out and ignore.
- Each shot uses only one main camera movement; camera movement must reveal character reactions, spatial scale, world laws, or text planes.
- The entire film uses one basic cinematography discipline, at most three main camera movements, and three to four transition families; transitions must state the source, cut point, inherited items, and the next shot's landing point.

Before reusing a confirmed draft, inherit the unique main calibration selected from `case-calibration-matrix.md`, including the complete media chain, cinematography, material, typography relationships, main effects, transition seeds, and musical temperament of that case; replace project characters, world, copy, and exclusive objects. When partially borrowing from a second case, borrow only one mechanism without changing the main medium.

Live-action dynamic graphics must also be fully written out at least twice: real plate with light source → plane where text/graphics reside → camera tracking and perspective → foreground/midground/background parallax → character/architecture occlusion → contact shadows/reflections → depth of field, motion blur, and grain matching → complete reading moment. The final Prompt uses natural visual language expression and does not copy English key names.

## 7. Accurate Text and Card Structure

First establish internally:

```text
TITLE_BIBLE:
- master_title
- cast_or_character_cards
- narrative_or_selling_lines
- crew_cards
- language: bilingual_cn_en | english_only
- text_content_mode: basic_cast | basic_cast_plus_hook | user_exact
```

Text quantity is determined solely by the mode chosen by the user at Gate 2; do not add universal short phrases to pursue density:

- `basic_cast`: Title 1, Director Card 1, Main Character Name Cards 2–3.
- `basic_cast_plus_hook`: Outside the basic cast, add only one sentence of user-confirmed plot hook that directly corresponds to visual events.
- `user_exact`: Use only the user-confirmed whitelist; if information is incomplete, return to the text scheme to complete it, do not guess and write.

Each character card must have a main/subtitle structure: name as the main layer; English name, character identity, or `STARRING` as the sublayer. Director cards use director name as the main layer and `Director / DIRECTED BY` as the sublayer. Specific occurrence counts, combinations, and text-less segments are determined by plot and routing, with no fixed sentence lower limit. Each group of complete readable text lasts about 0.65–1.35 seconds; the final title remains stable at about 1.4–2.4 seconds in the finished film mode.

### Language and Proofreading

- Default bilingual Chinese-English: Chinese main information + English sub-information form the same group, with separate specifications for font shape, weight, spacing, line height, color, and scale; English is not a mechanical scaled-down copy of Chinese.
- Pure English: All readable text uses only English.
- All titles, names, identities, directors, and plot hooks proposed by all Agents must appear in the user-confirmed ordinary text scheme; no temporary character additions after confirmation are allowed.
- Each title, name, character identity, and short phrase must be identical character-for-character in the whitelist, shot-by-shot, and final layout; capitalization, punctuation, and line breaks are fixed.
- Do not generate readable dates, numbers, locations, brands, fake UI, newspaper text, logos, or watermarks outside the whitelist; non-semantic marks can only be lines, dots, borders, halftones, paper edges, or unreadable textures.

## 8. TYPE PROGRAM and Dynamic Typography

The final Prompt must write out 2–4 distinguishable font characters and expand each into visible parameters:

- `Display A`: Final title/Main Hero; write skeleton, character width, weight, spacing, endpoints/strokes, character cavity, material, color, scale, spatial position, and dynamic process.
- `Display B`: Character names or second title; write out the same parameters completely and form at least two obvious contrasts with A in serif/sans-serif, wide/narrow, bold/thin, solid/outline, static/construction.
- `Utility`: Carries confirmed identities, English names, `STARRING`, `Director / DIRECTED BY`; specify stable small font skeleton, weight, spacing, alignment edge, and carrier; must not simply be Display A scaled proportionally.
- `Marks`: Borders, lines, arrows, halftones, film perforations, paper edges, or graphic fragments that do not carry new text; clearly state color, source, and recycling method.

First establish card mapping: each confirmed text card can belong to only one main font character role, while writing the relationship between main title, subtitle, and Utility. For each group of text, clearly state: trigger → reveal/construction → complete character group → readable pause → one material or spatial response → stable/exit. AE routes must use at least three different font processes in sequence, such as outline construction, subject/font depth-of-field exchange, character block reassembly, or stroke transitions; do not write "font has special effects" as wall signs, ground-stuck text, and ordinary fades.

Simultaneously fully write out `scale ladder / COLOR SCRIPT / GRAPHIC KIT / SPACE BINDING / motion cue`: at least three tiers including full/near-full screen Hero, mid-scale character cards, and small-scale identity; basic color relationships make only one sourced reverse-white/specialty takeover in the middle section, finally returning to unified layout; 2–4 frames, lines, panels, paper sheets, rings, halftones, or character parts are continuously reused and become transitions. The Hero in trailers/AE cannot appear only in the final title; at least once in the first 20%–40%, confirmed large text must take over.

If the final Prompt only writes "advanced fonts, clean fonts, modern fonts, cinematic fonts, bold black body, elegant serif" without the above parameters, set `type_program_complete=false` and stop dispatching orders.

## 9. Complete 15-Second Music

Music must be an original 15-second short piece with its own beginning, development, climax, and ending, not ambient atmosphere beds, scattered low frequencies, continuous sound effects, or long tails without endings. Lock only style, mood, 2–4 tone anchors, and four segments of energy action; do not specify BPM, key, specific chords, notes, or second-by-second instrumentation:

1. `0.0–2.0s`: Immediately establish an identifiable melody, rhythm, or tone motif; ambient sound can enter first but cannot be only ambient sound.
2. `2.0–8.0s`: Add clear driving force so character cards, graphic assembly, or world revelation form rhythm.
3. `8.0–12.0s`: Form contrast and climax preparation through elevation, variation, density increase, or one brief emptying.
4. `12.0–15.0s`: Complete the climax at the final spectacle/title with a clear terminating note, short freeze, or complete harmony; if using reverberation, a perceptible terminating sentence must be completed first.

Set 2–3 important synchronization points; remaining melody, drum beats, harmony, and instrumentation are created by H3. Ambient and action sounds are highlighted only at contact moments; BGM must always be identifiable and not completely covered by rain, wind, fighting, machinery, or whooshes. The ending does not default to fading to silence.

## 10. Shot Count and Rhythm

Different routes use different densities; no longer share "5–7 slow shots":

| Mode/Route | Main State | Optional Short Insertions | Rhythm Requirements |
| --- | ---: | ---: | --- |
| Trailer × Film Narrative | No fixed count | Based on evidence needs | Shots determined by complete actions, character reactions, and causal cut points; multiple plot beats can be merged into continuous performance to avoid choppy cuts |
| Trailer × Live-action AE | 8–11 | 1–3 | Graphic/camera alternating motion; continuous upgrade of multiple locations, character cards, and selling point cards |
| Trailer × Fictional Effects | 7–9 | 1–3 | Normal world → abnormal → character/cost → second upgrade → maximum spectacle → title |
| Trailer × Editorial Collage | 8–12 | 1–3 | Layout, carrier, content plate, and confirmed text cards quickly relay |
| Opening Title × Film Narrative | No Quantity Limit | As Needed by Action | Preserve complete character actions, cast readings, and continuity of the film world; do not cut separately for each name card introduction |
| Opening Title × Live-Action AE | 5–8 | 0–3 | Character cards, dynamic typography, multiple locations, and final visual identity are established progressively |
| Opening Title × Fictional VFX | 5–8 | 0–3 | Physical laws, scale zones, character/theme cards, and the final spectacle are collectively realized |
| Opening Title × Editorial Collage | 6–9 | 0–3 | Carriers, content plates, mixed text, and material assembly proceed in continuous relay |

Film narrative does not apply uniform shot durations: hold until a character completes an action phase, the environment produces a result, a relationship changes, or text becomes fully readable before cutting; within continuous shots, when action, composition, or spatial information is continuously added, shots can be significantly longer than packaged route state shots. Standard states for Live-Action AE, Fictional VFX, and Editorial Collage are approximately 0.8–2.2 seconds, with short inserts at 0.25–0.65 seconds. All routes avoid exhausting events in the first half followed only by long titles; final title segment previews are about 1.4–2.0 seconds, and Opening Titles are about 1.8–2.4 seconds.

First confirm internally with `camera_origin / size_and_lens / path_axis / foreground_pass / subject_action / endpoint / story_gain / transition_source / cut_point / inherited_item / next_landing`, then expand using the following natural Chinese structure:

```text
[Shot N｜start–end｜New Information]
Shot Size and Camera: [Focal Length/Stabilization Method], moving from [Start Point] along [Unique Path] to [End Point] to reveal [New Action/Relationship/Scale/Text]; maintain stability on [Subject] for [Duration].
Characters/Subjects and Environment: [Continuous action, foreground/midground/background, story progression or cast information advanced in this shot].
Visual Effects: [Primary Effect Source → Path → Contact → Result → End]; [2–3 supporting feedback elements].
Text and Layout: [Accurate text, font role, position, construction, full moment, dwell time, and one response]; explicitly state 'No Text' when there is none.
Transition: [Visible Source] arrives at [Cut Point], next shot inherits [one shape/direction/color/speed/sound] and lands on [New Subject].
Sound: [Music segment, sync point, environmental/action sound vs. BGM mix priority].
```

Select only one primary motion per shot; phrases like 'pan or slow push', 'can use', 'optional', 'suggested', 'for example', etc., are considered unresolved plans. If the final Prompt contains unresolved camera movement or lacks any of: start point, path, action, endpoint, narrative gain, cut point, inherited item, landing point, set `camera_plan_complete=false` and stop dispatching. The entire film must cover at least three of these cinematographic functions: establishment/reveal, action follow, evidence approach, scale release, and determine to use 2–3 types of match cuts, shape matches, foreground occlusion, or sound bridges.

## 11. Continuity and Final Check

The final Prompt states necessary boundaries only once: maintain consistency in character identity, era, world laws, primary materials, color palette, font roles, accurate text, motion motifs, and music timbre; exclude case-specific names, real-world IPs, out-of-whitelist text, garbled characters, logos, watermarks, source-less particles, and acausal transitions from entering the frame.

One-time pre-dispatch check:

- Is `TRAILER_FLOW_STATE` set to `ready_to_dispatch`, with three confirmations and two compilation checks all true?
- When reference images exist, is Gate 3 executed word-for-word? Default mode locks only character/clothing/tone, with original image environment occupying one scene and diverging into at least two new locations; strict mode is explicitly chosen by the user; custom mode aligns with the user whitelist?
- Is `OUTPUT_MODE` accurate, and does the trailer have a causally confirmed story approved by the user?
- Is bilingual Chinese-English or pure English (as chosen by the user) consistently used for all text throughout?
- Does text strictly match `TEXT_CONTENT_MODE`, with each character/director card having main and subtitle titles, and no new words outside approved drafts?
- Are primary calibration, master, and style references consistent, without genre terms overriding media routing?
- Is film narrative based on complete performance and meaningful scene changes? Do the other three routes have at least 5 distinguishable scenes/scales/layouts? Are there 4–6 primary effects and 8–14 supporting effects?
- Does every primary effect, camera move, and transition add new information with visible causality?
- Are 2–3 types of transitions implemented within the same camera movement compilation process, with at least two cross-shot transitions fully written out including visible source, cut point, inherited item, and new landing point? Changes only in shot size, continuing to walk, or continuing eye contact within the same background do not count?
- Is TYPE PROGRAM fully expanded with per-card mapping, three-scale tiers, color scripts, graphic components, spatial binding, and motion cues? Does AE include at least three dynamic typography processes, and does collage retain materials and mixed text?
- Does each shot have only one determined camera move, with complete start point, path, foreground, action, endpoint, narrative gain, and transition landing point?
- Is music a complete 15-second short piece, with motif at opening, progression in middle, climax at end, and clear resolution at closing, with BGM audible?
- Are there no long shots without information growth, fully cut in the first half, or only long titles in the second half? In film narrative, do longer continuous shots always feature action, relationship, composition, or spatial change?
- Is all accurate text character-for-character consistent, with no homophonic misspellings, erroneous translations, or accidental third languages?
- Are character counts limited to two maximum checks and fall within 5000–7000? Is the displayed string identical to the executed string?
