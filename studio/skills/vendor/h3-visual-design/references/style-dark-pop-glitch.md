# Dark Film Glitch Style | Dark Pop Glitch

Only read when the user selects 'Dark Film Glitch Style', or explicitly requests dark-pop, cyber-grunge, rap MV, high-contrast black-and-red visuals, underground music magazines, zine collages, film scans, photocopy paper glitches, logo/title card releases, or model release visuals. This style suits portraits, logos, title cards, model names, and strong cover-feel visuals; it is not cheap neon cyberpunk, nor does it turn the subject into a monster.

Core Goal: Combine the realistic high-fashion ad texture of the subject with the printed destruction feel of underground music magazines to create an H3 font packaging piece that feels oppressive, cold, readable, and ready for a cover.

## 1. Fixed Visual DNA

Write before generating the Prompt:

```text
DARK_POP_GLITCH_DNA = {
  mood: cold_controlled_danger + fashion_ad + underground_music_zine,
  palette: deep_black + saturated_blood_red + dirty_white + charcoal_gray,
  texture: 16mm_grain + photocopy_halftone + scan_misalignment + ink_bleed + exposure_burn,
  cut_language: hard_cut + jump_cut + single_frame_insert,
  glitch_rule: impact_only_then_restore,
  final_form: high_contrast_magazine_cover_lockup
}
```

- Black is not an empty background; it is deep gray-black studio lighting, charcoal paper surfaces, scan shadows, and ink layers. Red only serves brand title cards, crack light, color offset, and final cover highlights.
- Glitch effects serve as visual impact for only frames 1–6; after each glitch, the subject identity, logo/title card spelling, and main composition must be restored.
- The entire piece uses hard cuts, jump cuts, single-frame inserts, and brief flashes; do not use fades, soft dissolves, dreamy halos, or continuous RGB glitch beds.
- Reference aesthetics come from 90s/00s independent music magazines, photocopy paper, film scans, rap MV covers, and zine collages; do not generate cyber cities, rainbow neon, game UI, or pseudo-code interfaces.

## 2. Subject and Logo/Title Card Protection

This style is commonly used for `subject_mode=logo_motion_stage`, portrait covers, model release visuals, or subject + large title card combinations. First establish:

```text
IDENTITY LOCK:
- logo_layout_type: pure_logo | logo_with_cover_anchor | not_logo
- protected subject: [face/product/logo/name/scene facts]
- protected wordmark: [exact spelling/case if provided]
- readable moments: [time ranges where subject and wordmark are fully clear]
- permitted damage: packaging layer, shadow, background, scan layer, printed carrier
- forbidden damage: facial structure, logo geometry, letter order, product parts, scene identity
```

- Logos, brand names, model names, and background titles must be complete, clear, and correctly spelled at least once; motion blur, overprint, scan misalignment, or color offset are allowed, but letter structure cannot be altered or garbled text generated.
- First determine `logo_layout_type` from reference images: pure logos follow character outlines, counters, scans, materials, and reassembly; logo + subject/object combinations follow 'title card dominant + cover anchor protection'. Do not let users make extra selections.
- Portraits maintain facial features, hairstyle, front/side identity, and restrained expressions; do not turn them into skeletons, monsters, or robots, exaggerate mouth opening, or alter age, gender, or facial structure.
- Products/logos must not shatter, melt, become transparent, or have parts disassemble; cracks, particles, ink stains, and scans only affect lighting, background, packaging surfaces, or reflection layers.
- If the user provides a first frame/reference image, the first-frame composition, subject outline, main color, and key title cards must continue; camera movement grows from this image's space without starting a new background.
- When `logo_motion_stage` encounters clear portraits, sculptures, animals, products, or objects, treat them as 'title card dominant + cover anchor': the logo/model name determines the font system and layout rhythm, while the subject determines cover oppression, depth of field, and final freeze; do not crowd the subject into a corner sticker, nor let large text continuously cover the subject's face, outline, or key materials.

## 3. Font and Layout System

```text
TYPE CAST:
- Display A: [exact brand/model/title]; bold narrow sans-serif, compressed grotesk, modular square black, or heavy Chinese black; carries large background title cards, full-screen hero, and main cover titles.
- Display B: [different exact phrase]; black-white-red magazine subtitles, vertical phrases, sidebar titles, or high-contrast editorial text; carries impact states and local macro shots.
- Utility: [real short labels]; monospaced or neutral narrow small text, writing only real or user-approved short labels, numbers, and edge scan marks.
- Marks: crop lines, scan numbers, halftone dots, overprint crosses, edge printing marks, black ink stains, film scratches; Marks do not fake data.
```

