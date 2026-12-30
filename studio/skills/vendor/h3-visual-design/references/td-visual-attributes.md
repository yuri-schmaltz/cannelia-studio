# Visual Style Attributes Reference

> **Purpose**: Extracted **quantifiable visual attributes** from 17 reference images, serving as a style layer reference for AI video generation prompts.
> **Excludes** content commonalities (characters/scenes/themes) — only consolidates **visual processing methods**.
> **Referenced via prompt snippets by the `td-cv-tracking` route as needed**.

---

## 1. Color

### 1.1 Overall Saturation
- **Status**: Low saturation (approximately 30-50%)
- **Prompt Description**: `low saturation palette`, `desaturated tones`, `muted colors`, `faded color`
- **Avoid**: ❌ Highly saturated vibrant colors (pure red/pure blue/pure yellow), ❌ Flat colors

### 1.2 Color Temperature Split / teal-orange grading
- **Status**: Must be present — **this is the most consistent color characteristic in the reference library**
- **Mechanism**: Cool shadows (cyan/blue/cool green) + warm highlights (orange/pink/yellow)
- **Intensity**: Moderate (not extreme teal/orange, but rather a "natural tendency")
- **Prompt Description**: `teal-and-orange color grading`, `cinematic color split with cool shadows and warm highlights`, `split toning with cool shadows / warm highlights`

### 1.3 Dominant Hue
- **Status**: Single hue dominance
- **Common**: Blue/cyan/gray-blue
- **Mechanism**: The image has a unified tonal tendency, **not a mix of multiple hues**
- **Prompt Description**: `blue-dominant color palette`, `monochromatic-leaning with cool tone`

### 1.4 Black Point
- **Status**: Compressed but not pure black
- **Value**: Black point raised to 5-15 (vs. pure 0)
- **Prompt Description**: `lifted blacks`, `crushed but not pure black`, `shadows hold a touch of color`
- **Avoid**: ❌ Pure black everywhere

### 1.5 Highlight
- **Status**: Soft, not blown out
- **Prompt Description**: `rolled-off highlights`, `preserved highlight detail`, `no blown-out whites`
- **Avoid**: ❌ HDR look (overexposure + all-white highlights)

---

## 2. Contrast

### 2.1 Overall Contrast
- **Status**: Medium-high contrast
- **Value Range**: Contrast +20 to +40 (vs. default 0)
- **Prompt Description**: `high contrast`, `deep blacks with preserved highlights`, `strong contrast but not crushed`

### 2.2 Shadow Density
- **Status**: Few details in dark areas; large regions directly blacked out
- **Function**: Serves as a compositional element (silhouette feel)
- **Prompt Description**: `dark shadows with little detail`, `silhouette composition`, `subjects as shapes in shadow`

---

## 3. Texture

### 3.1 Film Grain ⭐⭐⭐
- **Status**: **Must be present** — the most consistent attribute across all 17 images
- **Intensity**: Medium-high
- **Prompt Description**: `heavy film grain`, `analog texture`, `35mm film grain`, `high ISO noise`, `grainy photographic look`
- **Importance**: This is the **core hallmark** of this reference library, even more important than color

### 3.2 Vintage Artifacts
- **Status**: Appears with 50% probability
- **Types**: Scratches, halftone dots, vignetting, fading, color shifts
- **Optional Prompt Description**: `subtle vintage artifacts`, `light scratches and dust`, `slight color shift, aged film look`, `risograph print texture`
- **Avoid Overdoing**: ❌ Scratches covering the entire screen, ❌ Strong speckles

### 3.3 Edge Treatment
- **Status**: Common
- **Type**: Slight vignette, edge softening (lens diffusion)
- **prompt description**: `subtle vignette`, `soft lens diffusion at edges`, `slight falloff at frame edges`

### 3.4 Sharpness
- **Status**: Moderate (not pursuing extreme sharpness)
- **prompt description**: `natural sharpness`, `not over-sharpened`, `organic detail`
- **Mechanism**: Grain + vintage imperfections naturally reduce the sense of sharpness

---

## 4. Lighting

### 4.1 Style
- **Status**: Cinematic lighting
- **Mechanism**: Single strong light source / side lighting / backlighting
- **prompt description**: `cinematic lighting`, `single key light`, `side-lit or backlit subject`, `moody dramatic lighting`

### 4.2 Silhouette
- **Status**: Common
- **Mechanism**: Subject as silhouette, few details in shadows
- **prompt description**: `silhouette composition`, `subject against bright background`, `subjects as dark shapes`

