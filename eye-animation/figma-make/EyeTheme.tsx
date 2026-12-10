/**
 * An I for an Eye: React components for Figma Make (or any React app).
 *
 *   <EyeLogo />   small eye, fixed top-left; appears once the hero eye scrolls off screen
 *   <EyeHero />   big centerpiece eye
 *
 * Clicking either eye toggles dark/light for the whole page. Both stay in sync.
 * Colors are exposed as CSS variables: --eye-bg, --eye-fg (and --eye-p, 0..1).
 * Use them for everything else on the page, e.g. style={{ color: 'var(--eye-fg)' }}
 * or Tailwind classes like bg-[var(--eye-bg)] text-[var(--eye-fg)].
 *
 * Needs eyeEngine.ts in the same folder.
 */
import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from 'react';
import { create } from './eyeEngine';

/** Paste tuned JSON here (tuner: "Copy JSON"). Partial objects are fine. */
export const EYE_CONFIG: Record<string, unknown> = {
  pupil: { mode: 'hole' },
};

/* ------------------------------------------------------------------ *
 * Shared theme state. Kept on window so separate React roots
 * (e.g. separate code layers on one page) still share it.
 * ------------------------------------------------------------------ */
type EyeState = { open: boolean; heroVisible: boolean; heroes: number };
type Store = { state: EyeState; subs: Set<() => void> };

function getStore(): Store {
  const w = window as unknown as { __eyeThemeStore?: Store };
  if (!w.__eyeThemeStore) {
    w.__eyeThemeStore = { state: { open: false, heroVisible: false, heroes: 0 }, subs: new Set() };
  }
  return w.__eyeThemeStore;
}
function setEyeState(patch: Partial<EyeState>) {
  const s = getStore();
  s.state = { ...s.state, ...patch };
  s.subs.forEach((f) => f());
}
function subscribe(f: () => void) {
  const s = getStore();
  s.subs.add(f);
  return () => {
    s.subs.delete(f);
  };
}
function useEyeState(): EyeState {
  return useSyncExternalStore(subscribe, () => getStore().state);
}

/** Read or change the theme from anywhere: open = light page, closed = dark page. */
export function useEyeTheme() {
  const { open } = useEyeState();
  return {
    isLight: open,
    setLight: (v: boolean) => setEyeState({ open: v }),
    toggle: () => setEyeState({ open: !getStore().state.open }),
  };
}

/* ------------------------------------------------------------------ *
 * Styles (injected once)
 * ------------------------------------------------------------------ */
const CSS = `
:root{--eye-bg:#000;--eye-fg:#fff;--eye-p:0}
html,body{background:var(--eye-bg);color:var(--eye-fg)}
.eye-svg{display:block;width:100%;height:100%;overflow:visible}
.eye-svg .eye-stroke{fill:none;stroke:var(--eye-fg)}
.eye-svg .eye-pupil{fill:var(--eye-fg)}
.eye-clickable{cursor:pointer;border-radius:50%;-webkit-tap-highlight-color:transparent}
.eye-clickable:focus{outline:none}
.eye-clickable:focus-visible{outline:2px solid var(--eye-fg);outline-offset:8px}
.eye-hero{position:relative;display:grid;place-items:center;height:100vh;height:100svh;overflow:hidden}
.eye-hero-hint{position:absolute;bottom:4vh;left:0;right:0;text-align:center;font-size:12px;letter-spacing:.2em;text-transform:uppercase;opacity:calc(1 - var(--eye-p) * 5);pointer-events:none}
.eye-logo{position:fixed;opacity:0;visibility:hidden;transition:opacity .25s ease,visibility 0s linear .25s}
.eye-logo.is-visible{opacity:1;visibility:visible;transition:opacity .25s ease,visibility 0s}
.eye-logo .eye-clickable:focus-visible{outline-offset:4px}
`;
function injectCss() {
  if (document.getElementById('eye-theme-css')) return;
  const el = document.createElement('style');
  el.id = 'eye-theme-css';
  el.textContent = CSS;
  document.head.appendChild(el);
}

/* ------------------------------------------------------------------ *
 * Engine hook
 * ------------------------------------------------------------------ */
type EngineOpts = { config?: Record<string, unknown>; writeColors: boolean; label: string };

function useEyeEngine(opts: EngineOpts) {
  const ref = useRef<HTMLDivElement>(null);
  const eyeRef = useRef<ReturnType<typeof create> | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    injectCss();
    const eye = create({
      mount: ref.current,
      trigger: 'click',
      label: 'An eye',
      clickLabel: opts.label,
      config: opts.config ?? EYE_CONFIG,
      writeColors: opts.writeColors,
      startOpen: getStore().state.open,
      onToggle: (open: boolean) => setEyeState({ open }),
    });
    eyeRef.current = eye;
    const unsub = subscribe(() => {
      const open = getStore().state.open;
      if (open !== eye.isOpen()) (open ? eye.open() : eye.close());
    });
    return () => {
      unsub();
      eye.destroy();
      eyeRef.current = null;
    };
    // The engine reads its config live; it is created once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    eyeRef.current?.setWriteColors(opts.writeColors);
  }, [opts.writeColors]);

  return ref;
}

/* ------------------------------------------------------------------ *
 * Components
 * ------------------------------------------------------------------ */
export type EyeHeroProps = {
  /** Fill the viewport and center the eye (default). false = just the eye box. */
  fullScreen?: boolean;
  /** CSS width of the eye. */
  width?: string;
  /** Small text under the eye; empty string hides it. */
  hint?: string;
  config?: Record<string, unknown>;
  className?: string;
  style?: CSSProperties;
};

export function EyeHero({
  fullScreen = true,
  width = 'min(72vw, 86vh)',
  hint = 'Click the eye',
  config,
  className,
  style,
}: EyeHeroProps) {
  // The hero owns the page colors.
  const ref = useEyeEngine({ config, writeColors: true, label: 'Switch between dark and light' });

  useEffect(() => {
    setEyeState({ heroes: getStore().state.heroes + 1, heroVisible: true });
    const io = new IntersectionObserver(([e]) => setEyeState({ heroVisible: e.isIntersecting }));
    if (ref.current) io.observe(ref.current);
    return () => {
      io.disconnect();
      setEyeState({ heroes: Math.max(0, getStore().state.heroes - 1), heroVisible: false });
    };
  }, [ref]);

  const eye = <div ref={ref} style={{ width, aspectRatio: '1060 / 840' }} />;
  if (!fullScreen) return <div className={className} style={style}>{eye}</div>;
  return (
    <section className={'eye-hero ' + (className ?? '')} style={style}>
      {eye}
      {hint ? <div className="eye-hero-hint">{hint}</div> : null}
    </section>
  );
}

export type EyeLogoProps = {
  /** Width in px. */
  size?: number;
  top?: number;
  left?: number;
  zIndex?: number;
  /** Show even while the hero eye is on screen. */
  alwaysVisible?: boolean;
  config?: Record<string, unknown>;
};

export function EyeLogo({ size = 64, top = 16, left = 20, zIndex = 100, alwaysVisible = false, config }: EyeLogoProps) {
  const { heroes, heroVisible } = useEyeState();
  const noHero = heroes === 0;
  // Without a hero on the page (e.g. other routes), the logo writes the colors itself.
  const ref = useEyeEngine({ config, writeColors: noHero, label: 'Switch between dark and light' });
  const visible = alwaysVisible || noHero || !heroVisible;

  return (
    <div
      className={'eye-logo' + (visible ? ' is-visible' : '')}
      style={{ top, left, zIndex, width: size, aspectRatio: '1060 / 840' }}
    >
      <div ref={ref} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
