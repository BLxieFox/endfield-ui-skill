# Admin UI

Use this reference when the site needs an editor or CMS-style dashboard.

## Principle

The dashboard should feel like the control surface for the same fictional/industrial system, but readability outranks decoration. A user must be able to work in it for several minutes without zooming.

## Recommended layout

- Left control rail: near-black, about `244–270px`.
- Center editor: paper workspace, scrollable.
- Right live preview: dark navy HUD panel, roughly `30–34vw` on large screens.
- Top bar: page identity, import/export, undo, save/publish.
- Under the top bar: dirty-state, keyboard hint, schema/version.

At `1080px` and below, hide the preview panel or move it into a drawer. Do not keep shrinking three columns until text becomes unreadable.

## Typography floor

At a 1280px desktop viewport:

- Body base: `14–15px`.
- Navigation title: `12–13px`.
- Navigation English subtitle: `8px`.
- Field label: `10px`.
- Input text: `13px`.
- Section heading inside a form: `14px`.
- Main page heading: `30–34px`.
- Helper text: `9–10px`.

Use small type for metadata only, never for field labels or save status.

## Controls

- Input height: `42–44px`.
- Text areas: at least `96–110px`.
- Use square corners or small `2–4px` radii.
- Focus: paper brighter, ink border, 3px yellow inset rule.
- Save: ink background with yellow text; hover inverts.
- Destructive controls: reserve orange/red only for deletion.
- Dynamic arrays need add, duplicate, delete, move up/down, and collapse.

## Live preview

Use a same-origin iframe with a fixed logical viewport:

- Desktop: `1440 × 900`.
- Mobile: `390 × 844`.
- Scale the iframe with CSS transform inside a clipping shell.
- Send draft content using `postMessage`.
- The public page should accept messages only from the same origin.
- After save, reload preview from persisted content.

## Publishing feedback

Always expose:

- Current backend connection state.
- Unsaved-change state.
- Last published timestamp.
- A success/failure toast near the action or viewport edge.
- Import validation errors.

Do not let a save failure look like success. Do not mark the draft clean until the API confirms the write.

## Security

For local use, no auth can be acceptable. For any reachable deployment:

- Require an `ADMIN_TOKEN` or real authentication.
- Apply write auth to content and upload endpoints.
- Validate JSON shape and size.
- Restrict image MIME types and file sizes.
- Do not trust filenames from the browser.
- Keep the admin route `noindex`.

## Visual language in admin

- Use black navigation and yellow active states.
- Keep the editor surface primarily paper/white for reading.
- Use technical labels for metadata, not every control.
- Use a dark preview canvas to mimic an instrument panel.
- Warning stripes, scanning lines, and crosshairs should be sparse because form clarity dominates.
