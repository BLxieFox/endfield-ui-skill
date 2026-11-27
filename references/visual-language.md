# Visual Language

Use this reference when deciding palette, type scale, section composition, or decorative graphics.

## Recognizable traits

The reference style combines editorial art direction with industrial information design:

- Warm, tactile paper rather than pure white.
- Very large display type used as structure, not decoration.
- Acid yellow used as a high-priority signal.
- Technical micro-copy, coordinates, serial numbers, and status labels.
- Asymmetric layouts with deliberate empty space.
- Collaged geometric forms with cut corners and registration marks.
- Dot-matrix and halftone texture derived from content, not a generic background.
- Alternating light editorial spreads and dark instrument-panel sections.

Do not recreate a specific official page composition. Select these traits and rebuild them around the user's subject.

## Color

| Token | Value | Role |
| --- | --- | --- |
| `paper` | `#f3f0e6` | Primary editorial surface |
| `paper-bright` | `#faf8f1` | Raised controls and highlight surface |
| `ink` | `#111312` | Text, borders, dark panels |
| `night` | `#11161f` | Dark HUD surface |
| `night-2` | `#171e2a` | Secondary HUD surface |
| `signal` | `#fff200` | Actions, emphasis, progress, live state |
| `cyan` | `#68e7ff` | Technical/data secondary accent |
| `magenta` | `#ff55c8` | Rare interruption accent |
| `orange` | `#ff7a22` | Warning or warmth accent |
| `green` | `#42e8a4` | Online/positive status |

Rules:

- A viewport should usually have one dominant base plus one signal color.
- Yellow is not a generic highlight; it means interaction, state, or a critical number.
- Cyan and magenta should occupy less than roughly 8% of a composition.
- On dark sections, use off-white and yellow for most readable text. Avoid low-opacity gray for essential body copy.

## Typography

Preferred stacks:

```css
--font-display: "Roboto Black", "Arial Black", "Microsoft YaHei", sans-serif;
--font-body: "Space Grotesk", "Roboto", "Microsoft YaHei", sans-serif;
```

Display:

- Use `font-weight: 900`, tight leading, and negative tracking.
- Latin names may use line-height as low as `0.72`; Chinese headings need slightly more, usually `0.92–1.08`.
- Outline type is useful for a secondary English name, but do not outline primary body copy.
- Use display type to create a silhouette or composition, while retaining semantic heading HTML.

Micro-copy:

- `7–10px` equivalent at 1440px, uppercase, tracked between `0.1em` and `0.18em`.
- Use actual information: `PROFILE // 001`, coordinates, version numbers, timestamps, section counts.
- Avoid meaningless labels whose only purpose is to look technical.

Body:

- Chinese body copy usually needs `12–15px`, line-height `1.7–1.95`.
- English body copy can be `10–14px` depending on density.
- Keep all information legible without hover.

## Layout grid

Desktop:

- Fixed rail: approximately `108px`.
- Safe content area: `calc(100vw - rail)`, with `3.5–5.5vw` lateral padding.
- Use a 12-column mental grid, but allow a section to use 40/60, 35/65, or overlapping compositions.
- Section height: `100svh`.
- Bottom information bars: `42–52px`.

Mobile:

- Remove scroll hijacking.
- Convert the rail into a compact top navigation.
- Allow sections to grow beyond one viewport.
- Keep primary headings below the fixed header.
- Prefer full-width editorial blocks over miniature desktop panels.

## Section archetypes

### Editorial hero

- Paper background.
- Large name or proposition.
- One generated focal graphic.
- HUD annotations and one clear call to action.
- Fixed bottom ticker.

### Identity dossier

- Dark instrument surface.
- One giant dot-matrix word.
- Strong statement on the opposite side.
- Three compact metrics and one manifesto.
- Avoid decorative frames around every element.

### Capability matrix

- Acid-yellow background.
- Data rows with large numeric scores.
- Hover inversion: paper to ink, text to yellow.
- A radar, network, or matrix diagram grounded in real values.

### Trajectory

- Dark navy background.
- Orbit/timeline graphic around a central year.
- Chronological items on an aligned vertical rule.

### Writing/archive

- Editorial paper background.
- Featured article copy on one side.
- A generated dot-matrix cover on the other.
- Compact article index below.
- Do not present articles as generic photo cards.

### Contact

- Full acid-yellow field.
- Oversized three-line proposition.
- Direct email action and minimal footer.
- The most sparse section in the page.

## Decorative grammar

Use at most two or three decoration families in one viewport:

- Dot grid or sampled dot typography.
- Halftone fills.
- Diagonal hazard stripes.
- Registration/crosshair marks.
- Thin measurement rules.
- Clipped panel corners.
- Concentric rings and orbital ticks.
- Barcode-like vertical rules.

Decorations must align to the layout grid or deliberately break it. Avoid randomized stickers and generic “cyber” neon glows.

## Content model

For a personal site, a strong default sequence is:

1. Hero / proposition
2. About / identity
3. Capabilities
4. Experience
5. Selected writing or work
6. Contact

For a product/campaign site:

1. Hero / release proposition
2. Product premise
3. Core capabilities
4. System or process
5. Stories / evidence
6. Call to action

Keep navigation labels short. The editorial chrome can be rich, but navigation must remain obvious.

## Responsive checks

- Long Chinese headings should not collide with vertical labels.
- Display text should reflow by semantic blocks, not by shrinking to unreadable sizes.
- Repeated technical labels may be hidden below 520px if they become noise.
- Generated canvases need a CSS container with explicit dimensions and DPR handling.
- Fixed rail labels need enough contrast and tap area on mobile.

## Avoid

- Copying an official logo, key art, screenshot, or character.
- Purple-blue neon gradients as the dominant style.
- Glassmorphism cards, generic SaaS dashboards, or rounded white cards.
- Walls of micro-copy below 8px.
- Decorative frames with no informational purpose.
- The same 3-card grid in every section.
