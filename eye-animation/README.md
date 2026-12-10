# An I for an Eye

A scroll-driven intro. A closed eye (white on black) opens as you scroll, the page inverts to black on white, and the open iris keeps moving the way a real eye does on its own: saccades, drift, tremor, pupil breathing and torsion.

It uses vanilla JS and one inline SVG, with no dependencies. Gzipped, `eye.js` is about 7 KB, comments included.

| File | Purpose |
|---|---|
| `eye.js` | Geometry, morphing, scroll mapping, and micro-motion. Holds `DEFAULTS`. |
| `eye.css` | Color variables, sticky stage and SVG styling. |
| `tuner.js` | Debug panel. **Development only.** |
| `index.html` | Demo page, dot pupil. |
| `index-hole.html` | Demo page, hole pupil (the ring's empty center is the pupil). |
| `index-click.html` | Demo page, hole pupil, opens on click instead of scroll. |
| `index-final.html` | Final layout: click-to-toggle centerpiece, plus a small logo eye top left once the big one scrolls away. Either eye switches dark/light. |
| `figma-make/` | React version for Figma Make: `EyeTheme.tsx` + generated `eyeEngine.ts`. See its README. |
| `figma-sites/` | Single-file version for a Figma Sites code layer: `EyeSite.tsx` (generated). See its README. |
| `build-make.mjs` | Regenerates `figma-make/eyeEngine.ts` and `figma-sites/EyeSite.tsx` from `eye.js` (`node build-make.mjs`). |

Run the demo through any static server (some browsers block local scripts over `file://`):

```bash
python3 -m http.server 5178
```

Then open http://localhost:5178 and press **D** to show or hide the panel.

## Embedding

```html
<link rel="stylesheet" href="eye.css">

<section class="eye-intro" id="intro">        <!-- scroll track; height is set from config -->
  <div class="eye-stage">                     <!-- sticky, 100vh -->
    <div class="eye-mount" id="eye"></div>    <!-- the SVG is rendered here -->
  </div>
</section>

<script src="eye.js"></script>
<script>
  const eye = Eye.create({
    mount: '#eye',        // required
    section: '#intro',    // scroll track; progress = how far it has scrolled past the viewport
    target: document.documentElement, // where --eye-bg / --eye-fg / --eye-p are written (default <html>)
    label: 'An eye opening',
    config: { /* optional partial overrides */ },
  });
</script>
```

Style the rest of the site with the variables it writes:

- `--eye-bg` and `--eye-fg` are the current background and foreground. `eye.css` applies them to `html, body`.
- `--eye-p` is the progress from 0 to 1. The demo uses it to fade out the "Scroll" hint.

### API

`Eye.create()` returns an object with:

- `config` and `state`, both live.
- `setProgressOverride(p | null)`: forces a progress value, or releases it with `null`.
- `applyConfig(partial)`
- `resetConfig()`
- `destroy()`

## Click trigger

Pass `trigger: 'click'` to open the eye on click instead of scroll. No scroll track is needed:

```html
<div class="eye-stage">
  <div class="eye-mount" id="eye"></div>
</div>
<script>
  const eye = Eye.create({
    mount: '#eye',
    trigger: 'click',
    clickTarget: '#eye',             // optional: the element that listens for clicks (default: mount)
    clickLabel: 'Open the eye',      // optional: accessible name for that element
  });
</script>
```

- The click target becomes a keyboard-focusable button, so Enter and Space work too. It gets `aria-pressed` and an `is-open` class.
- Progress animates over `click.openDuration` and `click.closeDuration`, and the lids follow the same `scroll.easing` curve. The iris reveal, inversion and micro-motion behave exactly as in the scroll version.
- With `click.toggle` on, a second click closes the eye. With it off, the eye stays open.
- With reduced motion, the eye opens and closes instantly.
- You can also call `eye.open()`, `eye.close()` and `eye.toggle()` yourself.

## Final layout: centerpiece + logo eye

`index-final.html` combines two click-mode eyes:

```js
const big = Eye.create({
  mount: '#eye-big', trigger: 'click',
  onToggle: (open) => (open ? small.open() : small.close()),
});
const small = Eye.create({
  mount: '#eye-small', trigger: 'click',
  configFrom: big,       // share the big eye's live config (one tuner drives both)
  writeColors: false,    // only the big eye writes --eye-bg / --eye-fg
  onToggle: (open) => (open ? big.open() : big.close()),
});
// Show the logo only while the big eye is fully off screen.
new IntersectionObserver(([e]) => logo.classList.toggle('is-visible', !e.isIntersecting))
  .observe(document.querySelector('#eye-big'));
```

- `onToggle(open)` fires only on a user click or key press, never on `open()` or `close()`, so the two eyes can mirror each other without looping.
- The logo is `position: fixed`, 64px wide, and fades in. While hidden it uses `visibility: hidden`, so it can't be clicked or tabbed to.
- Both eyes run their own micro-motion. They open and close together, but their saccades are independent.



## Pasting a tuned config back in

1. Tune with the panel. Values are saved to `localStorage`, so they survive a reload.
2. Click **Copy JSON**.
3. Choose one of these:
   - Replace the `DEFAULTS` object at the top of `eye.js` with the copied JSON. This is the recommended option.
   - Pass the JSON as `config` to `Eye.create()`. Partial objects work too.
4. Click **Reset** in the panel, or clear `localStorage`. Otherwise the stored values override the new defaults while the tuner is loaded.

## Stripping the panel for production

Delete `<script src="tuner.js"></script>`. The `if (window.EyeTuner)` guard keeps the init code working without it. `eye.js` never reads `localStorage`, so production always uses `DEFAULTS` plus whatever you pass in.

## How it works

- **Morph.** Both Figma states share the same artboard and the same 4-point cubic for each lid, so the lids are a straight lerp of the control points. Each lash is anchored to the upper lid at a fixed curve parameter, so it rides the lid. Its direction vector interpolates from hanging to raised, which reads as the lash foreshortening as it turns toward you. `lashes.midScale` shortens the lashes around the half-open point.
- **Clip.** The iris is clipped to the almond between the two lid centerlines, so it slides under the lid strokes.
- **Scroll.** Raw scroll is mapped to `p` over `scroll.distance` viewports, time-smoothed by `scroll.smoothing`, then eased for the lids. The iris reveal and inversion read `p` directly.
- **Inversion.** `snap` swaps the colors at the threshold. `fade` crossfades over `fadeWidth`, and both colors pass through mid-grey at the threshold. Keep the fade narrow, or use snap, if that grey moment bothers you.
- **Micro-motion.** It fades in from `motion.activeFrom` and is fully active at `p = 1`. It is made of:
  - Saccades: random targets in an ellipse, mixed between small corrective jumps and larger looks, with a bias back toward center, short eased jumps and a small glissade overshoot.
  - Drift: two octaves of smooth noise.
  - Tremor: high-frequency noise.
  - Pupil: breathing blended between a sine and noise, plus a light reflex that constricts the pupil as the page turns white.
  - Torsion: a small rotation. On a perfect circle it only shows through the sphere foreshortening, which squashes the iris as it moves off-center.
- **Reduced motion.** With `prefers-reduced-motion`, the scroll morph and inversion still work. Micro-motion and smoothing are turned off. You can disable this with `motion.respectReducedMotion`.

## Pupil modes

The provided SVGs contain an iris ring but no pupil. `pupil.mode` picks how the pupil is drawn:

- `'dot'` (default): a filled circle added inside the ring. Its radius is `pupil.size` × the ring's inner radius. Set `pupil.size` to `0` to hide it.
- `'hole'`: no extra shape. The ring's empty center is the pupil. The outer edge of the iris stays fixed while the hole breathes and reacts to light, so the ring gets thicker or thinner. `pupil.holeSize` scales the hole (1 = as drawn in Figma), and `pupil.minRingWidth` stops the ring from getting too thin.

Both modes share the breathing and light-reflex settings. To make hole the default, set `mode: 'hole'` in `DEFAULTS`, or pass `config: { pupil: { mode: 'hole' } }` as `index-hole.html` does. Each demo page saves its tuner values under its own `localStorage` key. **Reset** returns to the page's starting config, which is `DEFAULTS` plus anything passed to `Eye.create()`.
