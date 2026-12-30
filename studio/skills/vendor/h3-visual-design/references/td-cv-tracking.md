# TD / CV Tracking Performance

Turn "AI's View of the World" (visualization results from computer vision detection/tracking) into short videos.

---

## When to Use

When users want to create **TD-style / dynamic tracking / CV debugging style / "AI's View of the World"** videos.

**Typical Phrasing**: Make a TD tracking video, dynamic tracking, AI's View of the World, CV visualization, TD lab style, like the sample in the repo.

---

## Workflow

### 1. Collect 3 Questions (independent items, one call)

When drafting the production plan, determine missing items based on Q1 → Q2 → Q3; merge matched items into a single confirmation card flow, but each item remains an independent question and cannot be combined into one question:

- Information not explicitly provided by the user must be asked about; do not silently fill in default values based on the platform, attachments, or recommendations.
- Items already explicitly provided by the user should not be asked again; only submit questions that are still missing.
- For each question, place the recommended option first, but "recommended" does not mean default; continuation requires user selection.

#### Q1 — Aspect Ratio & Duration

**Question**: Please select the video aspect ratio and duration.

- A. **9:16 / 10s (Recommended)** — Suitable for vertical short videos
- B. **16:9 / 15s** — Suitable for horizontal and wide-screen platforms
- C. **1:1 / 10s** — Suitable for square frames

Users can customize other combinations. If only one of aspect ratio or duration is specified, retain the given value and continue asking about the other; do not auto-fill.

#### Q2 — Material/Style Provision Method

**Question**: Which method will be used to provide materials/style this time?

- A. **Direct Generation (Recommended)**
  → AI generates the video directly using baseline style; you only need to describe the scene.
- B. **Upload Style Reference Images**
  → You provide images or videos as style references; AI generates new videos referencing their visual direction. Reference materials are used only for style guidance and not as video footage, overlays, or audio tracks.
- C. **Try Describing**
  → You write: scene + style + color.
  Example:
  - A dancer + post-apocalyptic wasteland + red box
  - Flock of birds + black and white + pure blue box + HUD
  - Hand close-up + cyberpunk + green box + center crosshair

**Ordinary Conversation Supplement After Choosing C**:

- **Whether to follow up depends solely on the custom input under C; do not use the original input from when the user initiated the task for this judgment.**
- If C's custom input contains style terms or visual directions (e.g., post-apocalyptic wasteland, cyberpunk, black and white, vintage film, minimalist, low saturation, neon, HUD, etc.), continue directly without further questioning.
- If C's custom input is empty, or contains only subject, scene, or action without style description, the Agent asks once in ordinary conversation: `What visual style do you want?`
- This message must be sent as an ordinary chat message; **do not call a confirmation card, do not pop up a Question card, and do not provide A/B/C options**.
- The ordinary conversation supplement asks at most once. If the user does not answer, skips, or fails to provide style in the next reply, continue using the default visual reference; do not ask again.
- This ordinary conversation supplement is not counted among the initial 3 Questions and does not change the card order of Q1 → Q2 → Q3.

If only image or video attachments are present without explicit indication of their purpose, do not silently treat them as B; still ask to confirm.

#### Q3 — Rhythm Mode

**Question**: Please select the video shot rhythm mode.

- A. **Single Continuous Shot (Recommended)** — Outputs only one complete final video; maintains a single continuous shot throughout without active cuts
- B. **Multi-Shot Editing** — Still outputs only one complete final video; clear shot transitions occur within the selected total duration. Here, "multi-shot" indicates cut editing within a single final piece, **not** generating multiple videos separately and splicing them; no fixed number of cuts, segment durations, or timestamps are specified

### 2. Determine Subject Type

| Screen Subject | Tracking Strategy |
|---|---|
| Single Plant/Animal | Overall Outer Contour |
| Body Part Close-up (Hand/Foot/Joint) | Local Detailed |
| Face | Facial Landmarks (Eyes/Nose/Mouth/Contour) |
| **Group** (Crowd/Flock of Birds/Fish/School of Animals) | **Multi-Target Unified Tracking: Each Individual Locked and Followed as It Moves** |

