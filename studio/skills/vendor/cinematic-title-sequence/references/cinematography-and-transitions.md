# Movie Camera Movement, Trailer Editing, and Continuous Transition Order Library

Read when generating the final H3 Prompt. This file does not discuss theory; it converts photography and editing methods into executable sentences. Any camera movement must reveal character action, relationships, spatial scale, world rules, or accurate text; any transition must have a source from the preceding shot, a cut point, inherited items from the next shot, and a new landing point.

## 1. First Write Two Internal Scores

The final Prompt does not retain field names, but each shot must cover these relationships:

```text
CAMERA SCORE
shot_id | start-end | new_information | size_and_lens | camera_origin | path_axis | foreground_pass | subject_action | endpoint | readable_hold

TRANSITION SCORE
from-to | visible_source | coverage_or_cut_point | inherited_shape_direction_color_speed_sound | next_landing | story_gain
```

Hard Rules:

- `new_information` cannot simply state "more cinematic"; it must be new action, new relationship, new obstacle, new scale, new location, new material, or new text.
- Each shot uses only one primary movement; the start and end points must differ unless a static shot is chosen.
- Transitions cannot simply state "seamless switch"; specify what covers the screen, when to cut, what the next shot retains, and where it lands on a new subject.
- The same transition mechanism can be used consecutively at most twice; the third time must switch to a real source or change narrative function.
- Each major shot must simultaneously fill `camera_origin / size_and_lens / path_axis / foreground_pass / subject_action / endpoint / story_gain / transition_source / cut_point / inherited_item / next_landing`. The final Prompt can be converted to natural Chinese, but fields cannot be omitted.
- Expressions such as "pan or slow push," "choose between push-in or tilt-up/down," "can use," "optional," "suggested," "for example," and similar are unresolved solutions; if any unresolved expression appears, make a unique choice first. Until chosen, `camera_plan_complete=false`, and order dispatching is prohibited.
- The entire film must cover at least three of the following photography functions: establishing/revealing, action following, evidence approaching, and scale release; determine 2–3 types from action matching, shape matching, foreground occlusion, and sound bridges, and truly write them into each shot, not just list technique names.
- `TRANSITION SCORE` and per-shot camera movement are written once; do not add questions, tool calls, or a second round of checks. At least two cross-shot transitions must fully fill `visible_source / coverage_or_cut_point / inherited_item / next_landing / story_gain`, and `next_landing` must enter a new location, new action condition, new subject, or final title space; changing only shot scale within the same background, continuing to walk, or continuing to look at each other does not count. Set `transition_plan_complete=true` only when all conditions are met.

## 2. Select Camera Movement by Narrative Purpose

### Static Shot / Locked Frame

Purpose: Let characters decide, create complex layers, generate maximum anomalies, or allow the final title to produce its own power.

Order Dispatch Sentence:

```text
Camera is fixed at [specific height/location], using [shot size/focal length feel], without push/pull or orbiting; foreground [doorframe/glass/paper edge], midground [character action], and background [world/architecture] move separately. By [time], the character completes [decision/action]; the title remains complete and stable in [negative space] for [duration], retaining only natural environmental movement.
```

Limit: In trailers, static segments are typically 0.7–1.8 seconds; outside the final title, do not replace content with "film breathing."

### Push-In

Purpose: Emphasize character awareness of change, approaching key objects, or entering text/photo/model entrances.

```text
Push in from [wide shot/mid-long distance start] along [road/desktop/line of sight/architectural axis] toward [subject], first passing through [foreground layer] to create parallax, then letting [action/anomaly evidence] enter clear focus; stop immediately at [mid-shot end] for [0.6–1.2 seconds] so that [character reaction/accurate text] is fully readable.
```

In trailers, do not default to "slow push-in"; trigger, chase, and AE segments can be fast and stable, while the opening cast segment can be more relaxed.

### Pull-Out

Purpose: Reveal group portraits, cities, megastructures, miniature worlds, or unnoticed costs from characters/objects.

```text
Steadily move backward along the original axis from [character/object close-mid shot], sequentially revealing [foreground border—midground relationship—background world]; each added layer shows new [character/obstacle/scale evidence], finally stopping at [wide shot] so the title lands in the newly appeared negative space.
```