- Display A must be fully readable first before entering slicing, overprinting, motion blur, or occlusion; do not scatter text from the start.
- When mixing Chinese and English, Chinese handles main information or emotional anchors, while English handles independent editorial labels; do not translate the same sentence line by line, nor fill space with isolated English words.
- The final cover stacks only a small amount of information: such as model names provided by the user, real numbers, release tags, or short labels like `NEW VIDEO MODEL` allowed by requirements; do not fabricate prices, dates, awards, media names, or CTAs.
- If the whitelist contains only a few words like logos/model names, do not fill the screen repeatedly with the same word across Display A/B/Utility; Display B can change to local counter outlines, contours, low-contrast repetition fields, or non-readable graphical slices of the same title card, Utility can be omitted, and density is carried by Marks and camera cuts.

## 4. Glitch Art Action Library

Select only 1–2 glitch actions per state and specify trigger, duration, and reset:

- `Negative flash`: Insert one frame of high-contrast black-and-white negative film, then immediately hard cut back to the main image.
- `Scan tear`: Split the subject/title card packaging layer into extremely thin horizontal slices, offset by 2–4 frames, then reset; main structure remains unchanged.
- `Registration offset`: Red/black/white overprint offsets once, with small offset amount, restoring clarity in the next frame or on the next beat.
- `Photocopy rip`: Photocopy paper tear edges, scan lines, or ink layers serve as transitions, tearing only the packaging surface, not faces, logos, or products.
- `Halftone macro`: Hard cut to 2–4 frames of eyes, title card edges, material textures, or halftone dot macros, then cut back to main composition.
- `Exposure burn`: Localized red/white exposure burn for 0.10–0.25 seconds, sweeping only over highlight edges or title edges, not swallowing the subject.
- `Particle recoil`: Black particles or red glowing dust spray from shadows, cracks, or background text edges then suck back; subject remains complete at the end.

Prohibit continuous full-screen glitches, garbled text filling the screen, random HUDs, RGB rainbow ghosting, long-duration strobing, blood/organs, cartoon rendering, and subject identity drift.

## 5. 15-Second State Structure

```text
STATE 1｜0.0–3.0s｜STILL PRESSURE
Extend the first frame/main composition for 0.6–1.2 seconds, then enter a logo-only or partial title card abstract state: counters, horizontal scans, red energy lines, or inverted title cards become the main image. The subject/cover anchor can temporarily retreat into shadow or be hard-cut away, but identity remains unchanged. At 2.0–2.8s, insert one frame of black-and-white negative film.

STATE 2｜3.0–6.0s｜SCAN TEAR / WORDMARK SHOCK
First reshoot triggers scan tear: packaging layer horizontal slices offset then quickly reset. Hard cut to subject local, logo edge, or title card macro; red cracks/overprint offsets appear once on the beat, then return to medium-close shot. If Display A becomes 75%–110% Hero, sustain only 0.55–0.8 seconds and remain fully readable, immediately retreat to background or boundary, not long-term press cover anchor.

STATE 3｜6.0–10.0s｜ZINE COLLAGE ATTACK
Insert 2–4 very short hard cuts of halftone macros, photocopy paper tears, black-and-white flash photos, title card locals, and material textures; each 2–4 frames. Photocopy paper and dots can only be inserts or local carriers, not turning the whole segment into a bright collage poster. Main camera can slightly orbit or push in lightly to form real space parallax; subject remains cover anchor, main title card still recoverable.

STATE 4｜10.0–13.0s｜RED IMPACT
Music's strongest beat lets red cracks, title drag shadows, particle spray, or exposure burn explode simultaneously. Display A is briefly stretched by shockwave but remains recognizable; subject/cover anchor must return to center or stable main depth of field, forming 'title card event hits subject' causality. Can add a short spoken line confirmed by user or screen title, action minimal, tone calm.

STATE 5｜13.0–15.0s｜MAGAZINE COVER FREEZE
All particles hover or recover, music empties, only low-frequency aftershocks remain. Camera pulls back to near first frame/main cover composition; subject, logo/title card, Display A, small Utility, and printing marks lock into high-contrast magazine cover, stable 1.0–1.4 seconds, final beat lands.
```

Short duration compression: 6–8 seconds retain `Still pressure → Scan tear → Red impact → Cover freeze`; 9–12 seconds retain four segments; 13–15 seconds fully execute five segments.

