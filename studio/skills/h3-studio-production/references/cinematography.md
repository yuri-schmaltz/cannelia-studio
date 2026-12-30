# Cinematography Reference Guide for Filmmaking AIs and People

Version 1 · November 29, 2026. This guide covers cinematographic decisions; it does not guarantee H3 capabilities or render settings. English terms are included to make concepts easier to search. Examples are original working suggestions, not quotations from sources.

## Contents

1. Decision order and shot contract
2. Shot sizes, camera height, and viewpoint
3. Framing, composition, and blocking
4. Lens, perspective, focus, and motion rendering
5. Camera movement
6. Axis, screen direction, coverage, and continuity
7. Lighting, color, production design, and sound
8. Editing, rhythm, and transitions
9. Short recipes by narrative goal
10. Translating direction to AI/H3, example, and checklist
11. Selected sources

## 1. Decide what the scene communicates first

When preparing a film, storyboard, Scene, or Cinema JSON, read this section and the final checklist, then consult only the technical sections you need. Do not force every technique into every scene. A framing or storytelling style specifically requested by the user takes priority over general suggestions.

Decision order:

1. What should the audience learn now, whose perspective should they share, and what information should remain hidden?
2. What is the character's observable goal and obstacle, and how does the situation change?
3. What is the location layout, where do characters start, how do they move, and what is their interaction axis?
4. Choose a shot size and viewpoint suited to the information. Then choose camera distance/lens character and movement.
5. Plan enough coverage for action → response → result. Each cut should have an informational, emotional, temporal, or spatial reason.
6. Record opening/ending states, continuity, and the link to the next shot; choose the production mode afterward.

Short contract for each shot:

```text
Purpose / what the audience learns:
Size and viewpoint: MS, eye level, from A's left three-quarter side.
Geography: A is frame-left looking right; B is frame-right looking left. Door is rear right.
Action: starting state → one main movement → observable ending state.
Camera: opening frame → one dominant move → ending frame.
Lens / focus: desired look; which face/object holds attention?
Lighting / color / set:
Sound / exact dialogue / silence:
Entry and exit: cut or continuation of the same shot; reason for the cut.
Preserve: face, wardrobe, hand, object, position, light, damage/wetness.
Duration and implementation: use existing schema fields; render settings are separate.
```

This contract is a thinking/review template; it does not authorize inventing fields in the app's JSON schema.

## 2. Shot size and viewpoint

- **Extreme wide shot (EWS):** geography, scale, isolation, or environmental threat. Do not expect small facial expressions to read.
- **Wide/long shot (WS/LS):** body and location relationships; useful for readable action, entrances/exits, distance, and contact.
- **Full shot:** head-to-toe body. Leave room for foot movement when it matters.
- **Medium-long / cowboy:** balances body language and face; a weapon or held object can remain in frame.
- **Medium shot (MS):** dialogue, hands, and relationships. Do not push every line into a close-up.
- **Medium close-up (MCU):** facial response with some body language.
- **Close-up (CU):** a decision, emotional turn, or critical object. Choose whom the audience should move closer to.
- **Extreme close-up (ECU):** eye, button, trigger, crack. Establish context before or soon after.
- **Insert:** an important detail inside the main action; an editing function, not a shot-size label.
- **Cutaway:** related image outside the main action, useful for a time jump or response.
- **Single / two-shot / group:** framing relationship for one, two, or more people. A two-shot can show power through distance and depth.

Camera height and viewpoint:

- **Eye level:** a starting choice for observation or an equal relationship.
- **High/low angle:** view from above/below. It can suggest vulnerability or power, but context determines meaning; there is no universal emotional code.
- **Top-down / overhead:** layout, choreography, objects, or abstract patterns.
- **Worm's-eye / ground level:** very low view that makes the body and surroundings dominant.
- **Dutch angle / canted frame:** tilted horizon. Use with a reason, not as default cinematic decoration.
- **OTS / over-the-shoulder:** connects the foreground shoulder to the other person's face. State shoulder owner, camera side, and eyeline.
- **POV / subjective:** what a character sees. Match it to the preceding eyeline's height and direction.
- **Reaction:** shows the effect on the listener. The speaker's face need not be shown continuously.
- **Profile / three-quarter / frontal:** weigh facial readability against visual tension.

## 3. Framing, composition, and blocking

