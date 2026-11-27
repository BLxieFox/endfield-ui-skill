# Quality Checklist

Use this before presenting an Endfield-inspired interface.

## Concept

- [ ] The design is original and tied to the user's subject.
- [ ] No official logo, key art, character image, or copied screenshot is used without authorization.
- [ ] The page has a clear message in every viewport.
- [ ] Decoration supports hierarchy rather than filling empty space.

## Visual system

- [ ] Paper/dark/yellow section rhythm is intentional.
- [ ] Acid yellow is reserved for actions, state, and important numbers.
- [ ] Display type and body type have clearly different roles.
- [ ] Metadata is readable and meaningful.
- [ ] At least one graphic is generated from content, such as dot-matrix typography.
- [ ] No generic glass-card or neon-purple SaaS styling has leaked in.

## Layout

- [ ] Fixed navigation is visible during transitions.
- [ ] Section content does not collide with the rail or top status line.
- [ ] Long Chinese headings wrap cleanly.
- [ ] Article/timeline lists adapt to added items.
- [ ] Mobile uses natural scrolling and does not reuse desktop scroll hijacking.
- [ ] At 200% zoom, content remains operable.

## Motion

- [ ] Forward and backward page transitions move in opposite directions.
- [ ] Content reveal direction agrees with navigation direction.
- [ ] The transition is locked and always resets.
- [ ] The loader ends even after a fetch or rendering error.
- [ ] Ambient motion pauses or throttles in hidden tabs.
- [ ] Reduced motion is supported.
- [ ] Hover feedback is not the only way to access information.

## Canvas

- [ ] Canvas uses DPR capped at 2.
- [ ] Dot text rebuilds on resize or content change.
- [ ] Essential copy exists in semantic HTML.
- [ ] Dot canvases are marked decorative where appropriate.
- [ ] The canvas does not block pointer interaction.

## Content/admin

- [ ] One data source controls all repeated content.
- [ ] Simplified Chinese copy uses consistent terminology and punctuation.
- [ ] Mixed English labels have a clear technical or typographic role.
- [ ] Save writes to persistent storage.
- [ ] A failed save is visible to the operator.
- [ ] Admin text is readable without browser zoom.
- [ ] Live preview is scaled, not merely squeezed into a narrow real viewport.
- [ ] Optional access token protects write endpoints.

## Final verification

- [ ] No console errors from project code.
- [ ] No broken local asset requests.
- [ ] Navigation works by click and keyboard.
- [ ] Reload preserves published content.
- [ ] Import/export round-trips.
- [ ] `python scripts/audit_ui.py <project-dir>` passes required checks.