### 4.3 Mixed Color Temperature
- **Status**: Common
- **Mechanism**: Cool and warm light sources coexist (stage lights / indoor lights / neon)
- **prompt description**: `mixed color temperature lighting`, `cool ambient + warm practical light`, `multiple light sources of different temperatures`

---

## 5. Lens & Optics

### 5.1 Depth of Field
- **Status**: Shallow depth of field
- **prompt description**: `shallow depth of field`, `subject in focus, background bokeh`, `cinematic portrait lens feel`

### 5.2 Lens Imperfections
- **Status**: 40% probability
- **Type**: Flare, light leak, slight highlight bloom
- **prompt description** (optional): `subtle lens flare`, `light leak`, `highlight bloom from bright light source`

---

## 6. Post-Processing Summary

| Dimension | Status |
|---|---|
| Tone Curve | lift blacks, roll-off highlights |
| Saturation | Reduce by 30-50% |
| Grain | Medium to high intensity (mandatory) |
| Vignette | Slight |
| Sharpening | No sharpening or slight |
| Cool/Warm Separation | teal shadows / orange highlights (mandatory) |
| Vintage Imperfections | Optional 50% |
| Shadows | Compressed + large black areas (silhouette feel) |
| Highlights | Soft, retaining detail |

---

## 7. Style Keywords (to be directly inserted into prompt)

`filmic` / `lo-fi` / `indie` / `retro` / `cinematic` / `35mm film` / `analog photography` / `magazine editorial` / `fashion editorial` / `Kodak Portra`-like / `Fuji 400H`-like

---

## 8. Negatives (what to avoid)

- ❌ High saturation and vivid colors
- ❌ Clean digital look (no grain)
- ❌ Flat lighting (no shadow contrast)
- ❌ Uniform color temperature (no cool/warm separation)
- ❌ Over-sharpening
- ❌ HDR look (overexposed + all highlights blown out)
- ❌ Dead black shadows
- ❌ Flawless perfection (retain the texture of "imperfection")

---

## 9. How to Use This Library

### 9.1 Direct Reference in Prompt (Concise Version)

```text
[Visual style]
- Low saturation, desaturated palette
- Teal/orange split tone color grading (cool shadows, warm highlights)
- Strong film grain (35mm analog feel)
- High contrast with lifted blacks, preserved highlights
- Cinematic single-key lighting, mixed color temperature
- Shallow depth of field, subtle vignette
- Style keywords: filmic, lo-fi, cinematic, indie
```

### 9.2 Overlaying TD/CV Tracking Performance

The five elements of the TD/CV route (box/line/number/inversion/synchronization) remain unchanged;
The 'color/contrast/texture' of the underlying video follows this reference;
Final effect = 'TD tracking visualization + filmic color grading'.

After the `[Technical]` section of the baseline prompt for the TD/CV route, append:
```text
[Visual style — pull from `td-visual-attributes.md`]
Apply the visual style reference: desaturated palette, teal/orange split tone, strong film grain, cinematic single-key lighting, shallow depth of field, lifted blacks, subtle vignette.
```

### 9.3 User Input Mapping

When users mention style keywords in Q2, map them to specific parameters using this reference library:

| User Phrasing | Mapped Parameter |
|---|---|
| Apocalypse/Desert | High contrast + deep shadows + blue-green cool tones + strong grain |
| Cyberpunk | Strong neon + purple-pink + high contrast + highlight bloom |
| Minimalist | Clean + bright + negative space + weak grain (or none) |
| Retro Film | Heavy grain + color cast + vignette + scratches |
| Black & White | Full desaturation + high contrast + compressed shadows |
| Hong Kong Style/Retro | Orange-yellow warm tones + medium grain + retro color cast |
| cyber/digital coolness | Blue-green + high contrast + clean (less grain) + neon |

### 9.4 Free Combination

This library is modular:
- 'Apocalypse + B&W' → B&W + Apocalypse (high contrast, deep shadows)
- 'Retro + Cyberpunk' → strong grain + purple-pink neon
- 'Minimalist + B&W' → B&W + low contrast + clean

Most combinations users can imagine can be assembled.

---

## 10. Metadata

- **Number of Reference Samples**: 17 images
- **Source**: Provided by user ('my_favorite_styles.zip')
- **Attribute Extraction Method**: Visual observation + industry-standard descriptions from style photography/color grading
- **Excluded**: Content/genre/mood analysis—that's a different category of issue
- **Maintenance**: v1; can be continuously supplemented and adjusted based on user feedback