- **Rule of thirds:** an option for arranging points of attention; do not force every subject onto a third.
- **Center and symmetry:** ceremony, order, confrontation, or entrapment. A character can intentionally break symmetry by moving.
- **Negative space:** room for an expected entrance, isolation, or an unseen threat. State where the space is and why it is there.
- **Headroom:** space above the head; adjust to shot size. Cropping hair may be fine in a close-up; cropping eyes or chin should be deliberate.
- **Look room / lead room:** space in the direction of gaze or movement. Reversed space can be an intentional source of tension.
- **Leading lines:** paths, corridors, light, and architecture direct attention; create visible paths to the subject.
- **Foreground / midground / background:** depth through layers. Foreground objects can hide information or create parallax during camera movement.
- **Frame within a frame:** use a doorway/window to suggest confinement or observation; avoid accidental intersections over faces.
- **Silhouette / separation:** separate the subject from the background by tone, color, light, or focus. Do not request a full silhouette when the face must read.
- **Staging in depth:** build relationships with near/far positions; characters need not line up on one plane.
- **Blocking:** where each actor stands, which hand they use, and how they approach. Actor movement can change framing and axis; do not add the camera afterward at random.
- **Aspect ratio:** choose 16:9, widescreen, or vertical early. Use an aspect ratio H3 supports; writing “2.39:1” does not change the API ratio. Re-stage a horizontal two-person layout for vertical framing.

## 4. Lens, perspective, focus, and motion rendering

**Camera position and distance primarily determine perspective.** At the same camera position, changing focal length changes field of view and image scale. If you also change camera distance to keep the subject the same size, perspective changes. Do not say “a telephoto lens compresses space” without this context.

- **Wide-angle look:** emphasizes surroundings and foreground; facial proportions can exaggerate at close distance.
- **Normal-lens look:** a measured starting point for body/location relationships.
- **Telephoto look:** distant, narrow framing and selective background; its narrow view may not establish a location well.
- Values such as 24/35/50/85 mm do not define an exact view angle without sensor/format. Describe the desired look first in an AI prompt; use millimeters as a supporting cue.
- **Shallow focus:** subject sharp, other layers soft. Avoid excessive shallowness if hand/object contact must also be clear.
- **Deep focus:** multiple depth layers readable; useful for locations and simultaneous actions.
- **Rack focus:** attention moves between focus planes. Name the starting and ending objects; do not confuse it with camera movement.
- **Split diopter:** a special optical look that keeps two distant planes sharp at once; it does not mean making every layer sharp at random.
- **Anamorphic look:** horizontal flare, oval bokeh, or edge character are aesthetic choices; a wide aspect ratio alone does not prove anamorphic optics.
- **Motion blur / shutter:** real 24 fps at a 180° shutter is about 1/48-second exposure. A narrower shutter angle gives shorter exposure and crisper motion. In AI, this is a look request, not a verified camera setting.
- **Slow motion:** plan how character movement, environment, and sound change. 48 fps output or interpolation alone is not real high-speed photography.

## 5. Camera movement

Describe each move with its start, direction, speed, tracked subject, revealed information, and ending frame. Prefer one dominant move in a short shot; if moves combine, state the physical path clearly.

- **Locked-off:** camera stays in place; actor/environment moves. Strong for tension, comedy, and detailed handwork.
- **Pan:** camera rotates left/right from one point. Distinguish “pan right” from physically moving right.
- **Tilt:** camera rotates up/down from one point; can reveal information from a character's hand to their face.
- **Push-in / dolly-in:** camera approaches the subject; attention or emotional pressure can increase and perspective changes.
- **Pull-out / dolly-out:** move away to reveal context, isolation, or new information.
- **Truck / lateral track:** camera moves sideways and layers slide at different rates. Since “tracking” can mean general following, state the physical direction too.
- **Follow / lead:** follow behind a character or retreat in front of them. Define distance, speed, and screen-direction consistency.
- **Arc / orbit:** move on a curve around the subject. A short 30–60° arc is not the same difficulty as a full 360°; plan axis crossing.
- **Pedestal / boom / crane / jib:** raise/lower or carry the whole camera along an arc; it does more than rotate like a tilt.
- **Zoom-in/out:** camera stays put while focal length changes; it is not a dolly.
- **Dolly zoom:** coordinate camera distance and lens change so subject size stays roughly fixed while background perspective changes. Requires controlled testing in AI.
- **Handheld:** small body-driven irregularities, not necessarily hard shake everywhere. Specify amount for documentary observation or crisis.
- **Gimbal / Steadicam-like:** smooth walking or roaming movement; describe the movement instead of relying on a brand name.
- **Whip pan:** fast turn, directional blur, and stop. Match direction/speed across both shots if used as an edit transition.
- **Roll:** rotate around the optical axis; not a pan or orbit.
- **Drone / aerial:** physical position and height. State the purpose, such as tracking along a road, overhead coverage, or a rising reveal.
- **Reveal:** disclose information from behind an object, through movement, or by opening the frame; do not accidentally show the surprise in the opening frame.

## 6. Axis, coverage, and continuity

