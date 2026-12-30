# Stylized Music and Sound Direction Library | H3 15-Second Execution Rules

Read this when the final video needs to preserve original audio, use user-uploaded audio, or when the user wants music that matches the packaging style. The music here is not a theoretical description but rather "sound material + rhythm nodes + font/camera response" rules for H3.

## 1. Determine Music Mode First; Do Not Add Default Mandatory Questions

```text
MUSIC_MODE = preserve_original_audio | style_generated_instrumental | use_uploaded_audio_as_rhythm_reference | no_music
```

- Uploaded video and user has not requested a music change: `preserve_original_audio`; prioritize original dialogue, ambient sound, and editing rhythm.
- Uploaded video with explicit request to "add background music": `style_generated_instrumental`; keep dialogue and key actions clear; music serves only as non-narrative bed.
- Uploaded audio used as reference: `use_uploaded_audio_as_rhythm_reference`; read only BPM, beat points, accents, pauses, and energy curves; do not unauthorizedly copy lyrics or melodies.
- Image/text-only generation with no audio material from user: default to `style_generated_instrumental`; generate short instrumental bed without lyrics or brand slogans. Use `no_music` when the user says not to include music.
- Images of products, people, logos, or scenes that are staged or AI-reconstructed belong to newly generated videos; do not write `Audio: N/A`; default to generating instrumental based on confirmed style generator and let cues drive font characters, graphic carriers, and composition states.
- Talking-head style: default to preserving original audio without adding music by default; however, default to generating 3–5 restrained tactile sound effects scattered throughout to serve large-point-of-view text, material cards, slight push-ins, and layout swaps. Disable only when the user explicitly says "do not add new sound effects"; all new sounds must yield during speech.

## 1A. Simple Categorization

Categorize all music into four types based on auditory feel within this single reference:

- Hook Opening Type: Provide a memorable point in the first 0.0–1.5 seconds to establish "a beginning." Suitable for titles, first-eye main visuals, first subtitle line, or first placement.
- Groove Progression Type: Maintain clear groove from 1.5–10 seconds to drive "the middle forward." Suitable for repeated font appearances, layout swaps, subtle camera movements, and material switches.
- Landing Closure Type: Must resolve cleanly by 13.5–15 seconds to establish "an ending." The final beat must have a landing, impact point, or finishing feel; do not simply stop hard on the same groove.
- Dialogue/White-Space Type: Prioritize dialogue/subtitles; music provides only short sound effects on accents, cards, slight push-ins, and final endings to avoid letting music overpower the entire clip.

Simple Correspondence:

- Fresh Cute Style: Hook Opening + Light Progression + Soft Landing
- Tech Particle Style: Scan Opening + Precise Progression + Clean Landing
- Cool Art Style: Refraction Opening + Event Progression + Dark Scene Landing
- Dark Film Glitch Style: Low-Frequency Pressure Opening + Hard-Cut Glitch Progression + Cover Landing
- Poster Large-Text Collage Style: Paper Strip Opening + Layout Progression + Paper Texture Landing
- Talking Head Packaging Style: White-Space Opening + Voice Progression + Light Touch Landing

## 2. Unified 15-Second Music Timeline

All styles must follow this rule first, then apply style-specific sounds:

```text
0.0–1.5s  HEAD / establish the stage and product; sparse sound, one clear hook, no full-impact hit.
1.5–5.0s  BODY 1 / one clear pulse or texture entry triggers the first Hero or camera move.
5.0–10.0s BODY 2 / one contrast or layer change supports the second angle, macro or Keyword.
10.0–13.5s PEAK / strongest but short accent aligns with the main readable Hero; leave a readable hold.
13.5–15.0s TAIL / final landing or final landing；remove extra layers, let the final product and exact text settle; no advertising sting.
```

Bind each major text event to only one music trigger point: `beat/downbeat/impact/texture swell/speech stress/gesture contact`. Do not make every letter jump with every drum beat. When no reliable music beat points exist, trigger based on action or explicit time points.

Write music as `COMPOSITION CUE SCORE`, not just a BPM:

```text
COMPOSITION CUE SCORE:
- cue 1 / establish: [time]; establish subject, Display A skeleton, and first Carrier.
- cue 2 / takeover: [time]; trigger first full-screen Hero or color field takeover.
- cue 3 / space change: [time]; trigger subject/text foreground-background swap, panel expansion, or camera passing through text cavities.
- cue 4 / contrast: [time]; Display B or second color state takeover.
- cue 5 / resolve: [time]; layers recover; Display A/subject coexist stably.
```

Typically write 4–6 cues for 13–15 seconds and 2–3 cues for 6–8 seconds. One cue can allow Hero, Carrier, and lighting to land synchronously as a group, but only one strongest sound transient should exist. The final cue must correspond to landing / final landing, not continue stacking new layers.