### 3. Assemble Prompt

1. Take the baseline prompt below
2. Replace the "Subject Description Section" (the opening `[A single dancer in a black leotard ...]`) with the description expanded from the user's scene.
3. Replace the "Technical Parameters Section" (ending with `[Technical] 10 seconds, 9:16 vertical, ...`) with Q1's ratio/duration.
4. Q2 = A: Use the baseline prompt to expand the main description based on the user's scenario description.
5. Q2 = B: Read the visual direction (composition, color, lighting, texture, lens feel) from reference images or videos and use it as a style reference; ultimately, the video model generates a new video from scratch, not using the reference material's frames, actions, or audio tracks as underlying content.
6. Q2 = C: Determine whether to ask follow-up questions based on "Ordinary Conversation Supplement After Selecting C". When assembling the prompt, use the user's original input at the time of task initiation as the main body and scene foundation, then layer in C's custom input; if a style follow-up has occurred, also layer in the user's style response. If no style response is received, use the default visual reference while retaining the baseline prompt's tracking box, negative space, audio-visual synchronization, and hard negative rules.

**Main Description Expansion Rules**: Expand the scene description into a 1-2 sentence visualized description that must include "frame composition + camera angle + subject action". Q2 = A defines TD style via the baseline prompt; Q2 = B/C can incorporate reference or explicitly stated user style/color requirements into the prompt, but cannot override baseline hard rules.

### 3.1 Underlying Visual Reference for Generated Frames

Read [td-visual-attributes.md](td-visual-attributes.md) and use it as the default visual processing reference for **underlying AI-generated frames**, not treating it as rules for the main subject, scene, or overlay:

- Default Application: Low saturation, warm/cool separation (cool shadows / warm highlights), medium-high contrast, lifted blacks while preserving highlight details, medium-to-high intensity film grain, cinematic single-point/side-back lighting, shallow depth of field, slight vignetting, and natural sharpness.
- Optional Application: Slight scratches, dust, fading, color casts, lens flare, light leaks, or highlight bloom; do not stack these into a screen full of flaws.
- Scope of Application: Process only the generated video's main frames, tone, texture, lighting, and lens look; do not add fill, coloring, or grain to border boxes, connecting lines, digital IDs, or local negative space masks.
- Priority: User explicitly stated scene/style/color requirements, as well as Q2 image/video style references, take priority; this reference only supplements unspecified frame attributes; the boxes, negative space, synchronization, and hard negative rules in this workflow always have the highest priority.
- Monochrome Exception: When users explicitly request black-and-white or monochrome underlying frames, disable this reference's color warm/cool separation and dominant hue, retaining only non-conflicting contrast, grain, lighting, depth of field, and vignetting; adhere to the "forced monochrome writing" style.

| User Input | Expanded Output |
|---|---|
| "Dancing Girl" | "A single dancer in a black leotard performs sharp contemporary dance moves in a minimalist concrete dance studio. The camera holds a steady medium shot; the dancer fills the center of the frame..." |
| "Seagulls Flying" | "A flock of dozens of seagulls flying dynamically against a pale overcast sky, shot from below on a windy coastline. The camera tracks the flock as it twists, expands, and contracts..." |
| "Tulip Blooming" | "A single tulip slowly opening and blooming in time-lapse, against a soft warm gradient background. The camera holds a steady close-up shot..." |
| "Hand Close-up" | "A hand reaches and grabs an object in close-up, fingers extending and curling. The camera holds a tight macro shot, shallow depth of field..." |
| "Crowd Overhead View" | "A crowd of people walking in a busy public square, shot from above in a high-angle perspective. The camera is static, the crowd moves organically..." |

### 4. Generation + Self-Check + Delivery

