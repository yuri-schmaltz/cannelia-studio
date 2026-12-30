# Retro Collage Music Execution

Music is upstream for shots, character actions, and text motion graphics, not a last-minute addition of "atmospheric music." The 15 seconds must feel like a highly complete micro-song: it needs an opening identity, continuous vocal content, a memorable Hook, at least one flow or arrangement change, Hook return, and a clear ending. If music information is missing, only let the user choose "Original Song / Instrumental BGM / Upload Reference Music"; after selection, do not confirm lyrics, Hooks, or on-screen words again.

If the user chooses an original song but does not specify a genre, default to **K-pop hip-hop / K-hip-hop / trap-rap performance track**, giving clear rap progression and melodic Hooks for retro collage, high-fashion character performances, and large typography. If the user explicitly specifies dark-pop, post-punk, boom-bap, or another direction, follow the user's choice while still maintaining the complete 15-second song structure. Do not write "imitate a real artist"; only describe rhythm, melody, vocal timbre, arrangement, and performance characteristics.

## 15-Second Eight-Bar Structure

Default to 4/4 time at 128 BPM; eight bars equal approximately 15 seconds. K-pop hip-hop defaults to a 128 BPM double-time grid / 64 BPM half-time body feel, allowing for quick cuts while preserving rap landing points. Write the following timeline into `Music Prompt` and bind each segment to shots, actions, and fonts:

1. **Bar 1｜0.0–1.875s｜Intro tag**: Establish identity using a producer-style vocal tag, breath sounds, short samples, or a 4–6 note main motif; do not fill the low end immediately.
2. **Bars 2–3｜1.875–5.625s｜Rap A**: Two consecutive rap lyrics; one uses a tight straight-sixteenth pocket, the other switches to syncopation or triplet cadence; the two lines must be semantically connected, not isolated slogans.
3. **Bar 4｜5.625–7.5s｜Pre-hook lift**: Reduce the 808 or kick; use an ascending melody, harmonic lift, off-beat clap, or half-bar pause to push the rap toward the Hook.
4. **Bars 5–6｜7.5–11.25s｜Melodic / chant Hook**: Two short Hook lines with a question-and-answer relationship, clear intervals, and layered vocals; the second line must respond to the first, not just mechanically repeat the same line.
5. **Bar 7｜11.25–13.125s｜Beat switch / response**: Change only one key pivot point, such as removing the kick, switching the 808 rhythm, briefly halving the tempo, or adding crowd response; keep it within the same song without suddenly switching to an unrelated genre.
6. **Bar 8｜13.125–15.0s｜Final Hook tag**: Return the Hook keywords, main motif, character actions, and final word on the beat; end cleanly with a bass hit, short vocal tail, tape stop, or hard cut—no fading out or hanging loops.

Shots can cut twice within a single bar, but must not break these six musical functions. If the user's music is clearly not at 128 BPM, recalculate segments based on the real BPM; do not fake the beat to fit a template.

## K-pop Hip-Hop / Rap Arrangement Skeleton

- **Groove**: Default to 128 BPM double-time / 64 BPM half-time; alternatively, choose a 94–108 BPM boom-bap pocket or 136–148 BPM modern trap grid based on the vibe. Do not fix all projects to the same BPM.
- **Drums**: Short and heavy kicks leave space for vocals; in half-time, the main snare/clap lands on beat three, optionally with very light ghost claps; hi-hats base on 1/8 or 1/16 notes, using 1/32 rolls only at phrase ends, transitions, or before ad-libs—no continuous rolling.
- **808 / bass**: Use 3–4 root notes to form an audible low-end progression; include at least one short slide or octave response; interleave kick and 808 so the bass doesn't cover the lyrics.
- **Main motif**: A 4–6 note, hummable, rising-and-falling question-and-answer motive; prioritize minor pentatonic or natural minor scales, using a semitone approach note before the Hook to create K-pop-style tension. The first line jumps up, the second line answers by descending and resolving to the tonic or fifth; do not write random notes without direction.
- **Section contrast**: Rap sections maintain negative space with low bass and dry drums; pre-hook removes a low-frequency layer and raises the melody; Hook adds harmony, width, and percussion layers; beat switch replaces only one rhythmic pivot; final Hook recovers the main motif.
- **Sound palette**: Choose 2–3 from short brass stabs, metallic plucks, distorted electric pianos, sliced vocals, tape reversal, or copier-style percussion; do not stack all sounds at once. The sound must be sharp, fashionable, and performable—avoid cheap EDM presets or melody-less noise walls.

## Rap Flow and Lyrics

For original rap / K-pop hip-hop, default to writing **5–7 lines of actually performable lyrics**, not just two or three screen slogans. Suggested format:

```text
Rap A1: "[8–12 audible syllables, establishing character/conflict]"
Rap A2: "[8–12 audible syllables, semantically advancing and rhyming internally or with the end of A1]"
Pre-hook: "[4–7 syllables, ascending or leaving suspense]"
Hook 1: "[3–6 syllables, strongest memory words]"
Hook 2: "[3–6 syllables, answering Hook 1]"
Response / ad-lib: "[2–5 syllables, optional]"
Final tag: "[3–6 syllables, recovering the main Hook]"
```

