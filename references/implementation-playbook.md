# Implementation Playbook

Use this reference when choosing project structure and turning the visual system into a working frontend.

## Start from content

Create a data shape before styling:

```json
{
  "site": { "name": "Name", "role": "Role", "email": "mail@example.com" },
  "nav": [{ "label": "Overview" }],
  "hero": { "dotWord": "CREATE", "statement": "One clear proposition" },
  "skills": { "items": [] },
  "experience": { "items": [] },
  "articles": { "items": [] },
  "contact": { "titleLines": [] }
}
```

Keep all repeated content in this source. A strong template should not require editing five HTML blocks to change one article.

## Preferred project structure

For a dependency-free build:

```text
index.html
styles.css
app.js
content.json
assets/
  fonts/
admin.html        optional
admin.css         optional
admin.js          optional
server.mjs        optional when editing is required
start.bat         optional Windows launcher
```

Use a framework only when the user's existing project or interaction complexity justifies it. The visual system works with plain HTML/CSS/Canvas.

## Build order

1. Semantic section skeleton and navigation.
2. Spacing, type scale, and responsive composition.
3. Data binding.
4. Dot canvases and generated covers.
5. Directional transitions.
6. Loader and ambient motion.
7. Dashboard integration if requested.
8. Accessibility, long-content, and performance passes.

This order keeps the page usable before decorative layers are added.

## Data-first binding

Bind static nodes with stable selectors or IDs. Rebuild repeated lists from data:

- Hero copy and action labels.
- Profile metrics and spec rows.
- Capability rows.
- Experience timeline.
- Article carousel and thumbnails.
- Contact/social links.

Escape user-editable strings when using `innerHTML`. If content contains markup intentionally, use a constrained renderer instead of accepting arbitrary HTML from an editor.

## Canvas requirements

- Add explicit CSS dimensions.
- Use `ResizeObserver`.
- Scale the backing store by device pixel ratio capped at `2`.
- Call `getImageData` only on offscreen text sampling.
- Rebuild dot arrays only when text or size changes.
- Stop or throttle hidden-tab animation.

## Optional editing backend

For a content-managed template, a small JSON-backed Node server is sufficient:

- `GET /api/content`
- `PUT /api/content`
- `POST /api/upload` only when media is genuinely needed
- Atomic or backed-up file writes
- Optional `ADMIN_TOKEN`
- Static file serving

Do not expose arbitrary filesystem access through the API. Validate payload size, MIME type, and content structure.

## Responsive acceptance

Test at minimum:

- `1440 × 900`
- `1232 × 1094`
- `1024 × 768`
- `390 × 844`
- 200% browser zoom on desktop

Check:

- No horizontal overflow.
- Display headings do not overlap fixed chrome.
- Long Chinese article titles wrap without clipping.
- Navigation remains usable during transitions.
- Canvas typography scales with its container.
- Mobile sections can scroll naturally when content is taller than the viewport.

## Accessibility

- Use semantic `h1–h3`, `nav`, `main`, `section`, and `footer`.
- Keep interactive targets at least `40–44px` where practical.
- Provide `aria-current` on the active navigation item.
- Keep a visible native or designed focus state.
- Add `aria-hidden="true"` to purely decorative canvases and HUD graphics.
- Do not make canvas text the only representation of essential content.
- Respect reduced motion.
- Avoid disabling native scrolling on mobile.

## Common failures

- Forward and backward transitions use the same keyframes.
- The full-screen wipe sits above the navigation rail.
- The page scrolls before the wipe covers the old content.
- A wheel-lock handler remains active after an exception.
- Dot canvases render at 1× on Retina displays.
- Dynamic lists desync text, active thumbnail, and generated cover.
- Tiny 6–8px labels carry information that cannot be read without zoom.
- An admin preview scales an iframe incorrectly because its logical width is not fixed.

## Audit

Run:

```bash
python scripts/audit_ui.py path/to/project
```

Treat the script as a consistency check, not a visual design review. Open the page and test the actual motion afterward.
