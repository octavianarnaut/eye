# Eye for Figma Make (React)

There are two files. Copy both into your Make project, in the same folder (for example `src/components/eye/`):

| File | What it is |
|---|---|
| `EyeTheme.tsx` | The React components: `EyeHero`, `EyeLogo` and the `useEyeTheme()` hook. **Paste tuned config here** (`EYE_CONFIG`). |
| `eyeEngine.ts` | The animation engine. It is generated from `../eye.js`, so don't edit it by hand. |

Neither file needs any npm packages beyond React 18+.

## Use

```tsx
import { EyeHero, EyeLogo } from './components/eye/EyeTheme';

export default function Home() {
  return (
    <>
      <EyeLogo />          {/* fixed top-left; appears when the hero eye scrolls away */}
      <EyeHero />          {/* full-screen centerpiece */}
      <main>...</main>
    </>
  );
}
```

- Clicking either eye switches the whole page between dark (closed) and light (open), and both eyes follow.
- Put `<EyeLogo />` in your layout so it shows on every page. On pages without `<EyeHero />`, the logo is always visible and controls the colors itself.
- Style the rest of the site with the theme variables:
  - Inline styles: `style={{ background: 'var(--eye-bg)', color: 'var(--eye-fg)' }}`
  - Tailwind: `bg-[var(--eye-bg)] text-[var(--eye-fg)] border-[var(--eye-fg)]`

  Anything hard-coded to black or white won't flip.
- Read or change the theme from your own code:

  ```tsx
  const { isLight, toggle, setLight } = useEyeTheme();
  ```

### Props

- **`EyeHero`**
  - `fullScreen`: defaults to `true`. Set it to `false` to render just the eye box in your own layout.
  - `width`: defaults to `'min(72vw, 86vh)'`.
  - `hint`: defaults to `'Click the eye'`. Use `''` to hide it.
  - `config`, `className`, `style`
- **`EyeLogo`**
  - `size`: defaults to `64` (px).
  - `top`: defaults to `16`.
  - `left`: defaults to `20`.
  - `zIndex`: defaults to `100`.
  - `alwaysVisible`
  - `config`

## Telling Make's AI about it

When you add the files, a prompt like this works:

> Add the files EyeTheme.tsx and eyeEngine.ts to src/components/eye. Don't modify eyeEngine.ts. Use `<EyeLogo />` in the root layout and `<EyeHero />` at the top of the home page. Make every color on the site use the CSS variables `var(--eye-bg)` for backgrounds and `var(--eye-fg)` for text, borders and icons, so the eye can invert the whole page.

## Updating after tuning

There are two ways. Pick one:

- **Quick:** paste the JSON from the tuner's **Copy JSON** into `EYE_CONFIG` in `EyeTheme.tsx`, replacing the object.
- **Keep everything in one place:** paste the JSON over `DEFAULTS` in `../eye.js`, then run `node build-make.mjs` in the project folder and re-copy `eyeEngine.ts`. If you do this, set `EYE_CONFIG` to `{}`, so it doesn't override your new defaults.

Tuning itself happens in the HTML demo (`index-final.html`, press **D**). The panel is not part of the React package.