Limit: Do not merely make characters gradually smaller; reveal at least two layers of previously unseen new information.

### Horizontal Track / Truck / Side Tracking

Purpose: Compare characters, establish space along buildings/roads/models, and use columns and foreground occlusion for natural segmentation.

```text
Camera moves horizontally at matching speed beside [character/vehicle/architecture]; foreground [columns/window frames/trees/mechanical parts] pass by sequentially, midground characters continuously complete [action], and background vanishing lines support [accurate text]; cut to a new location with consistent direction when the [nth] occlusion fills the frame.
```

### Follow / Lead Tracking

Purpose: Bring the audience into action and make "why the character is moving" visible.

```text
Camera follows or leads [character/vehicle] from [low angle/shoulder height/from behind], maintaining [mid-shot/wide shot] and forward direction; while moving, the subject completes [searching/handing over/starting/chasing/protecting]; background parallax proves speed. When reaching [door/corner/target object], the action result triggers the next shot.
```

Limit: Walking alone does not count as action; must specify target, action, and result.

### Tilt Reveal / Tilt

Purpose: Reveal buildings, aircraft, giant anomalies, vertical water flows, or model towers from characters/ground evidence.

```text
Start tilting up from [ground change/character hand/head-up reaction] along [building edge/water flow/light column/model tower], keeping [caustics/shadows/structure/particle paths] continuously visible; stop when the full spectacle and negative space are simultaneously established, with foreground characters still retained as scale anchors.
```

Tilt-down is used in reverse to press from celestial bodies/titles/maps down to character action; do not sweep up and down without reason.

### Boom / Crane

Purpose: Cross occlusions, rise from individuals to group portraits, enter models from desktops, or reveal city anomalies from streets.

```text
Camera rises smoothly from [low start] with [character/medium/architecture edge] to [high end], revealing [second space/group portrait/scale] only after passing [real occlusion]; slow down at the end of motion to stabilize [new relationship/selling point text].
```

### Controlled Arc

Purpose: Reveal character relationships, spatial word thickness, or new information behind objects.

```text
Move only about [15–35 degrees] around [character/object/spatial word], from straight side to oblique side; a [second character/projection/rear entrance] appears during the move; stop when new information becomes visible, without completing a full heroic orbit.
```

### Pass-Through

Purpose: Enter glass, doors, paper gaps, word cavities, models, photos, liquid surfaces, or new spaces behind mechanical apertures.

```text
Camera advances along the [visible entrance] axis; as the entrance edge gradually fills the foreground, cut to the next space at the exact frame where the edge fully occludes/refracts the image; the following shot inherits the same direction and speed, first landing on [specific subject] before continuing motion.
```

Limit: One pass-through crosses only one entrance layer; prohibit endlessly passing through multiple worlds to demonstrate technique.

### Stable Shoulder-Cam

Purpose: Approach professional action, conflict scenes, and character immediate decisions while maintaining cinematic realism.

```text
The camera is held at shoulder height to restrain handheld following [specific actions], with only breath-level micro-vibrations and no preview shake; focus shifts between [character—prop—outcome] based on events, with cut points falling on action acceleration or foreground occlusion.
```

### Restricted Special Camera Movements

- `whip pan`: Use only once when both preceding and following shots have rapid motion in the same direction; whip blur should feel like 3–8 frames, with the subsequent shot maintaining the same speed before quickly stabilizing.
- `dolly zoom`: Use only once when world scale or perception changes suddenly; keep character size approximately stable while significantly altering background perspective, avoiding routine showmanship.
- `roll`: Use only when physical laws clearly indicate rotation, weightlessness, or interface traversal; typically do not exceed 90–180 degrees and clearly restore direction.
- `drone descent`: Descend from a city/building wide shot to a specific character or entrance, identifying the subject within 1–1.5 seconds; avoid empty tourism aerial footage.

## 3. Shot Scale, Focal Length, and Eye Line Focus

- `24–35mm`: Space, group shots, cities, megastructures, and foreground/midground/background layers; avoid exaggerated facial distortion when characters are placed at the edges.
- `40–50mm`: Most stable for character action, professional spaces, and environment casting.
- `65–85mm`: Compress layers, observe through windows, capture details/reactions, and use model depth of field; avoid consecutive close-ups showing only faces.
- For miniature worlds, use "35/50/70mm macro feel + shallow depth of field + real focus plane" rather than uniform sharpness across the entire frame.