**180-degree axis:** choose one side of the line between two people looking/interacting. If A looks right from frame-left and B looks left from frame-right, preserve that relationship in reverse angles. Cross the axis with visible continuous camera movement, a clear re-establishing wide shot, or another readable cue. The rule can be broken deliberately; do not break it by accident.

- **Eyeline match:** match gaze direction, height, and target in the reverse shot. A seated person's gaze toward someone standing opposite is not straight ahead.
- **Screen direction:** an object moving left-to-right should not reverse for no reason in the next angle. Separate compass direction from screen direction.
- **30-degree rule:** a clear angle or size change between similar shots of the same subject reduces accidental jumps. It is not a mechanical requirement or guarantee for every cut.
- **Master:** a main shot that keeps location and relationships readable. **Coverage:** selected wide, two-shot, singles, reverse angles, inserts, and reactions. Not every scene needs all of them.
- **Shot/reverse-shot:** deliberately relate shot size, camera height, and eyeline room. Asymmetry can show a power shift.
- **Match on action:** if a cut occurs as a hand pushes a door, continue with the same hand, door opening, movement phase, and direction. Do not start the same movement twice.
- **Continuity ledger:** record face/hair, wardrobe version, object owner/hand, posture, position, gaze, light source, weather, damage, and sound.
- **Wardrobe change:** prepare a new wardrobe reference for the same identity; do not invent a new face. Plan the context of a time jump or changing clothes.
- **Contact action:** make approach → contact → physically appropriate response → ending state clear. If an impact matters, do not treat the approach alone as the result; verify physical plausibility in the output.
- **Edit handles:** leave a little breathing room before/after action for editing. Fit the production budget without forcing every shot to cut at the exact middle of movement.

## 7. Lighting, color, production design, and sound

- **Motivated light:** state whether window, lamp, screen, or fire light comes from a direction. Do not reverse the source in a reverse angle.
- **Key / fill / back-rim:** key gives shape, fill controls contrast, and rim separates the subject. Do not automatically turn every scene into a three-light studio.
- **Hard / soft:** describe shadow edge and apparent source size; soft light does not mean shadowless.
- **High-key / low-key:** overall tone and contrast choices. Critical action still needs to read in low-key imagery.
- **Negative fill:** darken the shadow side by reducing reflected light; it is not another light source.
- **Practical / volumetric:** in-frame lights and beams through air support the location. Do not add haze, rain, and neon to every scene.
- **Color script:** define the starting palette and story reason for changes; preserve skin/wardrobe separation. “Cinematic” is not one LUT or an orange/teal recipe.
- **Production design:** period, material, wear, object scale, and architecture should belong to the same world.
- **Sound:** write diegetic environment/action, dialogue, and non-diegetic music separately. Near/far perspective, room reverb, and offscreen sound are part of storytelling.
- Do not add unapproved dialogue. State “no dialogue” in a silent scene; no music does not mean no ambient sound.

## 8. Editing, rhythm, and transitions

- **Hard cut:** cut directly when information or emotion changes; a dependable default.
- **J-cut:** next shot's sound starts before its image. **L-cut:** previous shot's sound continues over the new image. These are sound edits, not camera moves.
- **Graphic match:** connect shapes/colors/movement; plan the similarity's location in both frames.
- **Match cut:** connect through action or visual relationship; similar angles alone are not a match cut.
- **Cut on action:** cut during movement; match phase, speed, and direction.
- **Cross-cutting:** connect or build tension between actions in different locations; keep timing consistent if simultaneity is implied.
- **Montage:** compress time or thought through selected actions; do not label it one continuous shot.
- **Ellipsis / jump cut:** a time jump or deliberate discontinuity. An unintended face/wardrobe change is not this technique.
- **Dissolve / fade:** use for a reason such as time, memory, or ending; not to hide broken physical continuity.
- **Long take / sequence shot:** blocking and camera evolve without cuts; action progresses through each section. Length alone is not cinematic quality.
- **Rhythm:** choose duration by gaze, breath, completed action, response, and information reveal rather than random equal cuts. A music video need not cut on every beat.

## 9. Short recipes by narrative goal

- **Dialogue / power:** relationship-establishing two-shot → MCU at a decision → the other person's actual reaction → final two-shot showing the changed relationship. Keep body action small during lines.
- **Tension / reveal:** small clue → listener's face → sound from an unseen area → wait → reveal with a wide/OTS. Do not accidentally show the threat in the first frame.
- **Action:** readable wide geography → one move and clear contact → result/reaction → new position. Do not use a close-up or shake for every moment.
- **Emotional turn:** behavior first → controlled approach or locked close-up → room for response. Do not make crying the only sign of emotion.
- **Handcraft / ASMR:** show hands and material together → detail of the critical operation → result in changed material. Prioritize stable camera/light, contact sounds, and hand/tool continuity.
- **Product:** introduce it in the location → action showing its function → material/detail → clean result. If text/logo accuracy matters, plan a later graphics pass.
- **Anime:** specify line weight, shadow edges, painted background, effects layers, and motion cadence. 2D style alone does not imply low frame rate or prove no 3D was used.
- **Music video:** plan verse/chorus/bridge differences, performance/narrative balance, and identity/wardrobe versions. Plan song structure and visual-section timing together.

