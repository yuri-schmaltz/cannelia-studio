# Cinematic Narrative Opening Titles and Single Clip Trailers

Read only when the primary narrative occurs within a continuous live-action/realistic world, involving character actions and real spaces. This route is suitable for coming-of-age road trips, period professions, urban ensembles, realism, adventure, drama, or magical realism grounded in ordinary people's reactions. If dynamic graphics, paper collages, or fictionalized spaces are more important than character actions, select the corresponding route instead.

This route yields two distinct outputs: `opening_title` is a cast intro indicating "the movie has begun"; `single_clip_trailer` is a 15-second trailer where event causality, character choices, and unresolved suspense are clear. Do not write both using the same slow-motion template.

## 1. The Unchanging Cinematic Foundation

- Characters, era, space, and relationships must be credible first; actions within the frame must be authentically performed—no posing as cast heroes, no lining up to look at the camera.
- Text coexists with sky, walls, roads, doors/windows, glass, vehicles, and natural negative space; it must not devolve into subtitles occupying the bottom third of the frame.
- Photography, acting, lighting, weather, props, and ambient sound collectively convey information; film grain, color grading, and lens flares are textural elements only, not primary effects.
- Complexity arises from continuous changes in location, action, relationships, and authentic optical layers—not from ungrounded particles, glitches, template transitions, or advertisement-style surrounds.

## 2. Build Structure Based on OUTPUT_MODE

### `opening_title`

No fixed number of primary shots is required. First ensure complete character actions, readable cast text, and continuous spatial relationships, then decide on cuts. The following is a narrative function chain, not six shots:

```text
Establish space, shared goals, or journey direction without text → First character is recognized through a specific task and their name card appears → Second/Third characters establish relationships with the first through action → Complete a shared task or genuine departure without text → Reveal the title using established motifs of light, doors, glass, dust, or motion.
```

Adjacent functions can be completed continuously within a single pan, follow, fixed framing, or controlled vertical movement shot; cut only when characters complete an action, foreground forms natural occlusion, relationships change, or entry into a truly new space occurs. The final title remains stable for approximately 1.8–2.4 seconds while the world continues to move.

Text strictly adheres to user-confirmed `TEXT_CONTENT_MODE`: basic mode uses only the title, director card, and 2–3 sets of main/subtitle names; additional hooks or custom text are added only when explicitly selected from the whitelist. Preserve necessary non-textual cinematic segments.

### `single_clip_trailer`

No fixed number of primary shots is required. First write out the causal chain, then merge adjacent events into the minimum necessary shots that can fully perform them; insert evidence only when key objects, action results, or character reactions must be clearly seen:

```text
Subject's normal state → A visible triggering event disrupts it → Obstacle/opponent/cost appears for the first time → Subject takes action → Action triggers further escalation → An unresolved choice or problem emerges → Title.
```

The opening uses a complete action to simultaneously establish the subject, location, and goal, allowing the triggering event to genuinely occur within the same continuous performance or natural cut point. Character cards do not force separate cuts: the camera slows when character action reaches a readable composition, stabilizing name and identity before continuing the action. Obstacles, choices, and escalation advance primarily through characters changing routes, passing objects, initiating, protecting, delivering, hiding, or resisting; do not force cuts for rhythm while actions are incomplete. Major events and character decisions can be completed within a single continuous shot, followed by delivery of the final title via real action or optical occlusion; the title remains stable for approximately 1.4–2.0 seconds.

Text still strictly adheres to `TEXT_CONTENT_MODE`: basic cast identification uses character name main/subtitles, director card, and title to help recognize characters; add only one sentence when the user confirms a plot hook. The image must independently complete triggering, obstacles, action, escalation, and suspense without relying on temporary short sentences for explanation.

## 3. Four Verified Cinematic Languages

The final Prompt selects the most matching set as primary calibration, fully inheriting its medium, color palette, photographic discipline, spatial text, and sonic character; replace with case-specific characters, roads, aircraft, oceans, names, and props. Do not mix three eras and color palettes within a single film.

### N1 Bright Coming-of-Age Road Trip

```text
Authentic 35mm film texture, slight film grain, natural skin tones, soft sunlight, and wide environmental composition; sky blue, sunlight yellow, brick orange, cream white, and small amounts of cobalt blue—colors are clear but not oversaturated. Primarily use medium-long and full shots, avoiding continuous close-ups; characters do not look at the camera, showing relationships through driving, wiping glass, taking photos, running, passing objects, and mutual responses. Text enters real space along eaves, road vanishing points, wall baselines, or car window reflections, remaining flat, clear, and elegant—no exaggerated 3D text, glitches, or rapid fly-ins.
```

Verified visual chain:

