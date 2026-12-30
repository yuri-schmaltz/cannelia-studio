# Fonts, Logos, and Voiceover Packaging

Convert user assets into H3 video prompts that are orchestrated by 'subject, typography, graphics, space, shots, lighting/shadows, and sound.' The goal is to approach AE title packaging and dynamic posters, not simply adding a word after enhancing the original image, nor automatically generating brand ads.

## Highest Priority: H3 Word-by-Word Execution Lock

1. This route completes asset judgment, setting confirmation, and full prompt engineering directly within the current session; it does not create user-visible stage plans, nor does it hand creative writing to downstream writers or capability documentation.
2. After all settings are confirmed, generate a unique string `final_h3_prompt`. It must conform to this route's structure, character budget, and Reference rules; the code block content shown to users is the actual complete string sent to H3.
3. When entering video generation, only pass the already-confirmed model, aspect ratio, resolution, duration, asset order, and full `final_h3_prompt`; do not summarize, shorten, translate, rewrite, reorder, polish, or append text.

4. Capability summaries are used only to confirm model availability, reference asset scope, duration, resolution, audio, and interface limits; do not rewrite, summarize, translate, polish, reorder, or replace `final_h3_prompt`.
5. The string shown to users must be character-for-character identical to the actually executed Prompt; if the actual resolution is lower than the confirmed value, it counts as incomplete execution per settings. Sending only a brief, style summary, composition summary, subject summary, or original requirement for downstream to continue writing the Prompt is considered a failure.

Copy-first hard lock: When `text_mode=agent_curated`, the sequence `FACTS_FOR_COPY → SCENE_PACKAGING_COPY → COPY_TRACE → COPY_DECK → TEXT_WHITELIST` cannot be skipped. Treat introduction words as lyric drafts for music skills, establishing continuous semantics before splitting into screen copy; any segment in `COPY_DECK` that cannot refer back to factual anchors or concept-divergent paragraphs in the introduction, or contains only packaging action verbs like 'subject name + launch/online,' is considered a copy failure and must be rewritten before dispatching orders.

### Boundaries for Voiceover Packaging Generation

1. If the user selects `talking_head`, or if the requirement hits voiceover packaging, voiceover fine-cutting, voiceover subtitle packaging, or animated subtitle packaging, the final visual output must be completed and locked by video generation using MiniMax-H3; do not deliver formatted subtitles, media splices, or standard subtitle burn-in results as packaged outputs.
2. When accurate dialogue is needed, call transcription tools after settings are collected; transcription results enter only `speech_facts`, `TEXT_WHITELIST`, stress accents, and timestamps, and are not responsible for generating visual styles.
3. Subtitle formatting does not participate in voiceover packaging visual generation. Media assembly can only be used after H3 has successfully generated, to restore/mix original voiceover tracks, precisely trim duration, or encapsulate containers; do not use it to burn subtitles, draw cards, or replace H3 generation.
4. Voiceover packaging defaults to having H3 synchronously generate restrained tactile sound effects, requiring original dialogue, lip-sync, and room ambient noise to remain foremost. Only disable sound effect generation when users explicitly state 'do not add new sound effects'; for character-for-character restoration of original dialogue, perform deterministic audio track processing only after H3 results.

Voiceover Visual Hard Lock: `CAPTION_TRACK` must perform basic subtitles that advance one by one, presenting only one complete semantic group or sentence at a time; long sentences can be broken into 1–2 lines. Prohibit displaying multiple sentences of voiceover at once, and prohibit a fixed rounded-corner box at the bottom throughout the entire video. Include at least two instances of 65%–110% `KEYWORD_HERO_TRACK` keyword packaging animation within 15 seconds, one clearly sourced asset pop-up/original clip crop/PiP `EVIDENCE_CARD_TRACK`, one speaker mini-window `SPEAKER_MINI_HEAD` layout tucked to top-left or top-right, two instances of 2%–3% composite layer gentle push-in/parallax, and 3–5 short tactile sound effects respectively bound to keywords, cards, and layout swaps. If the final Prompt does not write out asset sources, card-proofed dialogue, stay/exit methods, or these timestamps, do not dispatch orders.

## 1. Two-Stage Reading

