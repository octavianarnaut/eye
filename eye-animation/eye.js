/*!
 * An I for an Eye: scroll-driven eye intro.
 * Vanilla JS, no dependencies. Renders one morphable inline SVG into a mount element.
 *
 *   const eye = Eye.create({ mount: '#eye', section: '#intro', config: { ...overrides } });
 *   const eye = Eye.create({ mount: '#eye', trigger: 'click' });   // opens on click instead of scroll
 *   Linked second eye: Eye.create({ mount, trigger: 'click', configFrom: eye, motionFrom: eye, writeColors: false, onToggle })
 *
 * Every number that affects motion lives in DEFAULTS below.
 * To bake in a tuned config, paste the JSON copied from the tuner over DEFAULTS
 * (or pass it as `config` to Eye.create).
 */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 1. DEFAULTS: paste a tuned config here
   * ------------------------------------------------------------------ */
  const DEFAULTS = {
    scroll: {
      distance: 1.5,            // viewport heights of scroll to go from closed (0) to open (1)
      easing: 'easeInOutCubic', // curve applied to scroll progress before it drives the lids
      smoothing: 0.12,          // seconds; time constant easing p toward the scroll position (0 = raw)
      irisRevealStart: 0.55,    // p where the iris starts to appear
      irisRevealEnd: 0.9,       // p where the iris is fully revealed
      irisRevealScale: 0.7,     // iris scale at reveal start (grows to 1)
    },
    lashes: {
      midScale: 0.7,            // lash length multiplier when the lid is half open (foreshortening)
    },
    inversion: {
      mode: 'fade',             // 'snap' | 'fade'
      threshold: 0.5,           // p where colors swap (snap) or the fade is centered
      fadeWidth: 0.16,          // width of the crossfade window in p (both colors meet at mid-grey in the middle)
      dark: '#000000',
      light: '#ffffff',
    },
    saccade: {
      minInterval: 500,         // ms between saccades (random in [min, max])
      maxInterval: 2600,
      amplitude: 70,            // max distance from center, SVG units (iris radius is 140)
      verticalRatio: 0.6,       // vertical range relative to horizontal
      microChance: 0.35,        // probability that a saccade is a small corrective jump
      microAmplitude: 12,       // max size of a micro saccade, SVG units
      centerBias: 0.3,          // probability that a large saccade returns near center
      duration: 70,             // ms for a full-amplitude saccade (smaller ones are shorter)
      easing: 'easeOutQuint',
      overshoot: 0.08,          // glissade: overshoot as a fraction of the jump
    },
    drift: {
      speed: 0.25,              // noise frequency (Hz-ish)
      amplitude: 5,             // SVG units
    },
    tremor: {
      frequency: 60,            // Hz
      amplitude: 1,             // SVG units
    },
    pupil: {
      mode: 'hole',             // 'dot' = filled pupil inside the ring | 'hole' = the ring's empty center is the pupil
      size: 0.42,               // dot mode: pupil radius as a fraction of the ring's inner radius (0 hides it)
      holeSize: 1,              // hole mode: hole radius relative to the designed one (1 = as drawn in Figma)
      minRingWidth: 12,         // hole mode: the ring never gets thinner than this, SVG units
      dilation: 0.07,           // breathing amplitude, fraction of size
      speed: 0.22,              // breathing frequency, Hz
      irregularity: 0.6,        // 0 = pure sine, 1 = pure noise
      lightReflex: 0.35,        // extra size while dark; constricts as the page turns light
      reflexTime: 0.9,          // seconds for the light reflex to settle
    },
    rotation: {
      maxAngle: 4,              // degrees of torsion
      speed: 0.15,              // noise frequency
      sphereRadius: 420,        // eyeball radius for foreshortening the iris off-center (0 = off)
    },
    click: {                    // only used with trigger: 'click'
      openDuration: 250,        // ms from closed to open (the scroll easing curve shapes the lids)
      closeDuration: 250,       // ms from open to closed
      toggle: true,             // a second click closes the eye again
    },
    motion: {
      intensity: 1,             // global multiplier for every micro-movement
      activeFrom: 0.85,         // p where micro-movements start fading in (full at p = 1)
      paused: false,
      respectReducedMotion: true,
    },
  };

  /* ------------------------------------------------------------------ *
   * 2. Geometry, from closed.svg and open.svg (same 980x799 artboard)
   * ------------------------------------------------------------------ */
  const GEO = {
    viewBox: '-40 -20 1060 840',
    stroke: 73,
    upper: {
      closed: [[91.5625, 398.183], [271.62, 699.025], [707.505, 699.025], [887.562, 398.183]],
      open:   [[91.5645, 398.74], [271.622, 97.8968], [707.507, 97.8968], [887.564, 398.74]],
    },
    lower: {
      closed: [[91.5625, 398.183], [271.62, 699.025], [707.505, 699.025], [887.562, 398.183]],
      open:   [[91.5645, 398.74], [271.622, 699.583], [707.507, 699.583], [887.564, 398.74]],
    },
    // [baseX, baseY, tipX, tipY]
    lashes: {
      closed: [
        [151.497, 478, 25.0807, 597.561],
        [249.169, 557.347, 158.556, 705.891],
        [364.821, 606.972, 319.886, 775.069],
        [489.564, 623.815, 486.909, 797.794],
        [614.308, 606.972, 659.243, 775.069],
        [729.96, 557.348, 820.573, 705.891],
        [827.632, 478, 954.048, 597.561],
      ],
      open: [
        [151.497, 320.352, 25.0807, 200.79],
        [249.169, 241.004, 158.556, 92.4604],
        [364.821, 191.38, 319.886, 23.2823],
        [489.565, 174.537, 486.91, 0.557123],
        [614.308, 191.38, 659.243, 23.2823],
        [729.96, 241.004, 820.573, 92.4603],
        [827.632, 320.352, 954.048, 200.79],
      ],
    },
    iris: { cx: 489.565, cy: 368.755, r: 140.5 },
  };

  /* ------------------------------------------------------------------ *
   * 3. Math helpers
   * ------------------------------------------------------------------ */
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, v) => {
    if (a === b) return v < a ? 0 : 1;
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const rand = (a, b) => a + Math.random() * (b - a);
  const f = (n) => Math.round(n * 100) / 100;

  const EASINGS = {
    linear: (t) => t,
    easeInOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    easeInOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    easeInOutQuart: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2),
    easeInCubic: (t) => t * t * t,
    easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
    easeOutQuint: (t) => 1 - Math.pow(1 - t, 5),
    easeOutExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  };
  const ease = (name) => EASINGS[name] || EASINGS.linear;

  // Smooth 1D value noise in [-1, 1]
  function makeNoise() {
    const v = new Float32Array(256);
    for (let i = 0; i < 256; i++) v[i] = Math.random() * 2 - 1;
    return (x) => {
      const i = Math.floor(x);
      const t = x - i;
      const u = t * t * t * (t * (t * 6 - 15) + 10);
      return lerp(v[i & 255], v[(i + 1) & 255], u);
    };
  }

  const lerpPts = (A, B, t) => A.map((p, i) => [lerp(p[0], B[i][0], t), lerp(p[1], B[i][1], t)]);
  function bez(P, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [
      a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0],
      a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1],
    ];
  }
  function solveT(P, x) { // x(t) is monotonic for the lid curves
    let lo = 0, hi = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (bez(P, mid)[0] < x) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  const curveD = (P) => `M${f(P[0][0])} ${f(P[0][1])}C${f(P[1][0])} ${f(P[1][1])} ${f(P[2][0])} ${f(P[2][1])} ${f(P[3][0])} ${f(P[3][1])}`;

  // Each lash is anchored to the upper lid at parameter t, with an offset from
  // the curve and a direction vector, both interpolated between the two states.
  const LASHES = GEO.lashes.closed.map((c, i) => {
    const o = GEO.lashes.open[i];
    const t = (solveT(GEO.upper.closed, c[0]) + solveT(GEO.upper.open, o[0])) / 2;
    const bc = bez(GEO.upper.closed, t);
    const bo = bez(GEO.upper.open, t);
    return {
      t,
      dC: [c[0] - bc[0], c[1] - bc[1]], dO: [o[0] - bo[0], o[1] - bo[1]],
      vC: [c[2] - c[0], c[3] - c[1]], vO: [o[2] - o[0], o[3] - o[1]],
    };
  });

  const hexCache = {};
  function hexToRgb(hex) {
    if (hexCache[hex]) return hexCache[hex];
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map((x) => x + x).join('');
    const n = parseInt(h, 16) || 0;
    return (hexCache[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]);
  }
  function mixColor(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b);
    return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
  }

  const clone = (o) => JSON.parse(JSON.stringify(o));
  // Assign known keys only, so stale or foreign keys never leak into config.
  function deepAssign(target, src) {
    if (!src || typeof src !== 'object') return target;
    for (const k of Object.keys(target)) {
      if (!(k in src)) continue;
      const tv = target[k], sv = src[k];
      if (tv && typeof tv === 'object') deepAssign(tv, sv);
      else if (typeof sv === typeof tv) target[k] = sv;
    }
    return target;
  }
  const $ = (x) => (typeof x === 'string' ? document.querySelector(x) : x || null);

  /* ------------------------------------------------------------------ *
   * 4. Instance
   * ------------------------------------------------------------------ */
  function create(opts = {}) {
    const mount = $(opts.mount);
    if (!mount) throw new Error('Eye: mount element not found');
    const clickMode = opts.trigger === 'click';
    const section = clickMode ? null : $(opts.section);
    const target = $(opts.target) || document.documentElement;
    // configFrom: share another instance's live config object (so one tuner drives both).
    const config = opts.configFrom ? opts.configFrom.config : deepAssign(clone(DEFAULTS), opts.config);
    // writeColors: false leaves --eye-bg / --eye-fg / --eye-p alone (for a second, linked eye).
    let writeColors = opts.writeColors !== false;
    const initial = clone(config); // what Reset returns to: DEFAULTS plus the page's overrides
    const mq = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

    // --- Build SVG ---
    const uid = 'eye-' + Math.random().toString(36).slice(2, 8);
    const S = GEO.stroke, I = GEO.iris;
    mount.innerHTML =
      `<svg class="eye-svg" viewBox="${GEO.viewBox}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${opts.label || 'An eye'}">` +
      `<defs><clipPath id="${uid}-clip"><path class="eye-clip"/></clipPath></defs>` +
      `<g clip-path="url(#${uid}-clip)"><g class="eye-iris">` +
      `<circle class="eye-ring eye-stroke" r="${I.r}" stroke-width="${S}"/>` +
      `<circle class="eye-pupil" r="0"/>` +
      `</g></g>` +
      `<path class="eye-lid eye-lid--lower eye-stroke" stroke-width="${S}"/>` +
      `<path class="eye-lid eye-lid--upper eye-stroke" stroke-width="${S}"/>` +
      `<g class="eye-lashes eye-stroke" stroke-width="${S}">${LASHES.map(() => '<line/>').join('')}</g>` +
      `</svg>`;
    const svg = mount.firstChild;
    const el = {
      clip: svg.querySelector('.eye-clip'),
      iris: svg.querySelector('.eye-iris'),
      pupil: svg.querySelector('.eye-pupil'),
      ring: svg.querySelector('.eye-ring'),
      upper: svg.querySelector('.eye-lid--upper'),
      lower: svg.querySelector('.eye-lid--lower'),
      lashes: Array.from(svg.querySelectorAll('.eye-lashes line')),
    };

    // --- State ---
    // motionFrom: share another instance's gaze (saccades, drift, tremor, torsion, pupil),
    // so both eyes look in the same direction at the same moment.
    const src = opts.motionFrom && opts.motionFrom._motion;
    const N = src ? src.N : {
      dx1: makeNoise(), dy1: makeNoise(), dx2: makeNoise(), dy2: makeNoise(),
      tx: makeNoise(), ty: makeNoise(), rot: makeNoise(), pupil: makeNoise(),
    };
    const state = { p: 0, eased: 0, lid: 0, inversion: 0, active: 0, reduced: false };
    const sac = src ? src.sac : { from: [0, 0], to: [0, 0], pos: [0, 0], start: 0, dur: 0, next: 0 };
    let time = 0, last = 0, raf = 0, override = null, pSmooth = null, reflex = 0;
    let visible = true, lastVars = {}, sectionH = '';

    const io = global.IntersectionObserver && new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
    if (io) io.observe(mount);

    function setVar(name, value) {
      if (!writeColors || lastVars[name] === value) return;
      lastVars[name] = value;
      target.style.setProperty(name, value);
    }

    function scrollProgress() {
      if (section) {
        const r = section.getBoundingClientRect();
        const range = r.height - global.innerHeight;
        return range > 0 ? clamp(-r.top / range) : 0;
      }
      return clamp(global.scrollY / (config.scroll.distance * global.innerHeight));
    }

    // --- Saccades ---
    function pickTarget() {
      const C = config.saccade, A = C.amplitude, vr = C.verticalRatio;
      const ang = Math.random() * Math.PI * 2;
      const roll = Math.random();
      let x, y;
      if (roll < C.microChance) {
        const r = C.microAmplitude * Math.sqrt(Math.random());
        x = sac.pos[0] + Math.cos(ang) * r;
        y = sac.pos[1] + Math.sin(ang) * r;
      } else {
        const near = Math.random() < C.centerBias;
        const r = A * (near ? 0.15 : 1) * Math.sqrt(Math.random());
        x = Math.cos(ang) * r;
        y = Math.sin(ang) * r * vr;
      }
      // keep inside the amplitude ellipse
      const ry = Math.max(1e-3, A * vr), rx = Math.max(1e-3, A);
      const k = Math.hypot(x / rx, y / ry);
      if (k > 1) { x /= k; y /= k; }
      return [x, y];
    }
    // Glissade: a small overshoot late in the saccade that settles back to 0.
    const glissade = (k) => (k <= 0 || k >= 1 ? 0 : (k * k * Math.sin(Math.PI * k)) / 0.4);

    function updateSaccade(active) {
      const C = config.saccade;
      if (!active) { sac.next = Math.max(sac.next, time + 0.25); }
      else if (time >= sac.next) {
        sac.from = sac.pos.slice();
        sac.to = pickTarget();
        const dist = Math.hypot(sac.to[0] - sac.from[0], sac.to[1] - sac.from[1]);
        // Main sequence: bigger jumps take a little longer.
        sac.dur = (C.duration / 1000) * (0.4 + 0.6 * clamp(dist / Math.max(1, C.amplitude)));
        sac.start = time;
        sac.next = time + sac.dur + rand(C.minInterval, Math.max(C.minInterval, C.maxInterval)) / 1000;
      }
      const k = sac.dur > 0 ? clamp((time - sac.start) / sac.dur) : 1;
      const e = ease(C.easing)(k) + C.overshoot * glissade(k);
      sac.pos[0] = lerp(sac.from[0], sac.to[0], e);
      sac.pos[1] = lerp(sac.from[1], sac.to[1], e);
    }

    // --- Render ---
    function renderLids(lidE) {
      const U = lerpPts(GEO.upper.closed, GEO.upper.open, lidE);
      const L = lerpPts(GEO.lower.closed, GEO.lower.open, lidE);
      el.upper.setAttribute('d', curveD(U));
      el.lower.setAttribute('d', curveD(L));
      // Almond: upper lid forward, lower lid back.
      el.clip.setAttribute('d', curveD(U) +
        `L${f(L[3][0])} ${f(L[3][1])}C${f(L[2][0])} ${f(L[2][1])} ${f(L[1][0])} ${f(L[1][1])} ${f(L[0][0])} ${f(L[0][1])}Z`);
      const scale = lerp(1, config.lashes.midScale, 1 - Math.abs(2 * lidE - 1));
      LASHES.forEach((ls, i) => {
        const b = bez(U, ls.t);
        const bx = b[0] + lerp(ls.dC[0], ls.dO[0], lidE);
        const by = b[1] + lerp(ls.dC[1], ls.dO[1], lidE);
        const vx = lerp(ls.vC[0], ls.vO[0], lidE) * scale;
        const vy = lerp(ls.vC[1], ls.vO[1], lidE) * scale;
        const line = el.lashes[i];
        line.setAttribute('x1', f(bx)); line.setAttribute('y1', f(by));
        line.setAttribute('x2', f(bx + vx)); line.setAttribute('y2', f(by + vy));
      });
    }

    function frame(now) {
      raf = global.requestAnimationFrame(frame);
      const dtReal = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const c = config;
      const reduced = c.motion.respectReducedMotion && mq.matches;
      const dt = c.motion.paused ? 0 : dtReal;
      time = src ? src.getTime() : time + dt;

      // Section height follows the configured scroll distance.
      if (section) {
        const h = `${100 + c.scroll.distance * 100}vh`;
        if (h !== sectionH) { section.style.height = h; sectionH = h; }
      }

      // Progress
      if (clickMode) {
        const dur = (clickTarget > clickP ? c.click.openDuration : c.click.closeDuration) / 1000;
        const step = reduced || dur <= 0 ? 1 : dtReal / dur;
        clickP = clickTarget > clickP ? Math.min(clickTarget, clickP + step) : Math.max(clickTarget, clickP - step);
      }
      const raw = override != null ? override : clickMode ? clickP : scrollProgress();
      const tau = reduced ? 0 : c.scroll.smoothing;
      pSmooth = pSmooth == null || tau <= 0 ? raw : pSmooth + (raw - pSmooth) * (1 - Math.exp(-dtReal / tau));
      if (Math.abs(pSmooth - raw) < 1e-4) pSmooth = raw;
      const p = clamp(pSmooth);
      const eased = ease(c.scroll.easing)(p);

      // Inversion
      const I = c.inversion;
      const inv = I.mode === 'snap' ? (p >= I.threshold ? 1 : 0)
        : smoothstep(I.threshold - I.fadeWidth / 2, I.threshold + I.fadeWidth / 2, p);
      setVar('--eye-bg', mixColor(I.dark, I.light, inv));
      setVar('--eye-fg', mixColor(I.light, I.dark, inv));
      setVar('--eye-p', p.toFixed(3));

      // Micro-movement gate: only once the eye is (nearly) open.
      const active = reduced ? 0 : smoothstep(c.motion.activeFrom, 1, p);
      const amp = active * c.motion.intensity;

      if (!src) updateSaccade(active > 0.01); // a linked eye follows its source's saccades
      const lidE = eased;

      Object.assign(state, { p, eased, lid: lidE, inversion: inv, active, reduced, time });

      // Light reflex: the pupil is wider in the dark and constricts as the page turns light.
      const reflexTarget = c.pupil.lightReflex * (1 - inv);
      reflex = reduced || c.pupil.reflexTime <= 0 ? reflexTarget
        : reflex + (reflexTarget - reflex) * (1 - Math.exp(-dtReal / c.pupil.reflexTime));

      if (!visible) return;
      renderLids(lidE);

      // Iris offset = saccade + drift + tremor
      const D = c.drift, T = c.tremor, R = c.rotation, P = c.pupil;
      const ds = time * D.speed;
      const dx = D.amplitude * (N.dx1(ds) + 0.5 * N.dx2(ds * 2.13 + 17)) / 1.5;
      const dy = D.amplitude * (N.dy1(ds + 41) + 0.5 * N.dy2(ds * 2.07 + 63)) / 1.5;
      const ts = time * T.frequency;
      const ox = (sac.pos[0] + dx + T.amplitude * N.tx(ts)) * amp;
      const oy = (sac.pos[1] + dy + T.amplitude * N.ty(ts + 97)) * amp;

      // Foreshortening: an iris turned off-center on a sphere reads as an ellipse.
      const d = Math.hypot(ox, oy);
      const squash = R.sphereRadius > 0 ? Math.cos(Math.asin(clamp(d / R.sphereRadius, 0, 0.95))) : 1;
      const phi = Math.atan2(oy, ox) * 180 / Math.PI;
      const torsion = R.maxAngle * N.rot(time * R.speed) * amp;

      const reveal = smoothstep(c.scroll.irisRevealStart, c.scroll.irisRevealEnd, p);
      const rs = lerp(c.scroll.irisRevealScale, 1, reveal);
      el.iris.setAttribute('transform',
        `translate(${f(GEO.iris.cx + ox)} ${f(GEO.iris.cy + oy)}) rotate(${f(phi)}) scale(${squash.toFixed(4)} 1) rotate(${f(-phi + torsion)}) scale(${rs.toFixed(4)})`);
      el.iris.style.opacity = reveal.toFixed(3);

      // Pupil breathing (hippus): sine blended with noise
      const wave = Math.sin(time * P.speed * Math.PI * 2) * (1 - P.irregularity) + N.pupil(time * P.speed * 1.7) * P.irregularity;
      const innerR = GEO.iris.r - GEO.stroke / 2;
      const breathe = (1 + P.dilation * wave * c.motion.intensity * (reduced ? 0 : 1)) * (1 + reflex);
      if (P.mode === 'hole') {
        // The pupil is the ring's empty center: the outer edge stays put, the hole breathes.
        const outerR = GEO.iris.r + GEO.stroke / 2;
        const hole = clamp(innerR * P.holeSize * breathe, 0, outerR - Math.max(1, P.minRingWidth));
        el.ring.setAttribute('r', f((outerR + hole) / 2));
        el.ring.setAttribute('stroke-width', f(outerR - hole));
        el.pupil.setAttribute('r', 0);
      } else {
        el.ring.setAttribute('r', GEO.iris.r);
        el.ring.setAttribute('stroke-width', GEO.stroke);
        el.pupil.setAttribute('r', f(clamp(innerR * P.size * breathe, 0, innerR - 2)));
      }
    }

    function onVisibility() { last = 0; }
    document.addEventListener('visibilitychange', onVisibility);

    // --- Click trigger ---
    let clickTarget = 0, clickP = 0;
    const clickEl = clickMode ? $(opts.clickTarget) || mount : null;
    function setOpen(open) {
      clickTarget = open ? 1 : 0;
      if (clickEl) {
        clickEl.setAttribute('aria-pressed', String(open));
        clickEl.classList.toggle('is-open', open);
      }
    }
    function onClick() {
      setOpen(config.click.toggle ? clickTarget === 0 : true);
      if (opts.onToggle) opts.onToggle(clickTarget === 1);
    }
    function onKeyDown(e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); }
    }
    if (clickEl) {
      clickEl.classList.add('eye-clickable');
      if (!clickEl.hasAttribute('tabindex')) clickEl.setAttribute('tabindex', '0');
      clickEl.setAttribute('role', 'button');
      clickEl.setAttribute('aria-label', opts.clickLabel || 'Open the eye');
      clickEl.addEventListener('click', onClick);
      clickEl.addEventListener('keydown', onKeyDown);
      // startOpen: begin fully open with no animation (e.g. a logo mounted on a page that is already light).
      setOpen(!!opts.startOpen);
      clickP = clickTarget;
    }
    raf = global.requestAnimationFrame(frame);

    return {
      config,
      state,
      _motion: { N, sac, getTime: () => time }, // for motionFrom
      defaults: () => clone(initial),
      /** Force progress (0..1) instead of reading scroll; null releases it. */
      setProgressOverride(v) { override = v == null ? null : clamp(+v); },
      /** Merge a (partial) config into the live config. */
      applyConfig(obj) { deepAssign(config, obj); },
      resetConfig() { deepAssign(config, clone(initial)); },
      /** Click mode: animate open / closed. Pass true to jump there with no animation. */
      open(instant) { setOpen(true); if (instant) { clickP = clickTarget; pSmooth = null; } },
      close(instant) { setOpen(false); if (instant) { clickP = clickTarget; pSmooth = null; } },
      toggle() { setOpen(clickTarget === 0); },
      isOpen: () => clickTarget === 1,
      /** Turn writing of --eye-bg / --eye-fg / --eye-p on or off at runtime. */
      setWriteColors(v) { writeColors = !!v; lastVars = {}; },
      destroy() {
        if (clickEl) {
          clickEl.removeEventListener('click', onClick);
          clickEl.removeEventListener('keydown', onKeyDown);
        }
        global.cancelAnimationFrame(raf);
        if (io) io.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        mount.innerHTML = '';
      },
    };
  }

  global.Eye = { create, DEFAULTS, EASINGS, GEO };
})(window);