1. Use the video generation model to create a complete single video of the selected total duration in one go: maintain continuous action in a single shot for one-take sequences; multi-shot cuts should produce clear lens transitions within the same video file. Prohibit splitting segments into multiple independent videos; prohibit delivering multiple video files.
2. After generation, run the §Self-Check List only once. If all items pass → deliver a **single video** using the `<media>` tag and end.
3. If any item fails → **prohibit automatic regeneration**; use an independent confirmation card only once:
   - **Question**: Should we regenerate?
   - A. **Regenerate (Recommended)** — Generate a new version
   - B. **Do Not Regenerate** — Keep current result and end
4. Do not tell the user which item failed before or after issuing the Question card; do not show check conclusions, failure reasons, or improvement explanations; the card should only retain the short question above and the two options.
5. Only after the user explicitly selects A can the video model be called again for regeneration; do not regenerate if B is selected, the card is closed, no answer is given, or explicit confirmation is missing.
6. Each user confirmation authorizes only one regeneration. The new result is still checked once; if it still fails, the same Question must be asked again; prohibit continuously rerunning based on the previous confirmation.

---

## 5 Elements (Must Appear + Must Be Complete)

> Missing any one counts as a style deficiency; enter the "Should we regenerate?" confirmation workflow; prohibit automatic reruns.

| # | Element | Form |
|---|---|---|
| 1 | **Border Boxes** | Hollow squares, 1-2px stroke, **no fill**. On-screen **12-20 boxes**, maintaining four fixed size levels (large/medium/small/micro), with max/min area difference ≥32x; box positions and sizes rotate quickly on each reshoot.
| 2 | **Connecting Lines** | Thin straight lines, star/network structure, pulling between box corners/centers.
| 3 | **Digital IDs** | 4-digit numbers (or `[x, y]` coordinates), monospaced font, **randomly changing per frame**.
| 4 | **Color Inversion** | For small/micro boxes, perform **local rectangular mask compositing**: only invert RGB pixels within the mask; frames outside the mask (including inside large/medium boxes) must remain unchanged frame-by-frame; rotate negative space windows on each reshoot; do not have the same few boxes flashing throughout the entire video.
| 5 | **Audio-Visual Sync** | Visual rhythm follows the AI-generated audio track; negative space switches positive↔negative on each accent/bass drum hit; BGM uses instrumental music without lyrics.

### Hard Rules for Border Boxes

✅ **Hollow Square**: Only axis-aligned rectangles; **do not draw irregular shapes** like human outlines, pentagons, stars, etc.
✅ **Multiple Boxes Coexisting**: Within the same target range, always maintain **12-20** border boxes; stable frames must have no fewer than 12 boxes.
✅ **Four-Level Size Buckets**: Each stable frame simultaneously possesses four size levels, with fixed counts: **2-4 large boxes, 3-5 medium boxes, 3-5 small boxes, 4-6 micro boxes**, totaling 12-20; adjacent boxes cannot belong to the same size tier.
✅ **Sizes Must Be Distinct**: Referencing frame width, large boxes ≈15-25%, medium boxes ≈8-14%, small boxes ≈4-7%, micro boxes ≈1-3%; wide/flat or tall/narrow shapes are allowed, but micro boxes must be visibly smaller than small boxes to the naked eye.
✅ **Max Box Takes Only Partial Area**: Max box area must not exceed **1/4** of the visible subject bounding region; do not fully frame an entire person, head, or main subject.
✅ **Min Box Must Be Small Enough**: Micro box area must not exceed **1/32** of the max box area; each frame must have at least 4 micro boxes to create a clear pinhole/local sampling feel.
✅ **Reshoot Rotation**: Each perceptible reshoot triggers appearance, disappearance, position jump, or scaling of boxes; each rotation changes about 30%-50% of boxes, keeping the rest briefly following; do not repeat the same batch of boxes throughout the entire clip.
❌ **Strictly Prohibit Concentric Boxes**: No two boxes may share or approximately share a center point; each box's center must be distinctly offset and track different local areas. Small boxes can partially or fully fall inside large boxes as long as they are not concentric.
❌ **Prohibit Irregular Shapes**: Not human outlines, irregular polygons, five-pointed stars, etc.
❌ **Prohibit Solid Fill**: No filled color blocks inside boxes.
❌ **Prohibit Full-Coverage Boxes**: No box may cover or enclose a complete subject.