Before setting inquiries, use only this file and do not pre-read References. After the user completes all settings and before writing each final Prompt, immediately read using reference reading once:

- [h3-execution-grammar.md](h3-execution-grammar.md): Chinese dispatch structure, copy, composition status, timeline, global checks, and 7000-character hard limit.
- [subject-packaging-system.md](subject-packaging-system.md): Current subject, space mode, voiceover, or original clip permissions.
- [typography-system-library.md](typography-system-library.md): Font roles, color schemes, graphic components, spatial relationships, and dynamic grammar.
- [music-direction-library.md](music-direction-library.md): Music materials and cues for the selected style.
- Only one confirmed main style:
  - Fresh & Cute Style → [style-fresh-cute.md](style-fresh-cute.md)
  - Tech Particle Style → [style-tech-particle.md](style-tech-particle.md)
  - Cool Art Style → [style-cool-art.md](style-cool-art.md)
  - Dark Film Glitch Style / dark-pop glitch / cyber-grunge / underground music magazine / black-red logo release clip → [style-dark-pop-glitch.md](style-dark-pop-glitch.md)
  - Poster Large Typography Collage Style / Retro Collage Poster / Collage Paper Cutting → [style-poster-collage.md](style-poster-collage.md); when hitting 'retro collage paper cutting,' enable only the 1A enhanced route within it.
  - Voiceover Packaging Style → Use the voiceover branch from already-read [subject-packaging-system.md](subject-packaging-system.md), do not re-read the file.

Even if the same session previously read these, do not rely on old reading results or memory summaries; re-execute this group of reads after the user changes settings. Do not add synonymous References.

## 2. Establish Facts First, Do Not Make Settings for Users

```text
INPUT_FACTS = {
  source_type: video | image | text | mixed,
  source_assets: [real attachment names or asset IDs],
  subject_type: product | person | logo | scene | mixed | unknown,
  logo_layout_type: pure_logo | logo_with_cover_anchor | not_logo | unknown,
  identity_facts: [contours/structure/material/color/face/typeface/space visibly present in assets and must be maintained],
  speech_facts: [accurate sentences, stress accents, pauses; none if absent],
  reference_ratio: [display only, do not substitute for output clip aspect ratio],
  has_audio: yes | no | unknown
}

PACKAGING_SETUP = {
  video_use_mode: creative_rework | preserve_original | not_applicable | awaiting,
  subject_mode: product_hero_stage | person_editorial_stage | logo_motion_stage | scene_rebuild_stage | mixed_stage | preserve_original_packaging | awaiting,
  space_mode: preserve_source_space | rebuild_editorial_space | hybrid_local_set | awaiting,
  output_ratio: 16:9 | 4:3 | 1:1 | 3:4 | 9:16 | 21:9 | awaiting,
  resolution: 2K,
  duration: 5s | 10s | 15s | user_value | awaiting,
  style: fresh_cute | tech_particle | cool_art | dark_pop_glitch | poster_collage | talking_head | awaiting,
  text_mode: agent_curated | exact_user_text | awaiting,
  text_language: agent_recommended | Chinese | English | Mixed | awaiting,
  text_whitelist: [accurate text] | awaiting,
  caption_mode: auto_exact_transcript | user_transcript | keyword_only | no_caption | not_applicable,
  music_mode: preserve_original_audio | style_generated_instrumental | user_audio_reference | no_music
}
```

`reference_ratio`, asset temperament, and file names cannot be automatically written to `output_ratio` or `style`. `logo_layout_type` is auto-judged and echoed back only from reference images/videos, not used as a new question on inquiry cards.

## 3. Collect All Items via One Pre-Settings Card

When settings are missing, display the same card; already-confirmed fields echo directly without re-questioning.

After entering this route, the first confirmation card must collect all independent settings still marked `awaiting` in one go. The settings card is managed by this route and takes priority over generic clip information inquiries from the execution layer. Prohibit separately asking for duration or aspect ratio first; prohibit combining duration and aspect ratio into options like '5 seconds 9:16' or '8 seconds 16:9'; also prohibit starting asset analysis, model capability queries, or generation before settings are fully collected.

Before the settings card, echo known facts in one line:

