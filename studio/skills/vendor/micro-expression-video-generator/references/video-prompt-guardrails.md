# Video Prompt Guardrails — micro-expression performance to video

Use this file whenever a confirmed performance prompt pack is converted into a video-generation prompt. These guardrails prevent common drift: unwanted cuts, accidental smiles, overacting, identity drift, and emotion polarity changes.

## 1. Shot-continuity lock

For subtle micro-expression videos from a still image, default to a single continuous shot. However, shot changes are allowed when the user explicitly requests camera changes, multiple shots, a scene transition, a reaction cut, or when the creative task clearly requires camera movement or shot variation to express the performance.

Default single-shot wording:

- Default: single-shot throughout, one continuous take.
- Default: no cuts, no changes in shot size, no transitions, no reverse angles inserted, and no camera position changes.
- Default: maintain the original close-up composition; only allow facial expressions, eye contact, breathing, head/neck movement, and necessary slight body movements.

Override rule:

- If the user explicitly requests camera changes, camera movement, cuts, reverse angles, transitions, or multiple shots, or if the task itself clearly requires camera changes to convey performance expression, design camera changes accordingly.
- When camera changes occur, must specify new information for each shot: new emotional stage, new gaze relationships, new body reactions, new spatial relationships, or new narrative feedback.
- Do not cut shots merely to fill time; camera changes must serve the performance.

When using one shot, do not write `Shot 1 / Shot 2 / Shot 3`; write time beats inside the same shot: initial state → micro-expression leak → suppression → resolution. When using multiple shots, clearly state why each shot change is needed for the performance.

## 2. Emotion polarity lock

Before generating video, identify the target emotional polarity and protect it.

Examples:

- Heartbreak but calm = grief + composure + numb clarity. It is not relief, not forgiveness, not gentle happiness, not a bittersweet smile.
- Unrequited love = longing + restraint. It is not flirtation or shy sweetness unless requested.
- Pretending to be calm = anxiety or sadness behind control. It is not confidence.
- Collapsing while smiling = smile as a failing mask. The smile must break or become unstable; it is not warm joy.

If the target contains grief, breakup, loss, betrayal, regret, numbness, or restraint, never let the ending drift into warmth, relief, or smiling unless the user explicitly asks.

## 3. Mouth-corner safety rules

Mouth wording is high-risk because video models often convert ambiguous mouth-corner language into smiling.

Avoid these phrases for grief/restraint unless the user wants a smile:

- Chin held steady
- Gentle
- Dignified smile
- Bitter smile
- Faint smile
- Polite smile
- Relief
- Corners of the mouth slightly raised
- smile, slight smile, gentle smile, soft smile, bittersweet smile

Safer replacements:

- Lip line remains straight
- Corners of the mouth do not rise
- Corners of the mouth neither smile nor droop noticeably
- Perioral muscles slightly tighten then return to neutral
- One side of the jaw gently tensed
- Lips remain closed with only very slight pressure changes

For loss/grief prompts, explicitly state: `Corners of the mouth must not rise throughout; no smiling, bitter smiles, relieved smiles, or polite smiles should appear.`

## 4. Micro-expression timing structure

For subtle acting, use four beats inside one shot:

1. **Baseline** — preserve source image expression and framing.
2. **Leakage** — one very brief visible cue: delayed blink, eyelid heaviness, gaze defocus, swallow, breath catch, jaw tension.
3. **Recovery** — the character suppresses the cue: brow smooths, lips return to neutral, breath becomes shallow.
4. **After-state** — the face returns to neutral but feels changed: quieter, emptier, more distant, more guarded.

The after-state must be consistent with the emotion. For breakup/grief: quieter and more hollow, not warmer.

## 5. Negative guidance discipline

Use negative guidance only for real risks, but include it when converting to video because models tend to exaggerate acting.

For restrained breakup prompts, include:

- No crying, no tears, no furrowed brows, no open mouth, no smiling.
- No cuts, no transitions, no changes to face shape, hairstyle, clothing, or background.
- No obvious dramatic actions, no collapsing by lowering the head, no shaking the head.

## 6. Pre-generation self-check

Before calling a video model, check:

- Did I accidentally write multiple numbered shots when the user wants one continuous micro-expression?
- Did I include words that can be interpreted as smiling?
- Does the final beat preserve the intended emotion, or did it drift into relief/softness?
- Did I preserve source image identity, framing, posture, clothing, and background?
- Are the visible cues small enough for the chosen intensity level?
- Did I ask for duration and aspect ratio if missing?

If any answer is unsafe, rewrite the video prompt before generation.