## 3. Style-Specific Music Recipes

### Fresh Cute Style | Fresh Cute

```text
Music profile: light 4/4 instrumental, 100–118 BPM, soft marimba or plucked mallet, muted hand clap, small bell sparkle, warm rounded bass, no lyrics.
Energy: low at intro → gentle lift at first Hero → one buoyant accent → soft release.
Cues: soft pluck establishes Display A and the rounded frame; one rounded clap triggers a full-frame Hero/color-state takeover; a short mallet run lets Display B/doodles become the next panel; tiny bell only when dots/starbursts touch the exact word; final warm bass note settles the type cast.
Mix: keep transient accents short; no dense hi-hats, no aggressive sidechain, no childish vocal syllables.
```

Music and visuals: Product landing on stand/light float corresponds to one soft low-frequency; dot or sticker rebound corresponds to one short beat; at the end, let melody tail notes and text recover together. Recommend using `softbox sweep + sticker pop`; do not stack multiple sound effects.

### Tech Particle Style | Tech Particle

```text
Music profile: precise 4/4 electronic instrumental, 110–128 BPM, tight kick, controlled sub pulse, short metallic tick, granular noise sweep, one cold synth tone, no lyrics.
Energy: restrained pulse at intro → denser pulse during orbit → one clean impact for particle convergence → immediate decay.
Cues: rim scan establishes the spatial plane; particle convergence hits one downbeat; a short high-frequency tick switches solid Display A to outline Display B; one cold impact opens the type/frame portal; all particles return before the resolve cue.
Mix: preserve product detail and dialogue; avoid continuous glitch noise, fake HUD beeps and wall-to-wall distortion.
```

Music and visuals: Cold cyan rim light scanning real parts triggers a short tick; when particles coalesce into Hero, provide only one clean impact; do not pair every particle with a sound.

### Cool Art Style | Cool Art

```text
Music profile: fused editorial electronic, 112–124 BPM, filtered air, restrained foil/plastic flex, thin glass tick, clean dry beat, muted sub, one tile-click cluster, one metallic tape snap, one deep 3D block hit, one narrow scan zap and one dry fracture crack, no lyrics or chanting.
Energy: sparse refractive establish → clean rhythmic subject/type interaction → dense event impact → brief silence and dark scan climax → low sub/glass release.
Cues: 0.0–2.6 foil flex + glass tick reveals the fold/card; 2.6–6.0 clean beat + tile clicks merges the mosaic and curves Display B; 6.0–9.2 tape snap + one block hit folds type into the event poster; 9.2–12.1 brief silence → scan zap → fracture crack triggers the dark scan response; 12.1–15.0 sub tail + glass settle locks the fused poster.
Mix: play these cues sequentially, never simultaneously; every transient belongs to one visible fold, tile, type block, scan line or subject contact. No continuous glitch bed, wall-to-wall distortion, crowd chant, trailer boom or generic cinematic riser.
```

Music and visuals: Sound follows the same "crease → grid → text block → scan → final" chain; Hero must be fully readable first; before sound transients end, all glitches, refractions, and pixel misalignments return to stability.

### Dark Pop Glitch Style | Dark Pop Glitch

```text
Music profile: dark-pop / cyber-grunge instrumental, 78–96 BPM half-time or 120–144 BPM trap feel, deep descending synth, distorted 808, tape hiss, close breath, film projector rattle, dry industrial metal hit, short reverse inhale, narrow scan zap, one exposure-flash hit, no lyrics except user-confirmed spoken line.
Energy: still pressure → first heavy scan tear → zine hard-cut attack → one red sub impact → empty low-frequency aftershock and cover landing.
Cues: 0.0–3.0 low synth descent + tape hiss establishes the still frame and readable wordmark; 3.0–6.0 distorted 808 + scan zap triggers one 2–4-frame tear and restores; 6.0–10.0 dry metal hit + film rattle supports 2–4-frame inserts; 10.0–13.0 strongest sub impact + exposure flash triggers red particle/registration shock; 13.0–15.0 music drops out to sub tail, then one dry camera/flash hit locks the magazine cover.
Mix: keep every glitch sound short and tied to a visible cut, scan, offset, particle burst or cover lock. No continuous glitch bed, EDM riser, crowd chant, trailer boom, neon synth arpeggio or random stutter.
```

Music and visuals: Glitch sounds are not atmospheric beds but "triggers." Each scan zap, 808, metal impact, or flash hit corresponds to a clear visual event; when the event ends, subject, logo/text mark, and main title recover clarity. If preserving original video audio, add new sounds only at low levels on the packaging layer.