### Hard Rules for Color Inversion

- **Compositing Method**: First retain the complete AI-generated frame as the base layer, then copy the same frame; only replace pixels within rectangular masks of small/micro boxes with inverted pixels. Frames outside the mask (including inside large/medium boxes) must maintain the generated image every frame; do not flash, turn black, or turn white.
- **Pixel Definition**: Perform RGB channel inversion on each colored pixel within the mask: `R'=255-R, G'=255-G, B'=255-B`. Colored footage must retain the inverted colors (e.g., red becomes cyan, blue becomes yellow); do not force an entire frame or mask to black and white. For black-and-white footage, perform local black↔white inversion only within the corresponding small box.
- **Negative Window**: Treat the small box and micro-box as a small window, hole, or viewfinder floating over the subject. Through the window, see the negative version of the subject at the same position and moment; the subject's motion, outline, and texture must remain continuous and unchanged.
- **Boundary and Contrast**: The negative must be precisely cropped within the inner boundary of the small box and cannot cross the stroke or diffuse outward. Areas outside the box and non-inverted regions must remain normal positive color, forming a clear local positive/negative contrast.
- **Beat Switching**: Music accents or bass drum hits trigger a positive ↔ negative switch within the small box mask; each accent triggers one switch. Visual changes occur naturally with the music, without using fixed BPM or fixed second intervals.
- **Window Rotation**: Do not let a fixed few small boxes/micro-boxes flash negative throughout the entire video. Retain multiple available small boxes and rotate different positions, sizes, and box identities between consecutive beats, allowing the negative window to continuously change within a single video; each selected window still switches only at its corresponding beat.
- **Key Visual Effect**: The image must look like "seeing the negative version of the same subject through several small windows," rather than full-screen black-and-white flashing, global negative, exposure flickering, or color blocks overlaid on the subject.

### BGM and Audio-Visual Sync Rules

- **All Q2 Methods Generate New Video and Audio Tracks**: Determine the BGM's genre, timbre, instruments, BPM, and rhythmic density based on the scene, mood, subject action, style, color, and rhythm pattern specified in the user prompt; prioritize explicit music requirements from the user.
- **Do Not Hardcode Music Parameters**: Do not default to electronic music, fixed kick, `120 BPM`, a beat every `0.5s`, or any uniform rhythmic template.
- **No Vocals or Lyrics**: Generated BGM must be instrumental only; singing, recitation, or recognizable lyrics are prohibited.
- **Sync Requirements**: The audio track is generated in sync with the video model and visuals. The appearance, jumping, scaling of boxes, and small-box negative switches follow the music's beat; the negative flips positive↔negative at each perceivable accent/bass drum hit and does not flash independently at non-accent positions.

### Prohibited Elements (HARD NEGATIVES)

- ❌ **Solid color blocks** smeared over the subject
- ❌ **Drifting text** (e.g., English subtitles like `Hah, c'mon`)
- ❌ **Logo / Watermark / Corner badge**
- ❌ **Global black-and-white / Global desaturation / Global negative**
- ❌ **Full-screen black↔white flashing, full-screen exposure flash, full-screen color pulse, or strobe**
- ❌ **Converting colored footage entirely to black-and-white to simulate negative**
- ❌ **Negative appearing inside large or medium boxes**
- ❌ **Impersonating photographic negative using solid color blocks, monochromatic coloring, or semi-transparent masks**
- ❌ **Negative crossing the small box's inner boundary or diffusing outside the box**
- ❌ **Fewer than 12 boxes total**, or missing any size tier (large/medium/small/micro)
- ❌ **All boxes clustered at similar sizes**, or lacking at least 4 micro-boxes clearly visible to the naked eye
- ❌ **Full-body box / Full-subject box / Full-head box**
- ❌ **Concentric boxes / Approximately concentric boxes** (sharing a center or having visually too-close centers is prohibited; nested boxes with clearly offset centers are allowed)
- ❌ **Same-size boxes** ("all the same size"——there must be obvious size differences)
- ❌ **Static digital ID** (must change every frame)
- ❌ **Human silhouette-shaped / irregular BBox**