```text
Sunrise/natural light full shot establishes journey → Vehicle or figure passes foreground creating real occlusion → New location revealed with eaves, building edges, or sky negative space showing character card → Side tracking shot lets road/building vanishing lines support next text → Blank road sign, vehicle body, or column passing through frame completes spatial switch → Third location uses wall/ground baseline to establish character and relationships → Camera flash or exposure from a source joins shared event → Fixed inside vehicle/door/window forming foreground-midground-background → Natural reflection or moving sunlight on glass reveals final title.
```

`opening_title` may retain this cast chain; `single_clip_trailer` must add "why the journey changes, where characters are going, what blocks them, and what choice faces them at the end," not just happy travel montage.

### N2 Heavy Period Profession

```text
Large-format film texture, natural skin texture, slight grain, soft highlights, and authentic atmospheric perspective; highland sandy earth tones, aged metal silver, gray-green, worn leather brown, morning cold blue, and natural golden sunlight. Use 40mm, 50mm, and 75mm focal length feel, alternating between track pans, stable shouldermounted shots, low-angle tracking, and restrained vertical movement as action requires; prohibit MV-style unreasoned fast cuts, exaggerated speed changes, or advertisement-style hero surrounds. Clothing, tools, machinery, and vehicles possess authentic period texture; no modern equipment, brands, or readable serial numbers appear.
```

Verified visual chain:

```text
Silhouette and work actions in a dim large space → Door opens revealing morning light, dust, and complete mechanical subject → Pan along structural surface with large component foreground occluding character card → Weighty actions like inspection, closing covers, wiping, loading form second character information → Toolbox, hatch, or window frame closes matching to internal space → Flight chart/instrument/window sky establishes action evidence → Low-angle close tracking on wheels or vehicle → Dust, steam, or airflow covers then disperses → Genuine departure and final title jointly established in large space.
```

`single_clip_trailer` must add task changes, resource shortages, time/weather/terrain/institutional constraints, character decisions, and unknown outcomes; "preparation—takeoff/departure" alone suffices only for Opening Title and does not automatically constitute a trailer.

### N3 Realistic Magical Realism

```text
70mm large-format film texture, authentic characters, real city sets, traditional optical compositing, and advanced practical VFX feel; buildings, characters, clothes, liquids, shadows, and light possess real weight and physical texture, unlike game cutscenes or AI fantasy wallpapers. Use limestone white, terracotta orange, low-saturation ochre, deep sea blue, silver-white medium light, and natural golden sunlight; anomalous media cast real caustics, projections, airflow, or reflections onto walls, roads, fabrics, and skin. Use low-angleupward shots, wide-angle pans, controlled vertical movement, stable traversal through media, and grand aerial shots to reveal scale—powerful but not showy.
```

Stay on this route only when ordinary characters' actions remain the narrative core; if impossible physics, miniatures, or abstract space themselves occupy primary duration, switch to `constructed_world_vfx`.

### N4 Bright Coastal Love Cast

```text
Authentic 35mm love film texture, natural skin tones, soft highlights, slight grain, and stable atmospheric perspective; cream white, sea blue, pale yellow, and small amounts of coral form a clear but not oversaturated bright palette. Establish seaside towns, living spaces, and character relationships through wide environments, full shots, and medium-long shots; use close-ups only for book pages, bouquets, wheels, or hand action results. Love occurs through life actions like organizing objects, passing books, placing bouquets, pushing carts together, and walking side-by-side—not continuous gazing or posed shots.
```

Verified visual chain:

```text
Coastal vehicle or foreground object pass establishes world and forms occlusion → First character completes action in bookstore, café, residential entrance, or other real living space; name card stabilizes appearing using wall, sky, or building negative space → Fabric, door frame, or pedestrian foreground cuts to second character's port, street, or work area; name card forms spatial relationship with mast, road, or building lines → Gate 3 default reference environment maps only to one of the above scenes; other scenes actively diverge → Wheels, bouquets, book pages, or same motion direction connect two characters meeting → No text completes object transfer and relationship change → Conclude in open coast, sky, or sea with full title, without requiring replication of reference image poses.
```

Even when the reference image is a complete poster with title, it still obeys Gate 3. By default, only inherit character, main clothing features, and color tonality; original image environment occupies only one scene; original poses and layouts do not automatically handle convergence; strict original scene mode uses the same location throughout the film. `single_clip_trailer` forms relationship change through a visible meeting, delivery, missed connection, or decision; `opening_title` completes the cast chain with characters being individually recognized, shared events, and final title.

## 4. Characters, Actions, and Scene Density

