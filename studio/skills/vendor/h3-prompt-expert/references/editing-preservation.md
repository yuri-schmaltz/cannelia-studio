# Editing And Source-Video Preservation

Use when editing an existing video or when a video is the base footage.

## Preservation Clause

Start the prompt with a strong source-preservation statement:

```text
@Video1 is the source video to be edited. Strictly maintain @Video1's camera motion, composition, subject action timing, spatial relationships, occlusion relationships, depth of field, lighting direction, frame rate, and overall rhythm unchanged. Only modify the following content: ...
```

## Replacement Rules

- Name the exact old object and exact new object.
- State where it appears and when it changes.
- Preserve original movement path, occlusion, shadow, reflection, contact, and interaction.
- Keep unedited subjects and regions unchanged.

## Background / AR / World Editing

- Match perspective, ground plane, scale, depth of field, light direction, reflections, edge shadows, motion blur, and parallax.
- Virtual elements must obey real scene occlusion and camera shake.
- For AR/reality augmentation, do not regenerate the full scene unless requested.

## Negative Constraints

Target preservation failures: no source camera change, no altered unedited subjects, no background mismatch, no broken occlusion, no lighting inconsistency, no new watermark, no temporal flicker.