Ensure at least one preview sequence: `wide shot positioning → medium shot action → detail evidence → reverse/relationship shot → larger scale or different location`. Adjacent shots must change at least two of: shot scale, camera height, direction, or focal length feel.

Maintain eye trace: if audience attention in the preceding shot falls on a specific area (left/center/right), important characters, objects, or text in the following shot should appear in a similar region; if intentionally jumping to the opposite side, it must serve conflict or surprise. This allows fast cuts while remaining readable.

Maintain motion direction: if characters/vehicles move right, the next shot after action matching continues right; to reverse direction, first establish with a frontal, static, or clearly turning shot.

## 4. Continuous Transition Library

### Graphic Match Cut / graphic match

Match at least two of: shape, composition position, color, or negative space; ideally also match motion direction.

```text
In the preceding shot, [circle/rectangle/diagonal line/hole] located at [position] and occupying [proportion] of the frame is hard-cut to the same position and size of [celestial body/wheel/record/lens/window/text cavity] when its outline is most complete; the subsequent object inherits rotation/motion direction before revealing the new space.
```

Executable pairings: wheel → celestial body, cup rim → lens, window frame → magazine spread, sun → projector light spot, road line → relationship line/particle orbit, eye → black hole, title "O" cavity → circular entrance.

### Action Match Cut / match on action

```text
In the preceding shot, a character begins [raising hand/closing door/flipping page/landing run/turning head/passing object/pulling handle]; switch at the frame of maximum action speed or when an object partially obscures the subject; in the following shot, complete the action with the same screen direction and similar speed, letting the result fall in a new location/time.
```

The action must be completed in the following shot to prevent H3 from generating two starting motions.

### Foreground Occlusion / invisible cut

```text
[Vehicle/column/character back/doorframe/giant object/paper] approaches from [direction], covering 80%–100% of the frame; cut to the next shot when texture is fullest and motion clearest; the following shot exits with a foreground of the same color/direction, revealing [new subject].
```

Avoid using pure black to occlude all transitions; material and direction must change and serve the scene.

### Eyeline Match / eyeline reveal

```text
First shoot a character at [position] looking off-screen in [direction], with complete eye or head movement; hard-cut to [anomaly/target/character/text] in that direction, maintaining consistent height and left-right relationship; the following shot immediately provides new information about what is being looked at.
```

Prohibit three consecutive head lifts before cutting to the same spectacle; the second instance must add action or cost.

### Cause-and-Effect Cut / cause-and-effect cut

```text
In the preceding shot, [button/door/light beam/water drop/line/mechanism] completes a visible trigger; cut to the direct result in a different location [light extinguished/road changed/media rising/photo cracking/character stopping]; sound may connect early or late, but the result cannot be merely the same light flash.
```

### Light-Color Match / light-color bridge

```text
In the preceding shot, [sunlight/camera flash/projection/car headlight/film exposure] from a source covers the frame from [direction]; cut to the following shot at frames approaching the same brightness and specific color; the following shot recovers from the same light/color, revealing the new location within 0.2–0.5 seconds.
```

Full-frame white flashes should not exceed once in the entire film; use shadows, specific colors, or material occlusion for other transitions.

### Medium Match

```text
In the preceding shot, [water droplet/glass reflection/dust/steam/smoke/paper fiber/particles] covers the lens from a real source; cut at the point of clearest texture to [sea surface/glass/cloud/paper surface/stardust] with similar properties but in a different location, maintaining flow direction before quickly landing on a specific subject.
```

Liquid is not equal to particles; smoke is not equal to light; the following shot inherits the same physical property.

### Plane/Entrance Connection

```text
Camera approaches [glass/screen/photo/book page/wall/title cavity] until the edge becomes full-screen; cut at the accurate frame of traversing the plane to the world inside/beyond that plane; the following shot first maintains the same grid or vanishing point before releasing into a new space.
```

### Contrast Cut / contrast cut

Used to reinforce plot escalation: quiet → motion, warm → cold, close-up → wide shot, crowded → empty, normal → abnormal. At least one continuous element—sound, composition position, or action direction—must be retained to prevent random scene switching.

### Insert Shot Bridge / cutaway bridge