- When identity materials are absent, propose 2–4 original adult characters during the text scheme phase and obtain user confirmation; lock face, age, hairstyle, main clothing color, visible props, responsibilities, and behavioral temperament for each. Do not temporarily add new characters or relationships after confirmation.
- Characters do not change faces, hairstyles, or clothes across shots; multiple characters build relationships through passing objects, confirming eye contact, shared labor, conflict actions, mutual protection, or advancing toward the same goal.
- Each character has at least one "action—environment feedback—result": e.g., tightening a strap stabilizes machinery, opening a door lets light and dust enter, passing an object causes another to change route.
- Default reference image mode brings character identity, main clothing features, and color tonality throughout the film, but original image environment serves only as one designated scene; at least two additional locations diverge through character action, object exchange, and meeting actions, avoiding continuous repetition of walking, turning heads, eye contact, and stopping in the same background.
- No forced shot count. `multi_scene` establishes at least 3 different locations/action conditions already shown in the confirmed draft; change scenes only when new locations bring new action conditions, obstacles, or results—not forpad for quantity fragmentation. Only use `single_scene_locked_reference` when user selects strict original scene mode at Gate 3, establishing at least 3 information-growth actions/scale/lighting states within the same location.
- Single protagonists establish change through different action results, perspectives, and environmental feedback—not by switching rooms topad for scenes, nor repeatedly walking, turning heads, and looking out windows in the same space.
- Period subjects lock architecture, vehicles, machinery, paper, lighting fixtures, and clothing; magical realism allows only one impossible law—character reactions may show awe but cannot consist entirely of looking upward throughout the film.

## 5. Cinematic Effects and Layers

Cinematic narrative routes must also be rich, but effects must have sources. The entire film selects 4–6 primary effects directly perceivable by the audience, arranging 8–14 supporting feedbacks around them.

Available primary effects: Door/blinds opening forming volumetric light revelation, vehicle or large machinery pass creating occlusion, real glass reflection revealing text, dust/steam/water curtain matching, camera flash entering memory/new location, sudden release from internal framing to large space, caustics/shadows of natural anomalies sweeping across, action-matched cross-location transitions, weather or light/colorabrupt change during events.

Supporting feedback: Air dust, fabric and hair moved by wind, tire dust, ground reflections, window secondary reflections, metal highlights, focus exchange, authentic motion blur, foreground wipe, paper/tool vibration, mechanical vibration, liquid adhesion, distant crowd reactions, localized optical flares.

Write one primary action or effect per shot, then write 2–3 feedbacks physically related to it. Grain, color grading, ordinary shadows, depth of field, and "cinematic feel" do not individuallypad for effect counts.

## 6. Photography and Editing Discipline

- Establish consistent cinematography using focal lengths of 35/40/50/75mm; prioritize wide shots, medium-long shots, and action medium shots, reserving close-ups for props, expressions, or moments that genuinely add information.
- Assign only one primary type of movement per sequence: lateral dolly, follow/lead, low-angle tracking, high-low reveal, crane up/down, controlled push/pull, fixed interior car shots, or stabilized shoulder-mounted shots.
- Introduce the subject and ongoing action as early as possible in the opening; trigger events can develop within the same shot. Hold standard shots until the action resolves, character reactions occur, or a character card is fully readable before cutting, avoiding rapid cuts lasting 0.8–1.2 seconds. Continuous shots that consistently add action, relationship dynamics, foreground/midground/background information, or lighting changes may be significantly longer than static coverage shots.
- Both Opening Title and Trailer allow for longer complete performances and reading windows; however, long takes must include action phases, compositional changes, or spatial reveals and cannot rely solely on "restraint" to justify slow pushes and lingering stares.
- Create contrast in shot sizes: `Wide Shot for Location → Medium Shot for Action → Detail for Evidence → Reverse/Relationship Shot → New Scale`. Do not use the same medium-shot position for two consecutive shots.
- Light must originate from the sun, windows/doors, streetlights, car headlights, projections, sea surface, clouds, or real fixtures; avoid continuous orange-blue color grading, unexplained neon lights, and overexposed haze throughout the entire film.

## 7. Text Entering Real Environments

- Create Display A, Display B, and Utility styles according to `typography-and-credits.md`. Cinematic storytelling may exercise restraint in motion but cannot use the same font throughout the entire film.