## 10. Translating direction to AI and H3

1. State the visible result, not only the technique: “slow push-in from a waist-up two-shot to a chest-up single of A; B leaves frame on the right.”
2. Put camera and actor movement in separate sentences. Remove contradictions such as “locked camera” and “orbit around the character.”
3. For a short example, use few subjects, one main action, and one dominant camera move. Do not load an entire plot into one clip. For multiple setups, follow [shot coverage](shot-coverage.md). The same five-line contract applies to normal prompts and Continuum sections.
4. Use a new shot/cut for a new angle/location; use Continuum for temporal continuation of the same shot. A Continuum group should produce one final output for the user; joining separate videos later is not native Continuum production.
5. Match a Continuum section's opening to the previous ending; do not restart the same action in every section. Check group intent and schema separately when deliberate cuts are needed.
6. State each reference's role: identity, wardrobe, location, or exact opening composition. Do not refer to a nonexistent Picture index. Bind a new wardrobe for the same face with an approved separate variant.
7. Use authoring/prompt-design guides for H3 Base/Ref prompt formats and the Cinema schema. Do not invent schema fields by copying labels from this catalog.
8. Validate duration totals, dialogue length, action density, references, and cut/continuation relationships in shot lists and JSON. Do not assume the model follows duration and prompt timings like exact animation keyframes.
9. Inspect framing, contact, face, direction, and ending state in the result. Describing something in text does not mean it was applied. Do not generalize success to a full film unless separate examples support it.

### Example: investigating a sound behind a door

Three separately cut shots; durations are a storytelling draft, not automatic render instructions.

- **A / wide, 5 s:** woman frame-left, door rear-right; cool light from a window on the right. Locked camera. She takes a key from the table with her right hand; one impact is heard behind the door; she turns toward it. End: key in right hand, door closed.
- **B / MCU, 5 s:** same side of axis, eye level, face turned right. She listens briefly; gaze drops to the handle. Slight push-in; no new dialogue or second impact. End: hand out of frame, key still in right hand.
- **C / door-handle insert, 5 s:** same door and lighting. Her right hand with the key enters frame; the key goes into the lock and turns once. Locked camera. End before the door opens; save the information inside for the next shot.

Check: door position/light stay fixed; key does not change hands; sound does not repeat; reveal is not shown early; camera movement does not change in every shot.

### Final pre-production checklist

- Does each shot have a storytelling purpose and reason to cut? Can a shot repeating the same information be removed?
- Do size, position, and movement descriptions agree? Is the action readable in frame?
- Do axis, screen direction, eyeline height, and movement phase match the reverse shot?
- Are identity, wardrobe, hand/object, and location recorded in the continuity ledger?
- Do light and sound sources carry across reverse angles?
- Is dialogue fully approved? Was unwanted speech/music added?
- Are cuts and continuations distinguished? Are duration and action load feasible?
- Does the description imply unsupported model controls or editing operations?
- Is the success criterion clear? Is there current user authorization for production?

## 11. Selected sources and scope

This is an original decision guide, not a full-text copy of the sources below. General film principles and H3-specific working suggestions are kept distinct. Sources checked November 29, 2026.

- Adobe, axis and coverage: https://www.adobe.com/ph_fil/creativecloud/video/discover/what-is-the-180-degree-rule.html
- Adobe, reveal and sequence: https://www.adobe.com/creativecloud/video/production/cinematography/camera-shots-and-angles/sequence-shot.html
- Adobe, sound bridges and cuts: https://www.adobe.com/creativecloud/video/post-production/cuts-in-film.html
- ARRI, lens/position comparisons: https://www.arri.com/resource/blob/225644/c83fcb0e41b5a241e75cdc399ade586e/signature-brochure-data.pdf
- ARRI, shutter and motion blur: https://www.arri.com/resource/blob/186770/ad23969317dafff402f0902d47bb4ab7/alexa-studio-electronic-and-mirror-shutter-white-paper-data.pdf
- NSW Department of Education, camera movement: https://artsunit.nsw.edu.au/creative-resource/lights-camera-action/camera/camera-movement
- H3 prompt formats: [Prompt design](prompt-design.md), [Continuity](continuity.md), [Workspace routing](workspaces.md).

AI access: an assistant that can read repository files can load the guide through these links. Do not claim that the in-app Director/Rewrite uses it automatically; verify that integration separately.
