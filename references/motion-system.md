# Motion System

Use this reference when implementing loading, page transitions, scrolling, Canvas dot fields, or reveal behavior.

## Motion hierarchy

Each motion layer should answer a different question:

1. **Loader:** Is the system ready?
2. **Section transition:** Which direction am I moving?
3. **Content reveal:** What should I read first?
4. **Ambient motion:** Is the surface alive?
5. **Hover/feedback:** What can I interact with?

Do not make every layer use the same slide-in animation.

## Directional page transitions

Forward and backward navigation must not use the same wipe.

CSS:

```css
.transition {
  position: fixed;
  inset: 0;
  z-index: 170;
  pointer-events: none;
  visibility: hidden;
}

.transition.is-active { visibility: visible; }

.transition__layer {
  position: absolute;
  inset: 0;
  transform: translateY(-102%);
}

.transition[data-direction="down"] .transition__layer {
  animation: wipeDown 0.82s cubic-bezier(.76, 0, .24, 1) both;
}

.transition[data-direction="up"] .transition__layer {
  animation: wipeUp 0.82s cubic-bezier(.76, 0, .24, 1) both;
}

@keyframes wipeDown {
  0% { transform: translateY(-102%); }
  38%, 55% { transform: translateY(0); }
  100% { transform: translateY(102%); }
}

@keyframes wipeUp {
  0% { transform: translateY(102%); }
  38%, 55% { transform: translateY(0); }
  100% { transform: translateY(-102%); }
}
```

Layer the wipe with three colors, for example yellow, ink, then paper. Stagger each by `55–70ms`.

During transition:

- Set the direction before adding `.is-active`.
- Change the section under the covered middle frame, around `300–340ms`.
- Remove the overlay after `850–1000ms`.
- Reset any transition lock in `finally`-equivalent control flow.

## Fixed navigation above transition

The fixed rail is part of the experience and should remain visible while the page changes.

```css
.transition { z-index: 170; }
.rail { z-index: 190; }
```

Do not place the rail below a full-screen transition layer. If it disappears, navigation loses continuity.

## Content reveal direction

Forward navigation should bring content upward; backward navigation should bring content downward.

```css
body[data-scroll-direction="up"] .panel.is-inview .reveal {
  animation-name: revealDown;
}
```

Keep stagger delays short, generally `60–90ms`, and avoid sequencing more than five major elements.

## Desktop scrolling

One wheel gesture changes one section:

- Ignore tiny trackpad deltas below approximately `8px`.
- Prevent default only on desktop.
- Lock during the transition.
- Support arrows, Page Up/Down, Home, and End.
- Update the URL hash only after the target section is selected.

Mobile:

- Do not intercept wheel or touch scrolling.
- Use natural document scroll.
- Use `scroll-snap-type: y proximity`, not mandatory snapping, when sections may exceed one viewport.
- Keep a fixed header but avoid `100vh` panels for long content.

## Loading sequence

A strong default sequence is:

1. `0–55%`: status/readout changes.
2. `55–90%`: dot alignment or grid calibration message.
3. `90–100%`: ready.
4. Hold for `150–250ms`.
5. Clip the loader upward or wipe it away over `800–1000ms`.
6. Reveal the first panel.

Keep the loader under roughly `2.5s` on a normal connection. Skipping or shortening it is appropriate for repeat visits or reduced motion.

## Canvas point field

Use a fixed, pointer-events-none canvas behind or above content.

Recommended:

- DPR cap: `2`.
- Grid spacing: `24–28px`.
- Pointer radius: `95px` mobile, `140–160px` desktop.
- Render at approximately `30fps` by throttling frames.
- Change color and blend mode by section theme.
- Add a slow scanning band for ambient motion.
- Avoid per-frame allocation of large arrays.

## Dot-matrix typography

1. Draw text into an offscreen canvas using the actual display font.
2. Read pixel alpha data.
3. Sample every `4–6px`.
4. Create dots from filled pixels.
5. Reveal by x-position with slight random delay.
6. Apply a low-amplitude wave during entry.

This produces typography tied to the chosen word rather than a generic dotted background. Preserve a semantic HTML heading elsewhere, and mark the canvas `aria-hidden="true"`.

## Parallax

Use small pointer translations:

- Focal text: `±20px`.
- Orbit/background: `±12–18px`.
- Main visual: `±5–13px`.

Avoid strong 3D tilt on text-heavy layouts. On touch devices, disable pointer parallax.

## Reduced motion

At minimum:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
```

Also shorten the loader and use immediate section scrolling.

## Performance

- Pause ambient animation when the document is hidden.
- Do not run a full-canvas redraw at 60fps if 30fps is visually sufficient.
- Avoid large blurred layers under moving elements.
- Use transforms and opacity for motion; avoid animating layout properties.
- Redraw dot typography only on resize, content change, or initial intersection.
- Test on a narrow laptop viewport, not only at 1920px.