```text
Insert a 0.25–0.65 second [hand/tool/tire/letter/eye/gauge/paper edge/environmental reaction] between two phases of main action; the insert shot provides new evidence; return directly to the result phase of the main action without repeating the previous motion.
```

A major segment should have no more than three consecutive short inserts; inserts should not carry long text.

## 5. Sound Bridges and Music Cut Points

Sound is used to connect spaces and preview rhythm; do not assign whooshes to every transition.

### Next Space Sound Enters Early (J-cut)

```text
Approximately 0.2–0.6 seconds before the preceding shot ends, let [train/waves/machinery/crowd/projection/wind] from the next location enter softly; after visual switch, sound becomes clear, naturally guiding the audience to the new space.
```

### Previous Space Sound Exits Late (L-cut)

```text
After the visual has cut to [new location/character], let [engine/chime/breath/paper sound] from the preceding shot continue for approximately 0.2–0.5 seconds before ending, used to connect cause-and-effect or leave emotion without covering new key action sounds.
```

### Music Accent

The entire film pre-sets only 2–3 key synchronization points: trigger events, maximum upgrades/font reorganization, and the final title. All other cuts are naturally organized by the original score. Sound bridges cannot replace complete short tracks; BGM must progress from an opening motif through a midsection buildup to a clear termination at the end.

## 6. Assign Rhythm Based on OUTPUT_MODE

### `opening_title`

- Film narrative does not prescribe shot count; cuts are determined by complete actions, character relationships, cast reading, and natural occlusion. Live-action AE, fictional VFX, and editorial collage continue to follow their respective style reference state densities.
- The opening can establish the film's world within 1.4–2.0 seconds; character cards/cast are typically 1.2–2.2 seconds.
- Allow 1–2 segments of text-free film breathing, but each segment must still feature action, material, or spatial change.
- The final title should be complete and stable for approximately 1.8–2.4 seconds; a preceding transition must naturally deliver the title space.
- Do not force fast cuts on all routes: film narrative allows complete actions, AE/collage can be denser, and fictional VFX allow longer reading for maximum spectacle or character decisions.

### `single_clip_trailer`

- The subject and current state appear within approximately 1.2–1.6 seconds at the opening; the trigger event occurs within approximately 2.5–3 seconds.
- Film narrative does not prescribe shot count; merge normal state, trigger, reaction, action, and obstacle into continuous performance; live-action AE uses 8–11 states, fictional VFX uses 7–9 states, and editorial collage uses 8–12 states.
- Film narrative maintains action until the action phase completes, relationships change, or text is read before cutting; do not apply uniform durations. For other three routes, normal state is approximately 0.8–2.0 seconds, short inserts are approximately 0.25–0.65 seconds, and maximum spectacle/character decisions can approach 2.2–2.6 seconds.
- Confirmed text cards enter character, action, and title segments dispersed according to `TEXT_CONTENT_MODE`; do not crowd all text to the end, nor pad sentences temporarily for fillers.
- The final 5 seconds must still contain at least two new pieces of information: one character action/rule upgrade/layout reorganization, and one choice/suspense/maximal spectacle, before entering the title.
- The final title is approximately 1.4–2.0 seconds. Prohibit entering the last shot at 7–8 seconds and holding it to 15 seconds; also prohibit ending all fast cuts before 10 seconds with only a long title remaining.

### Trailer Energy Arc

```text
0–20% Hook: Subject + trigger, no circling.
20–45% Identify: Characters/tasks/world rules; text cards aid identification.
45–70% Escalate: Obstacles, locations, and effects escalate simultaneously; add short evidence shots.
70–88% Turn: Cost, choice, or maximal spectacle; briefly strip sound for contrast is permissible.
88–100% Land: Final physical/graphic transition delivers the title and music terminates.
```

This is an informational function; mechanical segmentation by percentage is not required. Do not overwrite valid shot seeds from the selected case corpus.

## 7. Photography and Transition Budget for Four Routes

