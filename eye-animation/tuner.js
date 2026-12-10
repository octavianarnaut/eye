/*!
 * Tuning panel for eye.js. Development only: delete the <script src="tuner.js"> tag to strip it.
 *
 *   EyeTuner.attach(eye, { storageKey, key: 'd' })
 *
 * D toggles the panel. Values persist in localStorage.
 * "Copy JSON" puts the full config on the clipboard: paste it over DEFAULTS in eye.js.
 */
(function (global) {
  'use strict';

  const EASE = () => Object.keys((global.Eye && global.Eye.EASINGS) || { linear: 0 });

  // [path, label, min, max, step]  |  [path, label, options[]]  |  [path, label] (boolean / color)
  const SCHEMA = () => [
    ['Scroll', [
      ['scroll.distance', 'Distance to open (viewports)', 0.25, 5, 0.05],
      ['scroll.easing', 'Easing', EASE()],
      ['scroll.smoothing', 'Smoothing (s)', 0, 0.6, 0.01],
      ['scroll.irisRevealStart', 'Iris reveal start', 0, 1, 0.01],
      ['scroll.irisRevealEnd', 'Iris reveal end', 0, 1, 0.01],
      ['scroll.irisRevealScale', 'Iris start scale', 0, 1, 0.01],
      ['lashes.midScale', 'Lash length at half-open', 0, 1.5, 0.01],
    ]],
    ['Click', [
      ['click.openDuration', 'Open duration (ms)', 100, 5000, 10],
      ['click.closeDuration', 'Close duration (ms)', 100, 5000, 10],
      ['click.toggle', 'Second click closes'],
    ]],
    ['Inversion', [
      ['inversion.mode', 'Mode', ['fade', 'snap']],
      ['inversion.threshold', 'Threshold', 0, 1, 0.01],
      ['inversion.fadeWidth', 'Fade width', 0, 1, 0.01],
      ['inversion.dark', 'Dark'],
      ['inversion.light', 'Light'],
    ]],
    ['Saccades', [
      ['saccade.minInterval', 'Min interval (ms)', 50, 5000, 10],
      ['saccade.maxInterval', 'Max interval (ms)', 50, 8000, 10],
      ['saccade.amplitude', 'Amplitude', 0, 200, 1],
      ['saccade.verticalRatio', 'Vertical ratio', 0, 1.5, 0.01],
      ['saccade.microChance', 'Micro saccade chance', 0, 1, 0.01],
      ['saccade.microAmplitude', 'Micro amplitude', 0, 60, 0.5],
      ['saccade.centerBias', 'Return-to-center bias', 0, 1, 0.01],
      ['saccade.duration', 'Duration (ms)', 10, 400, 1],
      ['saccade.easing', 'Easing', EASE()],
      ['saccade.overshoot', 'Overshoot (glissade)', 0, 0.5, 0.005],
    ]],
    ['Drift', [
      ['drift.speed', 'Speed', 0, 3, 0.01],
      ['drift.amplitude', 'Amplitude', 0, 40, 0.1],
    ]],
    ['Tremor', [
      ['tremor.frequency', 'Frequency (Hz)', 0, 120, 1],
      ['tremor.amplitude', 'Amplitude', 0, 10, 0.05],
    ]],
    ['Pupil', [
      ['pupil.mode', 'Mode', ['dot', 'hole']],
      ['pupil.size', 'Dot size', 0, 1, 0.01],
      ['pupil.holeSize', 'Hole size', 0, 1.6, 0.01],
      ['pupil.minRingWidth', 'Min ring width (hole)', 1, 80, 1],
      ['pupil.dilation', 'Dilation amount', 0, 0.5, 0.005],
      ['pupil.speed', 'Dilation speed (Hz)', 0, 3, 0.01],
      ['pupil.irregularity', 'Irregularity', 0, 1, 0.01],
      ['pupil.lightReflex', 'Light reflex', 0, 1, 0.01],
      ['pupil.reflexTime', 'Reflex time (s)', 0, 4, 0.05],
    ]],
    ['Rotation', [
      ['rotation.maxAngle', 'Max angle (°)', 0, 30, 0.1],
      ['rotation.speed', 'Speed', 0, 3, 0.01],
      ['rotation.sphereRadius', 'Sphere radius (0 = flat)', 0, 1500, 10],
    ]],
    ['Global', [
      ['motion.intensity', 'Motion intensity', 0, 3, 0.01],
      ['motion.activeFrom', 'Micro-motion starts at p', 0, 1, 0.01],
      ['motion.paused', 'Paused'],
      ['motion.respectReducedMotion', 'Respect reduced motion'],
    ]],
  ];

  const CSS = `
#eye-tuner{position:fixed;top:12px;right:12px;z-index:2147483000;width:300px;max-height:calc(100vh - 24px);overflow:auto;
  background:rgba(18,18,18,.94);color:#e8e8e8;font:11px/1.35 ui-monospace,SFMono-Regular,Menlo,monospace;border:1px solid #333;
  border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.35);color-scheme:dark;-webkit-font-smoothing:antialiased}
#eye-tuner[hidden]{display:none}
#eye-tuner *{box-sizing:border-box}
#eye-tuner header{position:sticky;top:0;background:#121212;padding:8px 10px;border-bottom:1px solid #2a2a2a;z-index:1}
#eye-tuner .t-title{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-weight:600}
#eye-tuner .t-title span{color:#777;font-weight:400}
#eye-tuner .t-btns{display:flex;gap:4px;flex-wrap:wrap}
#eye-tuner button{flex:1;font:inherit;color:#eee;background:#262626;border:1px solid #3a3a3a;border-radius:4px;padding:4px 6px;cursor:pointer}
#eye-tuner button:hover{background:#333}
#eye-tuner .t-read{margin-top:6px;color:#8c8c8c;white-space:pre}
#eye-tuner details{border-bottom:1px solid #242424}
#eye-tuner summary{padding:6px 10px;cursor:pointer;font-weight:600;color:#cfcfcf;user-select:none}
#eye-tuner .t-body{padding:2px 10px 8px}
#eye-tuner .t-row{display:grid;grid-template-columns:1fr 54px;gap:2px 6px;align-items:center;margin:5px 0}
#eye-tuner .t-row label{grid-column:1/-1;color:#a8a8a8}
#eye-tuner .t-row.t-inline{grid-template-columns:1fr auto}
#eye-tuner .t-row.t-inline label{grid-column:auto}
#eye-tuner input[type=range]{width:100%;margin:0;accent-color:#ddd}
#eye-tuner input[type=number],#eye-tuner select{width:100%;font:inherit;color:#eee;background:#1d1d1d;border:1px solid #3a3a3a;border-radius:3px;padding:2px 3px}
#eye-tuner select{grid-column:1/-1}
#eye-tuner input[type=color]{width:40px;height:20px;padding:0;border:1px solid #3a3a3a;background:none}
#eye-tuner .t-scrub{padding:8px 10px;border-bottom:1px solid #242424}
`;

  const get = (o, path) => path.split('.').reduce((a, k) => a[k], o);
  const set = (o, path, v) => {
    const ks = path.split('.'); const last = ks.pop();
    ks.reduce((a, k) => a[k], o)[last] = v;
  };
  const h = (tag, attrs = {}, kids = []) => {
    const n = document.createElement(tag);
    for (const k in attrs) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    kids.forEach((c) => c && n.appendChild(c));
    return n;
  };

  function attach(eye, opts = {}) {
    const KEY = opts.storageKey || 'eye-tuner:v1';
    const toggleKey = (opts.key || 'd').toLowerCase();
    const store = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
    if (store.config) eye.applyConfig(store.config);

    let saveT = 0;
    const save = () => {
      clearTimeout(saveT);
      saveT = setTimeout(() => {
        try { localStorage.setItem(KEY, JSON.stringify({ config: eye.config, visible: !root.hidden, open: openSections() })); } catch (e) { /* storage full or blocked */ }
      }, 150);
    };

    if (!document.getElementById('eye-tuner-css')) {
      document.head.appendChild(h('style', { id: 'eye-tuner-css', text: CSS }));
    }

    const syncers = [];
    const root = h('div', { id: 'eye-tuner' });

    // Header: actions + readout
    const pauseBtn = h('button', { text: 'Pause', onclick: () => { eye.config.motion.paused = !eye.config.motion.paused; refresh(); save(); } });
    const copyBtn = h('button', { text: 'Copy JSON', onclick: copy });
    const read = h('div', { class: 't-read' });
    root.appendChild(h('header', {}, [
      h('div', { class: 't-title' }, [h('div', { text: 'Eye tuner' }), h('span', { text: `${toggleKey.toUpperCase()} to hide` })]),
      h('div', { class: 't-btns' }, [
        pauseBtn,
        copyBtn,
        h('button', { text: 'Reset', onclick: reset }),
      ]),
      read,
    ]));

    // Scrubber
    const scrubOn = h('input', { type: 'checkbox', id: 'eye-t-scrub' });
    const scrub = h('input', { type: 'range', min: 0, max: 1, step: 0.001, value: 0 });
    scrubOn.addEventListener('change', () => eye.setProgressOverride(scrubOn.checked ? +scrub.value : null));
    scrub.addEventListener('input', () => { scrubOn.checked = true; eye.setProgressOverride(+scrub.value); });
    root.appendChild(h('div', { class: 't-scrub' }, [
      h('div', { class: 't-row t-inline' }, [h('label', { for: 'eye-t-scrub', text: 'Scrub progress (ignore scroll)' }), scrubOn]),
      scrub,
    ]));

    // Sections
    const openSet = new Set(store.open || ['Saccades']);
    const sections = [];
    SCHEMA().forEach(([title, rows]) => {
      const body = h('div', { class: 't-body' });
      rows.forEach((row) => body.appendChild(control(row)));
      const d = h('details', {}, [h('summary', { text: title }), body]);
      d.open = openSet.has(title);
      d.addEventListener('toggle', save);
      d.dataset.title = title;
      sections.push(d);
      root.appendChild(d);
    });
    function openSections() { return sections.filter((d) => d.open).map((d) => d.dataset.title); }

    function control([path, label, a, b, step]) {
      const value = get(eye.config, path);
      const id = 'eye-t-' + path.replace('.', '-');
      if (Array.isArray(a)) {
        const sel = h('select', { id }, a.map((o) => h('option', { value: o, text: o })));
        sel.addEventListener('change', () => { set(eye.config, path, sel.value); save(); });
        syncers.push(() => { sel.value = get(eye.config, path); });
        return h('div', { class: 't-row' }, [h('label', { for: id, text: label }), sel]);
      }
      if (typeof value === 'boolean') {
        const cb = h('input', { type: 'checkbox', id });
        cb.addEventListener('change', () => { set(eye.config, path, cb.checked); refresh(); save(); });
        syncers.push(() => { cb.checked = get(eye.config, path); });
        return h('div', { class: 't-row t-inline' }, [h('label', { for: id, text: label }), cb]);
      }
      if (typeof value === 'string') {
        const col = h('input', { type: 'color', id });
        col.addEventListener('input', () => { set(eye.config, path, col.value); save(); });
        syncers.push(() => { col.value = get(eye.config, path); });
        return h('div', { class: 't-row t-inline' }, [h('label', { for: id, text: label }), col]);
      }
      const range = h('input', { type: 'range', min: a, max: b, step, id });
      const num = h('input', { type: 'number', step });
      const apply = (v) => {
        v = parseFloat(v);
        if (!isFinite(v)) return;
        set(eye.config, path, v);
        range.value = v; num.value = v;
        save();
      };
      range.addEventListener('input', () => apply(range.value));
      num.addEventListener('change', () => apply(num.value));
      syncers.push(() => { const v = get(eye.config, path); range.value = v; num.value = v; });
      return h('div', { class: 't-row' }, [h('label', { for: id, text: label }), range, num]);
    }

    function refresh() {
      syncers.forEach((s) => s());
      pauseBtn.textContent = eye.config.motion.paused ? 'Play' : 'Pause';
    }

    function reset() {
      eye.resetConfig();
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      refresh();
      save();
    }

    async function copy() {
      const json = JSON.stringify(eye.config, null, 2);
      try { await navigator.clipboard.writeText(json); }
      catch (e) {
        const ta = h('textarea', { style: 'position:fixed;opacity:0' });
        ta.value = json; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (err) { /* ignore */ }
        ta.remove();
      }
      copyBtn.textContent = 'Copied';
      setTimeout(() => { copyBtn.textContent = 'Copy JSON'; }, 1200);
    }

    // Readout (only while visible)
    let raf = 0;
    function tick() {
      const s = eye.state;
      read.textContent =
        `p ${s.p.toFixed(3)}  lid ${s.lid.toFixed(3)}  inv ${s.inversion.toFixed(2)}\n` +
        `active ${s.active.toFixed(2)}${s.reduced ? '  reduced-motion' : ''}`;
      if (!scrubOn.checked) scrub.value = s.p;
      raf = requestAnimationFrame(tick);
    }
    function show(v) {
      root.hidden = !v;
      cancelAnimationFrame(raf);
      if (v) raf = requestAnimationFrame(tick);
    }

    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key.toLowerCase() === toggleKey) { show(root.hidden); save(); }
    }
    document.addEventListener('keydown', onKey);

    document.body.appendChild(root);
    refresh();
    show(store.visible !== false);

    return {
      show,
      destroy() {
        cancelAnimationFrame(raf);
        document.removeEventListener('keydown', onKey);
        root.remove();
      },
    };
  }

  global.EyeTuner = { attach };
})(window);