## 6. Source Video/Image-to-Video Permissions

### Lock Source Video, Only Package

- Maintain source video camera, editing, speed, subject, logo, color grading, and sound; add black-red titles, halftones, scan layers, printing marks, and short glitches only on packaging layer.
- Do not change source video background text, nor re-shoot source content into another MV; all glitches must reset within 2–6 frames.

### Based on Video Secondary Creation / Fictional Reconstruction / Image-to-Video

- Can establish black-gray studio, underground magazine paper surface, large background title cards, slight orbit, and final cover, but must inherit subject identity, first-frame composition, title card spelling, and main color relationships.
- Image-to-video treats reference image as accurate starting frame; 0-second image first looks like reference image, subsequent motion is micro-push, hard cut, scan, particles, and cover landing, not suddenly changing scenes.
- Rebuilding the cover art is not about repeating the same full cover for 15 seconds. At least once in the first half, you must depart from the full cover and enter states such as typography close-ups, abstract scans, energy lines, macro shots, or negative film; then recover these elements into the final cover.

## 7. Audio-Visual Synchronization

Read the 'dark-film-glitch' branch from `music-direction-library.md`. Sound must act like triggers in the edit:

```text
0.0–3.0s: low synth descent + tape hiss + close breath / room pressure.
3.0–6.0s: distorted 808 hit + scan zap + short reverse inhale, tied to scan tear.
6.0–10.0s: dry industrial metal hit + film projector rattle, tied to hard-cut inserts.
10.0–13.0s: strongest sub impact + exposure burn + particle blast, then immediate space.
13.0–15.0s: low-frequency aftershock + one final dry flash/camera hit for the cover freeze.
```

If the original footage contains dialogue or designated sound, keep the original audio first; add new sound effects only briefly at glitch points, hard cuts, or when the cover lands, ensuring they do not overpower human voices or brand names.

## 8. Locked Blocks Directly Writable into H3 Prompts

```text
DARK POP GLITCH LOCK:
Build a realistic dark-pop / cyber-grunge editorial packaging video, combining high-fashion subject lighting with underground music zine print damage.
PALETTE: deep black / charcoal gray / saturated blood red / dirty white. No rainbow neon and no cheap RGB glitch.
TYPE: Display A is the exact Logo/model/title in heavy condensed sans or modular bold black type; Display B is a different editorial phrase; Utility contains only verified short labels.
SPARSE TEXT RULE: if the text whitelist contains only Logo/name/model text, do not duplicate it as multiple large readable layers in every state; use glyph counters, crop fields, scan slits, silhouettes and non-readable print marks for density.
ANCHOR RULE: when a visible person/object cover anchor exists, keep it as the protected center of pressure and depth; type may briefly pass foreground but must restore clear anchor visibility.
GLITCH: use hard cuts, jump cuts, 1-frame negative flash, 2–4-frame scan tear, red/black registration offset, halftone macro, photocopy rip and short exposure burn. Every glitch restores subject identity and exact wordmark spelling immediately.
IDENTITY: preserve face/product/logo geometry, first-frame composition, hair/silhouette/material/color and all exact text. Do not mutate into skull, monster, robot, random letters or new background words.
FINAL: resolve into a high-contrast magazine cover freeze with readable subject, readable wordmark, small print marks and one clean final beat.
```

## 9. Pre-Dispatch Checklist

- Are black, charcoal gray, blood red, and dirty white explicitly used instead of neon-colored cyberpunk aesthetics?
- Are the logo, model names, background typography, and all required text at least once fully legible and correctly spelled?
- Do people/products/logos maintain their identity without becoming monstrous, robotic, melting, disassembled, or structurally altered?
- If there are character/object cover anchors, do they consistently occupy the oppressive center or final cover center rather than being pushed out of frame by large text for extended periods?
- Does the first half include at least one transition into typography close-ups/abstract scans/energy/macro states instead of repeating the full cover for 15 seconds?
- Are rare texts avoided from being repeatedly duplicated as large-screen fillers, with density instead managed through non-readable marks, letter cavities, cropping, scanning, and lens states?
- Is the glitch brief, countable, and resettable rather than continuous noise or garbled text?
- Are hard cuts, jump cuts, single-frame inserts, and macro shots used instead of soft transitions?
- Is there a 13–15 second cover freeze, minimal real utility, and final landing plate?
- Does image-to-video start accurately from the reference image, using its composition, subject, and typography as anchors for the entire piece?