---

## Self-Check List

After video rendering, **verify each item only once**. Any failure is considered a generation failure; do not automatically rerun. Instead, initiate a "Should we regenerate?" Question under §Generation + Self-Check + Delivery and wait for explicit user confirmation.

- [ ] All 5 elements present (box/line/digital ID/inversion/sync)
- [ ] Boxes are hollow squares, not irregular shapes
- [ ] **No "full-coverage boxes"** (maximum box area ≤ 1/4 of the visible subject's bounding region, and only framing local areas)
- [ ] Stable visuals with 12–20 boxes present; do not show only a few
- [ ] All four size tiers complete: 2–4 large boxes, 3–5 medium boxes, 3–5 small boxes, 4–6 micro-boxes
- [ ] Large/medium/small/micro size tiers are clearly distinguished to the naked eye; micro-box width is approximately 1–3% of screen width
- [ ] Minimum box area ≤ 1/32 of maximum box area; max/min area difference ≥ 32x
- [ ] Centers of any two boxes are clearly offset; no concentric or approximately concentric boxes
- [ ] When a small box falls inside a large box, their centers remain clearly offset, forming no concentric rings
- [ ] When the small box mask switches to negative state, all visible small/micro boxes clearly show the true photographic negative of the same underlying scene, not color blocks or colored masks
- [ ] Areas outside large boxes, medium boxes, and all small boxes maintain normal positive color
- [ ] Negative is precisely cropped within the small box's inner boundary, without crossing the stroke or diffusing outward
- [ ] Positive ↔ negative switches are clearly visible to the naked eye
- [ ] Between consecutive beats, negative windows rotate to different small/micro boxes; the entire video does not repeatedly flash with the same fixed few boxes
- [ ] No full-screen black-and-white flashing, exposure flashes, strobe, or converting colored footage entirely to black-and-white
- [ ] Negative switches align with music accents/bass drum hits; each accent triggers one switch, with no random flashing at non-accent positions
- [ ] AI-generated BGM has no vocals or lyrics, and genre, BPM, and rhythmic density match the user prompt
- [ ] Final video and audio track are both AI-generated; do not directly overlay reference footage's visuals, actions, or audio tracks into the final output
- [ ] Underlying AI visuals apply necessary cinematic attributes of visual reference, and color grading, grain, and artifacts do not contaminate overlays or local negative masks
- [ ] Digital IDs are visibly jumping (different between consecutive frames)
- [ ] No solid color blocks, floating text, logos, or HUD elements intruding
- [ ] (e.g., forced monochrome) Only the target color appears; no third color is present

---

## Baseline Prompt (10s / 9:16 / Single-person dance)

> This is the version approved by user testing and serves as the **sole baseline** shared across all Q2 workflows; regardless of how assets or styles are provided, a new video is ultimately generated from scratch by AI.
> Replace subject descriptions and technical parameters according to §Step 3 rules.

```text
A single dancer in a black leotard performs sharp contemporary dance moves in a minimalist concrete dance studio. The camera holds a steady medium shot; the dancer fills the center of the frame and her arms sweep wide through the negative space.

[Style — TouchDesigner-style real-time computer vision tracking visualization]
Overlay ALL of the following on top of the AI-generated footage, densely and continuously, throughout the entire clip:

1. Multiple HOLLOW axis-aligned rectangle bounding boxes only. Thin 1-2px stroke, NO fill, NO semi-transparent fill, NO solid color blocks. Keep **12-20 boxes visible simultaneously** throughout the clip, never just a few. At every stable moment, show four unmistakable size tiers with these counts: **2-4 LARGE local boxes**, **3-5 MEDIUM boxes**, **3-5 SMALL boxes**, and **4-6 TINY MICRO boxes**. Approximate width tiers relative to the frame: LARGE 15-25%, MEDIUM 8-14%, SMALL 4-7%, MICRO 1-3%; use varied wide and tall rectangles, not identical squares. Every box tracks a LOCAL FRAGMENT of the subject; NO box may enclose the whole subject, the whole body, or the whole head. Even the largest box must cover no more than ONE QUARTER of the visible subject's bounding-region area. Each micro box must be visibly tiny and its area at most 1/32 of the largest box. The box sizes can vary within their tier, but must not collapse into one similar size. STRICT SPATIAL RULE — ABSOLUTELY NO CONCENTRIC OR NEAR-CONCENTRIC BOXES. No two boxes may share the same or nearly the same center point. Give every box a visibly displaced center and a separate local tracking region. A smaller box MAY sit partly or fully inside a larger box, but their center points must remain clearly offset; non-concentric nesting is allowed. Never create layered rectangle rings that share or nearly share one center. On every audible downbeat or strong accent, replace or resize roughly 30-50% of the boxes and move them to new local fragments, while keeping the total count and all four tiers; do not use fixed-time, fixed-BPM, or unsynced changes. NO silhouettes, NO star shapes, NO irregular polygons, NO masks shaped like the dancer.

2. Thin topological connection lines — straight lines linking box corners and centers into a star / network graph that flexes with the dancer's motion.

3. Numeric IDs as 4-digit numbers and small [x, y] coordinate labels next to each box, in a clean monospace font. The numbers MUST randomize / change rapidly on every frame, like a live CV debug console where the IDs are constantly updating. Make the labels small and compact, not large.

4. Color inversion effect, ONLY inside the SMALL and MICRO bounding boxes: the pixels covered by the currently selected small boxes show a photographic negative (color-inverted) version of the underlying AI-generated frame, while everything OUTSIDE those boxes — including large and medium box interiors — stays in normal positive color. Keep several small/micro boxes available and ROTATE WHICH BOXES ARE NEGATIVE across successive music downbeats: different box identities, positions, and sizes must take turns throughout the single clip. Do not let the same fixed few boxes flash for the entire video. Each selected window changes negative ↔ positive on its beat while unselected windows remain positive. Think of each selected box as a tiny "window," "viewport," or "aperture" that shows the negative of the same moving subject while the rest of the frame remains normal. Preserve the subject's motion and detail inside the window. Clip the effect to the selected small-box interiors. This is the key visual hook — beat-synced, rotating "negative-film peeks" through changing small boxes, NOT a global black-and-white flash, strobe, or full-frame negative.

5. The entire visual rhythm — box appearance, jumping, resize, and color inversion timing — is tightly synced to the audio beat.

Optional subtle layers (free to add or omit): small center crosshair, sparse floating pixel sample blocks, faint particle dust.

HARD NEGATIVES — do NOT include any of these:
- solid-fill colored blocks covering the subject (no red blocks, no cyan blocks)
- global black-and-white or desaturation filter on the whole frame
- global photographic negative applied to the entire image
- the same fixed small/micro boxes remaining the only negative windows throughout the whole clip
- fewer than 12 visible boxes, missing any of the four size tiers, or no clearly visible micro boxes
- boxes collapsing into one similar size instead of the required large/medium/small/micro hierarchy
- full-screen black ↔ white flashing, exposure pulsing, color strobing, or any frame-wide brightness/color toggle
- converting color footage to monochrome to fake the negative effect
- inversion inside large or medium boxes, or negative pixels bleeding beyond a small box's inner edges
- solid fills, flat color tints, or translucent masks used instead of a true photographic negative of the underlying pixels
- any box enclosing the whole subject, whole body, or whole head; the largest box must stay below one quarter of the visible subject area
- floating English subtitle text drifting across the screen
- logo watermarks or corner brand marks
- concentric or near-concentric rectangles with shared/near-shared centers, including layered rectangle rings; a smaller box fully inside a larger box is allowed when their centers are clearly offset
- boxes that are all the same size (the smallest micro box must be at most 1/32 the area of the largest box)
- static, unchanging numeric IDs (the 4-digit numbers must keep randomizing rapidly)

[Audio — generated by the video model in sync]
Generate an instrumental BGM whose genre, sound palette, instrumentation, tempo/BPM, rhythmic density, and intensity are inferred from the user's scene prompt, mood, subject motion, and pacing mode. Follow any explicit music direction from the user. Do NOT default to electronic music, 120 BPM, a fixed kick pattern, half-second downbeats, or any other universal rhythm template. No vocals, no spoken voice, and no lyrics. Make the musical beat and downbeats clear enough for the box motion and local color inversions to follow naturally.

[Technical]
10 seconds, 9:16 vertical, cinematic, sharp focus on the dancer, shallow depth of field; lighting follows the visual reference's cinematic single-key or side/back setup.

[Visual style — generated footage only]
Apply the visual attributes from `td-visual-attributes.md` to the underlying AI-generated footage: low-saturation palette, natural teal/cyan shadows with warm orange/pink highlights, medium-high contrast with lifted blacks and preserved highlight detail, strong 35mm film grain, cinematic single-key or side/back lighting, shallow depth of field, subtle vignette, and natural rather than over-sharpened detail. Optional vintage scratches, dust, color shift, lens flare, light leak, or highlight bloom must stay subtle. Do not apply this grading, grain, or artifacts to the tracking overlay, box outlines, connection lines, numeric IDs, or the local negative masks. If the user explicitly requests monochrome or a different palette, follow that request and keep only compatible texture, lighting, contrast, and optical attributes.
```

### Aspect Ratio/Duration Replacement Table

Modify the final `[Technical]` paragraph:

| Aspect Ratio / Duration | Replace with |
|---|---|
| 9:16 / 10s (recommended) | `10 seconds, 9:16 vertical, ...` |
| 9:16 / 6s | `6 seconds, 9:16 vertical, ...` |
| 9:16 / 15s | `15 seconds, 9:16 vertical, ...` |
| 16:9 / 15s | `15 seconds, 16:9 horizontal, ...` |
| 16:9 / 10s | `10 seconds, 16:9 horizontal, ...` |
| 16:9 / 20s | `20 seconds, 16:9 horizontal, ...` |
| 1:1 / 10s | `10 seconds, 1:1 square, ...` |
| 1:1 / 6s | `6 seconds, 1:1 square, ...` |
| 1:1 / 15s | `15 seconds, 1:1 square, ...` |

### Prompt Processing After Q2 Selection

- **A. Direct Generation**: Use the baseline prompt and expand the user's scene description into the subject description.
- **B. Upload Style Reference Images**: Extract visual direction—including composition, color, lighting, texture, and lens feel—from images or videos to serve as style references for the new video. Reference materials cannot be used as baseplates, overlays, motion sources, or audio tracks.
- **C. Try Description**: Whether to follow up by checking only C's custom input; when assembling the prompt, retain the original input and layer in C's custom input plus subsequent style responses. Follow specific follow-up methods as outlined in §Follow-up Dialogue After Choosing C; always preserve the baseline prompt's boxes, connections, numeric IDs, local negative prompts, and audio-visual synchronization rules.

Regardless of which option is selected, only one video model invocation is used to generate a complete new video, along with matching lyric-free instrumental audio tracks.

---

## Color Scheme Rules

| Scene | Default Overlay Color |
|---|---|
| Default (Colorful Subject) | Model-selected (reference samples are mostly red/cyan/purple) |
| Black-and-white subject + blue overlay | Force RGB blue (`#0000FF` or similar pure blue) |
| Black-and-white subject + any monochrome overlay | User specifies after completing Q2 responses |

**Forced Monochrome Syntax** (append after the subject description):

```text
COLOR DISCIPLINE — STRICT: The underlying AI-generated footage is ENTIRELY MONOCHROME BLACK AND WHITE. The ONLY color allowed in the entire video is pure RGB blue (around #0000FF) used for ALL overlay elements — bounding boxes, connection lines, numeric IDs, coordinate labels. No other colors anywhere.
```

Add "in pure RGB blue" to all overlay segments (§1 / §2 / §3) descriptions.