Rap A1 and A2 must be a continuous thought from the same passage and include at least one internal rhyme and one end rhyme; prioritize strong consonants, clear vowels, and natural English word order—do not generate meaningless short phrases just for rhymes. A1's stress can align near the downbeat, while A2 should advance before the snare or cross the bar line at least once to create push-pull. The two rap lines must switch cadence at least once: straight sixteenth → triplet, short-short-long → long-short-short, or dense syllables → half-bar pause. Keep a very short breath at phrase ends; do not stuff all syllables into a machine-gun delivery.

Lyric quantity and on-screen text are different: singing/rapping can have 5–7 lines, but the visuals should extract only 3–6 of the most visually valuable English phrases from the lyrics and plot. Do not turn all lyrics into subtitles word-for-word.

## Hard Rules for Hooks and Catchy Melodies

- Hook uses "main line + response line"; the two short lines have different rhythmic contours but share a core interval or keyword.
- The main melody must have a clear highest note, direction, and landing point; do not just repeat on the same pitch or change notes randomly on every beat.
- Rap focuses on rhythm; pre-hook expands the vocal range; Hook enters chant-singing or melodic rap; these three sections must be audible as distinct character changes.
- Final Hook adds a low-octave double, third/fifth harmony, or short left/right channel ad-libs, but the lead singer remains central and is not covered by harmonies.
- Mixing keeps vocals forward, consonants clear, and space short and dry; rap uses a mono main track with few rhyme-word doubles, while Hook expands width. Low frequencies must not cover consonants corresponding to lip movements.

## Other Musical Routes

- **Dark-pop / Cyber-grunge**: 116–124 BPM; minor or Dorian tonality, distorted but singable motifs, dry kick and wide-but-not-excessive bass; still arrange rap-like rhythmic verses or continuous lyric phrases, add low-octave and harmony to the Hook, and half-tempo drop in the middle.
- **Boom-bap / Underground Rap**: 94–108 BPM; swing set lightly, not loose; kick/snare leave headroom for point accents; sample slices and bass line form question-and-answer; the two verse flows cannot be rhythmically identical.
- **Post-punk / Breakbeat**: 124–132 BPM; dry drums, monophonic bass, short guitar or metallic motifs, off-beat syncopation and one drum fill; vocals can be cool declarations but still need continuous sentences and a memorable refrain.
- **Instrumental BGM**: Clearly write `instrumental only, no vocals, no lyrics`; still require a 4–6 note main motif, low root notes, drum layering, one middle-section change, instrumental Hook equivalent, and final landing—no single loop from start to finish.

## Gender, Vocal Timbre, and Performance

Vocal timbre must follow character references: clearly male protagonists use `male / masculine timbre`, clearly female protagonists use `female / feminine timbre`, multiple characters are assigned by actual role, and only use `neutral timbre` if the gender cannot be determined. Do not default male characters to female vocals, nor switch vocal timbre without reason in the middle of 15 seconds.

Specify vocal delivery: deep/bright, close/externalized, relaxed/aggressive, articulation position, breath, and ad-lib style. Rap is not "reading words standing still": mouth shape, jaw, shoulders, gestures, steps, turns, and sudden stops must sync with syllable stress, rhyme words, snare, 808, and breath gaps.

## Mapping Music to Visuals

- intro tag / motif → first shot establishes character and main typography family; Rap A stress → character active motion and short hard cuts; cadence switch → change shot distance, direction, or split-screen structure.
- pre-hook lift → character suddenly stills, camera hovers, or text becomes clear again; Hook 1/2 → Hero-type main line/response lines press the screen sequentially; beat switch → scene, shot scale, and layout change simultaneously.
- kick/808 → steps, landing, shoulder/back turn, wide-angle push-in, or vertical stretch of typography; snare/clap → text enlargement, overlay alignment, shoulder press-down, or white-flash hard cut.
- hi-hat roll → slight edge vibration on text, frame skips, and character fragmentation; rhyme word double → same-word Print plate layering; final tag → final word presses screen and hard cuts.

## Failure Modes

Rewrite and resubmit the order if any of the following conditions occur: only 2–4 isolated slogans; rap lacks continuous semantics, internal rhymes/end rhymes, or cadence variation; Hook lacks Q&A structure, highest note, and landing point; main melody repeats the same pitch throughout; drum kit remains unchanged from start to finish; 808 bass sustains only a single root note; K-pop is described merely as "high-production value, very catchy" without sectional contrast; vocal gender does not match the character; lyrics are so dense that there's no room for breathing; ending fades out, hangs unresolved, or is abruptly cut off.

## Source References

- [Sound On Sound — How To Make It In K-Pop](https://www.soundonsound.com/techniques/how-make-it-k-pop): Industry producers emphasize more sections, more Hooks, restructured sections, rapid melodic rhythms, and unconventional/half-step melodic design.
- [Berklee — BTS and Beyond: What K-Pop Does Differently](https://www.berklee.edu/global-initiatives/news/bts-and-beyond-what-k-pop-does-differently): K-pop is a fusion of multiple genres, incorporating K-hip-hop, K-R&B, high-density Hooks, performance, and synchronized visual elements.
- [Kyle Adams — On the Metrical Techniques of Flow in Rap Music](https://doi.org/10.30535/mto.15.5.1): Key aspects of rap flow include stressed syllables, rhyming syllables, and the placement of syntax within time signatures, along with how these parameters create new rhythmic layers.