- Use restrained main/subtitle combinations for every character card and director card: names as the primary layer in Display B, while role identity, English name, `STARRING`, or `DIRECTED BY` serve as secondary layers in Utility; distinguish hierarchy using at least two of font size, style, weight, width, or spacing—not merely by making one font larger than another of the same type.
- Choose one primary layout method from `small top/large bottom`, `same-side-line-offset`, or `side-signature` and maintain it throughout the film; specify in the Prompt that names account for approximately 70%–80% of visual weight within their group, Utility elements for 20%–30%, share alignment axes, line spacing, and include one restrained line/dot marker. Adjust left/right positions of different character cards based on environmental whitespace without changing font schemes per card.
- Character cards should occupy approximately 18%–35% of screen width; selling points around 24%–50%; final titles around 32%–60%, with giant spectacle titles reaching up to 55%–75%.
- Place text against sky, walls, roads, hangar doors, outside windows, glass, sea surfaces, or architectural whitespace; never cover faces, hands, or key actions.
- Use 2–4 techniques from negative space, real perspective locking, foreground occlusion, reflection revelation, and focus exchange; do not rely solely on simple fade-ins for all text.
- Utility elements can establish typographic anchors 0.08–0.18 seconds before names or be revealed simultaneously while being occluded; after the full group is complete, apply only a slight increase in letter-spacing, focus exchange, or natural light passing through—do not add continuous flying letters, glitch splits, or exaggerated 3D text under the guise of "richness".
- Fonts may be slightly shortened along the vanishing direction and restored to accurate proportions when the camera stops; after people, vehicles, door frames, machinery, dust, or light pass in front of text, full readability must be restored.
- Character cards, selling point cards, and titles in `single_clip_trailer` must use at least two distinct font roles and three revelation mechanisms; `opening_title` must use at least two font roles and two spatial relationships.
- Final titles and subjects/people together form the movie image; do not default to cutting to a black logo page. Trailer titles should last approximately 1.4–2.0 seconds, opening titles approximately 1.8–2.4 seconds.

## 8. Continuous Transitions

- Every transition must specify: `Source → Cover/Cut Point → Next Shot Inheritance → New Information`:

- Vehicles, people, propellers, columns, or door frames sweep across the foreground to occlude and cut to a new space with consistent direction.
- Actions such as closing doors, latching crates, turning pages, raising hands, turning heads, running, or rotating wheels continue their speed and direction in the next location.
- Connect similar shapes: wheels/moon, window frames/screens, cup rims/lenses, propellers/clock faces, map lines/roads; align position and size before hard cutting.
- Camera flashes, sunlight, highlights, dust, steam, water droplets, or fabric may cover the screen only when they have a real source; the next shot must restore from the same brightness, color, or motion direction.
- Ambient sound can enter the next space 0.2–0.6 seconds early to create an audio bridge; do not add whooshes for every cut point.

- Prohibit unexplained liquid deformation, continuous white flashes, trailer shakes, universal particle screen wipes, and hero wrapping around ads without cause for speed changes.

## 9. Complete 15-Second Music and Sound

- Keep music descriptions consistent with verified cases: "lock the mood, not lock the arrangement," but require a complete short piece with a clear beginning and end:

```text
- Music Direction: Original 15-second film score that locks only thematic mood, 2–4 timbral anchors, and a complete energy arc—not BPM, time signature, key, chords, or second-by-second notes. Bright growth can use crisp guitars, warm drum beats, light strings, and natural wind sounds; era/occupation themes can use low strings, woodwinds, restrained brass, and mechanical textures; awe-inspiring spectacles can use wide harmonies, low strings, and natural medium sounds. Establish an identifiable motif immediately at the start, add clear progression in the middle, form variations or brief emptiness at event upgrades, complete emotional climax at the title with a definitive ending note/harmony; short reverberation is allowed but not just long tones naturally fading away. Specific melody, rhythm, harmony, and instrumentation are autonomously created by H3.
- Diegetic Layer: Select 2–4 types of real environmental/action sounds, highlight only at visible contact points, and ensure BGM remains clearly distinguishable.
```

- Bind the entire film to only 2–3 key synchronization points: trigger event, maximum upgrade, and final title. Character cards do not need to be punched on every card to avoid a template feel.

## 10. Minimum Checks

- Is OUTPUT_MODE correct: Does the opening establish a cast world, and does the trailer truly contain trigger events, obstacles, action, upgrades, and suspense?
- Are shots determined by complete actions, relationship changes, and natural cut points rather than being quickly chopped to meet a fixed count? Does text strictly match `TEXT_CONTENT_MODE`?
- Can viewers understand who is doing what, what changes occur, what the cost is, and what the ending question is when watching without sound?
- Does every scene change bring new action conditions, obstacles, or results? Are characters recognized through complete action outcomes rather than just face and name swaps?
- Is the full visual chain of selected N1/N2/N3/N4 inherited rather than merely copying labels like "35mm/large format/cinematic"?
- Are reference images executed per Gate 3: defaulting to occupying only one scene while diverging into at least two new locations? When strictly using the original scene, are there still three action/scale/lighting states rather than turning a static image into 15 seconds of slight motion?
- Are there 4–6 main effects with sources and 8–14 physical support feedbacks, with each effect serving the action?
- Do fonts use at least two roles, clear spatial relationships, and revelation mechanisms? Does trailer text go beyond just director and title?
- Is there no rapid cutting in the first half followed by lingering long titles? Does the final title occupy only a reasonable concluding duration?
- Does music have a motif at the start, progression in the middle, climax in the latter part, and a clear ending—rather than being ambient beds or headless/tailless long tones?