- `cinematic_narrative`: Primarily uses real occlusion, action matching, eye-line/causal cuts, light/color matching, and one sound bridge; zero source-effect transitions.
- `live_action_graphics`: Alternates between live-action camera motion and graphic motion; includes at least two real plane/perspective inheritances, one character/architecture occlusion, one glass/optical entrance, one title stroke/window merge; pure graphic screen wipes do not exceed three.
- `constructed_world_vfx`: All transitions obey the same physical laws; includes at least one scale reveal, one medium/model/channel traversal, and two shape/causal matches; prohibit particle universal screen wipes and continuous virtual flight.
- `editorial_collage`: Choose 5–8 from page-turn/fold, photo expansion, paper tearing, trajectory lines, projection/scanning, title/geometric occlusion; each action must have paper edges, contact shadows, and the next layout landing point.

## 8. Text Reading and Camera Coordination

- When text is being constructed, split, or reorganized, the camera slows or holds; when the camera moves quickly, complete text remains fixed in the environment/depth layer.
- After character/selling point cards are complete, retain approximately 0.65–1.35 seconds; the final title is retained for approximately 1.4–2.4 seconds per mode.
- Character or foreground occlusion of text should not exceed approximately 35%; restore completeness after occlusion ends; do not cover text with "layering" for extended periods.
- Accurate text in fast-cut states cannot leave only after typing every character; it should be constructed as a group, revealed as a group, or enter via a complete carrier.
- One shot has only one maximum reading focus; Chinese-English bilingual text belongs to the same information group, not two competing cards.

## 9. Per-Shot Natural Language Template for Final Prompt

```text
[Shot N | start–end | New Information Added in This Shot]
Shot Size and Camera: Use [shot size/focal length feel/stabilization method], moving from [specific start] along [motion axis] to [specific end]; pass through [foreground] to create parallax/occlusion, used to reveal [new action/relationship/scale/text]; slow down or stop at [time].
Characters/Subject and Environment: [character continuous action and result]; foreground [what], midground [what], background [what]; how this shot advances story/cast/rules.
Visual Effects: [source-based main effect → path → contact → visible result → recovery]; [2–3 supporting feedbacks].
Text and Layout: [accurate text, font role, spatial relationship, construction, complete moment, hold, one response]; if no text, explicitly write "No text in this shot."
Transition: [source] covers/completes action at [cut point]; next shot inherits [shape/direction/color/speed/sound] and lands on [new subject].
Sound: [music stage]; [one necessary sync point or sound bridge]; ambient sound does not overpower BGM.
```

After writing per-shot, perform deterministic convergence: remove all alternative conjunctions, converging each shot to one start, one main motion, one motion axis, one character action result, and one end; converge each transition to one visible source, one cut point, one inheritance item, and one next-shot landing point. Set `camera_plan_complete=true` when shot fields are complete; set `transition_plan_complete=true` simultaneously when 2–3 types of transitions have actually entered per-shot writing and at least two cross-shot transitions land on new information. Both convergences are completed in the same pass.

## 10. Failure Boundaries

- Three consecutive shots using only slow push; three consecutive shots filming only characters walking/turning/gazing.
- "Cinematic camera moves" without start/end points; "seamless transitions" without cut points/landing points.
- Leaving multiple camera moves, locations, actions, or text to H3's own decision using "or/can/for example/optional."
- Empty tourism aerials, advertising-style 360-degree orbits, uncaused trailer shakes, random zooms, and infinite traversals.
- All transitions are white flashes, particles, liquids, or light screen sweeps.
- Using all events and effects in the first half, then static large text or slow-motion of the same character in the second half.
- Fast cuts only change cropping/shot size, with no changes in location, character action, or story information.
- Sound bridges, whooshes, and booms are piled up, but music lacks melodic/rhythmic motifs and ending termination.

## 11. Practical Source Translation

- [StudioBinder Camera Movements](https://www.studiobinder.com/camera-movements/): Translate static, push-in, tracking, trucking, tilt, boom, arc, whip pan, and other terms into the start—path—end sentence structure of this document based on their narrative purpose.
- [Adobe 3D Camera Tracker](https://helpx.adobe.com/after-effects/desktop/work-with-3d-composition/3d-camera-tracker-effect/tracking-3d-camera-movement.html): Spatial text and graphics inherit real camera properties, best-fit plane, perspective, and depth; do not merely write "advanced AE".
- [Art of the Title](https://www.artofthetitle.com/): Extract only the methods by which titles collaborate with cinematography, editing, texture, and space to build a visual system. Do not replicate existing work titles, characters, proprietary graphics, or complete shots.