### Poster Collage Style | Poster Collage

```text
Music profile: tactile 4/4 instrumental, 90–108 BPM, dry drum break, muted bass, paper rustle, typewriter or print-click texture, one brass/wood hit, no lyrics.
Energy: measured tabletop rhythm → layered print accents → one strong collage snap → quiet paper release.
Cues: paper strip/panel assembly follows a short drum fill; full-frame Display A landing makes one dry thump; a small brush/brass hit introduces Display B; registration shift uses a tiny click; one panel expands on the strongest collage snap; final paper/frame retracts on the last bar.
Mix: keep paper and print textures local and quiet; avoid cinematic orchestra, generic riser and continuous vinyl crackle.
```

Music and visuals: When paper strips slide out from existing paper seams, use a short drum fill; offset registration uses only one click; when tearing paper edges, let paper friction sounds fade naturally. Music must not turn the product into a flat illustration.

### Talking Head Style | Talking Head

```text
Music profile: no new music by default. If the user explicitly asks for music, use an optional low-density instrumental bed at 80–100 BPM with soft pad or muted pluck, no competing melody, no lyrics and no vocal chops.
Sound palette: choose 3–5 total cues from soft tick / paper flick / muted thump / air swipe / restrained UI click. Keep every transient short, tactile and quieter than speech.
Energy: stable under the voice; one accent only at a real spoken stress, card arrival, editorial punch-in, layout swap, mini-head corner inset or visible gesture; leave clean breathing gaps.
Cues: each of the two or more Keyword Heroes must have one audible muted thump/click 0.05–0.12s before the speech stress; Evidence Card must have one paper flick or restrained UI click; the mini-head corner inset may use one short air swipe or soft tick; 2%–3% punch-in may use one short air swipe; frame/divider settle may use one soft tick. Write the exact event→time→cue map and do not score every word.
Mix: dialogue and original room tone stay in front; duck all non-diegetic sound under important words, preserve the original voice character, and do not add an advertising sting.
```

If locking original clip: do not change original music or dialogue; only add 3–5 low-level short sound effects on the packaging layer. If secondary creation but preserving original audio: add new music only lightly as bed in blank segments. Subtitles, large-point-of-view text, cards, slight push-ins, and layout swaps must be driven by real voice time points, not forcibly cut by music. When user explicitly says not to add new sound effects, do not add any non-original transient sounds.

## 4. Executable Mapping from Sound to Font/Camera

```text
MUSIC_CUE_MAP:
- cue_source: [downbeat / snare / impact / texture swell / speech stress / gesture contact]
- time: [exact time]
- camera_response: [one camera change or preserve original camera]
- product_response: [one visible product/light response or N/A]
- type_response: [entry, scale, slice, stroke, or scan of Display A/B/Utility/Marks combinations]
- carrier_response: [entry or takeover of frame/panel/strip/grid/color field]
- reset: [exact time or musical decay where all extra layers settle]
```

Correct Example:

```text
At 3.6s, one dry kick lands with the product's 3/4 turn. The Hero "[TEXT]" is already fully readable; compress its width by 10% once, hold the complete spelling, then restore by 4.2s. The kick tail fades; no second type event starts.
```

Error Example:

- "Compose a highly energetic musical track, causing all text to explode in rhythm."
- "Randomly add drum beats, sound effects, and electronic noise."
- "Assign a unique sound to each particle."

## 5. Final Prompt Music Block

```text
MUSIC / AUDIO:
Mode: [preserve_original_audio / style_generated_instrumental / use_uploaded_audio_as_rhythm_reference / no_music].
Profile: [style-specific BPM range, meter, instruments/textures, energy curve, no lyrics].
15-second cues: 0.0–1.5 [intro]; 1.5–5.0 [first cue]; 5.0–10.0 [second cue]; 10.0–13.5 [Hero cue]; 13.5–15.0 [release].
Sync: bind each major type/camera event to one cue_source and exact time. Keep dialogue, room tone and product detail audible. No invented lyrics, brand sting, CTA or random sound effects.
```

Under `Mode=preserve_original_audio`, append: `Editorial SFX MAP: [exact time] → [Keyword Hero / Evidence Card / editorial punch-in / layout swap] → [soft tick / paper flick / muted thump / air swipe / restrained UI click] → [dialogue ducking and recovery]`. Include 3–5 audible low-level short sound effects throughout the entire video, with two corresponding to different Keyword Heroes and one to an Evidence Card; dialogue must exceed each cue by a clear mixing layer, without word-by-word sound effects.

If there is no music or if the user explicitly does not need it, write: `MUSIC_MODE=no_music. Non-diegetic music: N/A. Do not add background music.`
