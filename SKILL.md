---
name: endfield-ui
description: Create original industrial sci-fi editorial web interfaces inspired by Endfield-style paper textures, HUD typography, dot-matrix graphics, and directional page transitions. Supports Simplified Chinese UI copy and documentation. Use for landing pages, portfolios, campaign sites, and matching content dashboards; not for copying proprietary game artwork or reproducing a live website pixel-for-pixel.
metadata:
  short-description: Industrial editorial interfaces with dot-matrix motion
---

# Endfield UI

Build an original, production-quality web experience with the visual logic of the Endfield official site: editorial paper surfaces, condensed display type, acid-yellow industrial accents, HUD annotations, halftone/dot-matrix imagery, clipped panels, and deliberate full-screen transitions.

Treat the official site as a style reference, not an asset source. Do not reuse its logo, character art, screenshots, proprietary typography, or a 1:1 page composition. Preserve the user's product identity and replace content with original or user-supplied material.

## Outcome

The finished interface should feel engineered rather than merely decorated:

- One strong visual idea per viewport.
- Dense details remain subordinate to a clear reading path.
- Motion explains navigation direction and hierarchy.
- Dot-matrix graphics are generated or CSS-based, not pasted as generic images.
- Desktop and mobile are both intentionally composed.
- If a dashboard or editor accompanies the site, it uses the same visual system rather than a generic admin theme.

## Route the task

- For a new site, portfolio, or landing page, start from `assets/starter-template/` and read `references/visual-language.md`.
- For page transitions, loaders, point fields, or scroll behavior, read `references/motion-system.md`.
- For architecture, responsive rules, canvas implementation, and quality checks, read `references/implementation-playbook.md`.
- For a content dashboard or editor, read `references/admin-ui.md`.
- For Simplified Chinese copy, typography, or bilingual labels, read `references/chinese-localization.md`.
- Before delivery, use `references/quality-checklist.md` and run `scripts/audit_ui.py <project-dir>`.

## Core visual contract

Use these as a coherent system, not a checklist of random ornaments:

- **Base:** warm paper (`#f3f0e6`) or near-black navy (`#11161f`), never both at equal visual weight in the same viewport.
- **Signal:** acid yellow (`#fff200`) marks interaction, state, and important numbers.
- **Secondary accents:** cyan (`#68e7ff`), magenta (`#ff55c8`), and orange (`#ff7a22`) should appear sparingly.
- **Type:** oversized black display headings, compact uppercase technical labels, readable body copy. Chinese UI copy can use a heavy CJK sans while Latin labels use a condensed grotesk.
- **Structure:** a fixed navigation rail, numbered sections, HUD labels, registration marks, clipped corners, and thin rules create the engineered frame.
- **Texture:** halftone dots, dot-matrix words, diagonal hazard stripes, paper grain, and fine grids add depth. They must support composition rather than fill empty space.
- **Imagery:** prefer original typography, abstract data systems, silhouettes, geometric constructions, or user-provided media. Avoid default stock-photo collages.
- **Language:** when the user writes in Simplified Chinese, use Simplified Chinese for primary copy and reserve English for technical labels, version numbers, coordinates, and short display words.

Read `references/visual-language.md` before choosing dimensions, palettes, or content patterns.

## Workflow

1. **Define the content spine.** Decide the 4–7 full-screen sections, the navigation order, and the one primary message or action per section.
2. **Choose a visual rhythm.** Alternate paper, dark HUD, acid-yellow, and editorial content views. Do not use the same card grid in every section.
3. **Choose motion direction.** Loading reveal, section entry, page transition, and hover feedback should each have a distinct role. Downward page changes must move opposite to upward page changes.
4. **Build the frame.** Establish fixed chrome, safe content widths, heading scale, section numbering, and responsive behavior before adding decorative layers.
5. **Create generated graphics.** Use Canvas for sampled text made from dots and CSS for grids, hatch marks, clipped panels, and halftone fills.
6. **Connect content.** Keep editable data in one source. Use plain data binding for a static page or a small JSON-backed API when an editor is requested.
7. **Verify.** Test every section at desktop and mobile widths, both navigation directions, keyboard navigation, reduced motion, empty content, long text, and reload persistence.

## Starter template

Copy `assets/starter-template/` into the target project when a working foundation is useful:

```text
index.html       semantic page shell
styles.css       full visual system and responsive behavior
app.js           data binding, dot canvases, and directional transitions
content.json     editable copy and list data
assets/fonts/    bundled open-source fonts
```

Replace sample names, article copy, colors, and coordinates. Keep the structural ideas; do not keep the sample identity.

## Non-negotiables

- Never let the page transition cover or hide the fixed navigation; the rail must remain above the overlay.
- Use `wipeDown` for forward/downward paging and `wipeUp` for backward/upward paging.
- Disable scroll hijacking below the mobile breakpoint; use natural vertical scrolling there.
- Honor `prefers-reduced-motion`.
- Do not rely on canvas alone for essential text. Provide semantic HTML text for content and accessibility.
- Do not hide the only interactive affordance behind hover.
- Do not ship remote images without a deliberate fallback or local replacement.
- Do not introduce a framework or dependency unless it materially improves the requested result.
- Use Simplified Chinese consistently when requested. Keep terminology, punctuation, date format, and mixed-language rules coherent across the site and its editor.

## Final acceptance

The page should remain recognizable with all decorative lines, scans, and hover states removed. If the composition loses its hierarchy at that point, fix the typography and spacing before adding effects back.
