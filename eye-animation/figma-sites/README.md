# An I for an Eye in Figma Sites

Code layers in Figma Sites take one file, so this folder has a single
self-contained component: `EyeSite.tsx` (engine + components, ~31 KB).

## Setup

1. In your Site, add a **code layer** where the big eye should sit, and size it
   (e.g. full width, one screen tall).
2. Open its code, delete what's there, and paste the whole of `EyeSite.tsx`.
3. Publish or preview.

The layer shows the big eye centred in the layer. The small logo eye is added
to the page itself (top left, fixed), so it stays put while you scroll and
appears once the big eye has scrolled off screen. Clicking either eye switches
dark/light.

## Making the rest of the page switch colours

The eye sets two CSS variables on the page: `--eye-bg` and `--eye-fg`.
Anything drawn with normal Figma fills (frames, text) keeps its fixed colour,
because Figma fills can't use CSS variables. Options:

- Leave page/frame fills **empty (transparent)**, so the page background,
  which the eye controls, shows through. Text still needs to flip, though.
- Put text and sections that should flip inside code layers that use
  `var(--eye-fg)` / `var(--eye-bg)`.

Test this early with one transparent frame and one text layer: it decides how
much of the site you can build visually in Sites versus in code (or in Make).

## Changing settings

- Quick: edit `EYE_CONFIG` near the top of the pasted file (paste tuned JSON there).
- Logo size/position: edit `<EyeLogo />` at the bottom, e.g. `<EyeLogo size={48} top={24} left={24} />`.
- Proper: change `eye.js` (or `figma-make/EyeTheme.tsx`), run `node build-make.mjs`,
  and paste the new `EyeSite.tsx` into the code layer again. Don't edit
  `EyeSite.tsx` directly: it is overwritten by the build.

## Limits

- Use one eye code layer per page. On other pages, a code layer with only the
  logo works too: replace the default export's body with `<EyeLogo />`
  (it then controls the page colours itself).
- The theme isn't remembered between pages or reloads; every page starts dark.