```text
Assets=[real assets] | Video Usage=[re-creation/locked/image input not applicable] | Reference Ratio=[asset ratio, for reference only, not output clip ratio] | Logo Composition=[pure logo/logo+cover anchor/not applicable]
```

For image input, directly record `video_use_mode=not_applicable`; do not make it a selectable question. When video is detected, add 'video usage method' to the same confirmation card.

Inquiry routing retains only these rules: when there are no assets and no description, first let users choose to upload images, upload videos, or input content; judge video usage method and space processing separately; force `preserve_source_space` when locking original clips; image inputs still require confirmation of space processing; subject type only adjusts recommended item order; reference ratio echoes back only without providing 'adaptive'; 'Agent Recommendation' still requires user confirmation; if users choose mandatory text but do not provide the original, the next step only asks for accurate text.

### Fixed Structure for Settings Card

The first confirmation card collects only undecided decisions, with single-choice items and recommended options placed first; users can still input custom answers. Confirm sequentially: whether to keep original environment, rebuild packaged space, or partially mix; whether subject is organized around product, person, logo, or scene; final aspect ratio; 5, 10, or 15 seconds duration; main packaging style; whether readable text is provided by users or proposed by Agent based on facts; and screen text language. If input contains video, additionally ask whether to use the video for re-creation or lock original clip for packaging only. Already-confirmed fields echo directly without re-questioning.

Recommended items for subject packaging are ranked first based on `subject_type`, but cannot auto-confirm for users. Text control defaults to recommending 'input mandatory text'; after users choose 'input mandatory text' but still do not provide text, the next step only asks for accurate text; do not repeat the entire card. Text language still requires confirmation, but it only determines layout roles: mandatory text must be preserved verbatim, and cannot be forcibly translated, supplemented, or replaced to mix layouts. When choosing 'Agent Auto-Match,' first write `SCENE_PACKAGING_COPY` then split `TEXT_WHITELIST`, allowing users to continue modifying text. After choosing 'Agent Recommendation,' first provide one sentence of recommendation reason based on subject, viewing scenario, and copy length, then write to `text_language`.

Settings echo should include assets, video usage method, image processing, subject packaging, aspect ratio, resolution, duration, style, text, subtitles, and music selection.

If fields remain `awaiting`, continue with the same card; do not generate dispatch Prompts.

## 4. Unique Execution Chain After Settings Confirmation

1. Immediately read the five categories of References per Section 1, without using old summaries from the same session.
2. First list `FACTS_FOR_COPY` according to `h3-execution-grammar.md`, then write a coherent, readable product/scenario introduction as `SCENE_PACKAGING_COPY`. Next, use `COPY_TRACE` to extract `COPY_DECK / TEXT_WHITELIST` from the introduction line by line, completing language checks and character budgeting. Do not construct keywords directly from subject names, style names, font actions, or material terms; the introduction does not need to be displayed in full.
3. Lock the subject identity, spatial permissions, and minimum delivery for this session according to `subject-packaging-system.md`. The product must establish a `PRODUCT_PROTECTED_LAYER`.
4. Select the visible font skeleton and 2–4 action mechanisms according to `typography-system-library.md`; then apply the unique materials, states, and locked blocks from the current style Reference.
5. Write music modes, sound materials, and per-state cues according to `music-direction-library.md`.
6. Strictly use the sole Prompt template and global checks defined in `h3-execution-grammar.md`, then execute the exclusive checks for the current subject and style.

## 5. Unique Dispatch

Output only a single `final_h3_prompt` using `working_language`, targeting 5600–6200 characters and never exceeding 7000. Length is counted character-by-character on the actual string, including spaces, punctuation, newlines, and material markers; do not display or execute if it exceeds 7000 or cannot be reliably counted. Automatic compression order: first remove duplicate adjectives → merge duplicate identities/negative boundaries → merge synonymous sentences for adjacent states; preserve accurate wording, timestamps, font roles, material sources, spatial relationships, action chains, and necessary checks. The Prompt shown to users must match the string used for actual video generation exactly, character for character. Resolution defaults to 2K with verification; do not execute if any settings are unconfirmed, Reference is not read in real time, or any global/subject/style check fails.
