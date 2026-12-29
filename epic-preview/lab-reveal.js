/* Chronicles of the Kingdom — Exact Reveal Lab v8 Engine ported to Epic Journey Series 8 (Slot #2)
   Preserves: 0.325x card-shaped SDF golden light wave, 0.57 glow-floor living card-edge glow strictly behind card
   (zero black edge/shadow), per-character RTL Hebrew -> warm ivory English chain-translation, embers/motes,
   settled text sparkles, and synchronized shroud-bloom callback. */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PI2 = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Precomputed LUTs (exact Reveal Lab v8 perf optimisation for 60fps iPhone 15)
  const LUT = (function () {
    const e1 = new Float32Array(8192);
    const e2 = new Float32Array(8192);
    const e3 = new Float32Array(8192);
    for (let i = 0; i < 8192; i++) {
      const x = i / 1024;
      e1[i] = Math.exp(-x);
      e2[i] = Math.exp(-x);
      e3[i] = Math.exp(-x);
    }
    const p85 = new Float32Array(4096);
    const p11 = new Float32Array(4096);
    const p125 = new Float32Array(4096);
    const p24 = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) {
      const u = i / 4095;
      p85[i] = Math.pow(u, 0.85);
      p11[i] = Math.pow(u, 1.1);
      p125[i] = Math.pow(u, 1.25);
      const a = i / 1024;
      p24[i] = Math.pow(a, 2.4);
    }
    return { e1, e2, e3, pw: { p85, p11, p125, p24 } };
  })();

  const sprites = {};
  function sprite(key, stops) {
    if (sprites[key]) return sprites[key];
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [s, col] of stops) g.addColorStop(s, col);
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return (sprites[key] = c);
  }

  const dustSprite = () => sprite('dust', [
    [0, 'rgba(255,248,225,1)'],
    [0.25, 'rgba(255,222,155,.78)'],
    [0.6, 'rgba(240,175,80,.22)'],
    [1, 'rgba(220,145,45,0)']
  ]);
  const bokehSprite = () => sprite('bokeh', [
    [0, 'rgba(255,238,195,.85)'],
    [0.45, 'rgba(255,205,120,.38)'],
    [0.8, 'rgba(240,165,65,.10)'],
    [1, 'rgba(220,140,40,0)']
  ]);
  const emberSprite = () => sprite('ember', [
    [0, 'rgba(255,253,240,1)'],
    [0.25, 'rgba(255,220,125,.92)'],
    [0.62, 'rgba(245,148,40,.35)'],
    [1, 'rgba(220,100,15,0)']
  ]);
  const sparkSprite = () => sprite('spark', [
    [0, 'rgba(255,252,238,1)'],
    [0.22, 'rgba(255,236,190,.85)'],
    [0.55, 'rgba(255,206,120,.28)'],
    [1, 'rgba(240,170,80,0)']
  ]);

  function loopNoise(u, freqs, t, seed) {
    let s = 0, w = 0;
    for (let i = 0; i < freqs.length; i++) {
      const f = freqs[i];
      const amp = 1 / (i + 1);
      const dir = (i % 2 === 0 ? 1 : -1) * (0.55 + i * 0.22);
      s += amp * Math.sin(PI2 * f * u + t * dir + seed * (i + 1.3));
      w += amp;
    }
    return s / w;
  }

  // Build exact rounded-rectangle perimeter light field around card (cw x ch) inside (rw x rh)
  function buildLightField(cw, ch, rw, rh, rd) {
    const W = Math.max(8, Math.round(rw * rd));
    const H = Math.max(8, Math.round(rh * rd));
    const cx = rw * 0.5, cy = rh * 0.5;
    const hx = cw * 0.5, hy = ch * 0.5;
    const r = Math.min(10, hx * 0.16);
    const ihx = hx - r, ihy = hy - r;
    const perim = 2 * (2 * ihx + 2 * ihy) + PI2 * r;
    const out = [];

    for (let py = 0; py < H; py++) {
      const y = (py + 0.5) / rd - cy;
      for (let px = 0; px < W; px++) {
        const x = (px + 0.5) / rd - cx;
        const ax = Math.abs(x) - ihx;
        const ay = Math.abs(y) - ihy;
        const qx = Math.max(ax, 0);
        const qy = Math.max(ay, 0);
        const d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - r;
        if (d < -4 || d > cw * 0.72) continue;

        // Parameter u in [0, 1) around perimeter
        const ang = Math.atan2(y, x);
        let u = (ang / PI2 + 1) % 1;
        // Soft fade inside card edge so seam is smooth
        const inFade = d >= 0 ? 1 : clamp((d + 4) / 4, 0, 1);
        const hb = Math.exp(-Math.max(0, d) / (cw * 0.16));
        out.push({ o: (py * W + px) * 4, d2: Math.max(0, d) * Math.max(0, d), u, inFade, hb });
      }
    }
    return { W, H, cw, ch, perim, pts: out };
  }

  function prepareLightField(raw) {
    const M = 720;
    const n = raw.pts.length;
    const o = new Int32Array(n);
    const d2 = new Float32Array(n);
    const f = new Float32Array(n);
    const fr = new Float32Array(n);
    const inFade = new Float32Array(n);
    const hb = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = raw.pts[i];
      o[i] = p.o;
      d2[i] = p.d2;
      const mf = p.u * M;
      const fl = Math.floor(mf) % M;
      f[i] = fl;
      fr[i] = mf - Math.floor(mf);
      inFade[i] = p.inFade;
      hb[i] = p.hb;
    }
    return { W: raw.W, H: raw.H, cw: raw.cw, ch: raw.ch, K: { n, o, d2, f, fr, inFade, hb } };
  }

  // v9-3e2/v9-3e3: shared translation blocks, based on Reveal Lab slot 2.
  // Each English block and its Hebrew/Greek counterpart share one grid cell sized
  // to the taller language. v9-3e3: CSS gives both languages the same px line-height,
  // and the lines are NOT spread or centred any more. Line 1 of each language starts
  // on the same line box, so line N of one sits on line N of the other whatever the
  // platform fonts are. Only a whole-block shift corrects font-metric differences.
  const translationControllers = new Map();
  const pendingTranslations = new Set();
  let translationObserver = null;
  let translationFrame = 0;
  let translationWindowWidth = window.innerWidth;

  function scaleOf(el) {
    const base = el.getBoundingClientRect();
    const rawScale = el.offsetWidth && base.width ? base.width / el.offsetWidth : 1;
    return Math.abs(rawScale - 1) < 0.02 ? 1 : rawScale;
  }

  // Top of the first rendered line, from the text itself (Range rects), in the
  // element's own unscaled px, relative to the shared block's top, with any
  // whole-block shift removed.
  function firstLineTop(el, blockTop, k) {
    const tops = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      if (node.parentElement && node.parentElement.closest('.info-chip-dot')) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = range.getClientRects();
      for (let i = 0; i < rects.length; i++) {
        if (rects[i].width < 0.5 || rects[i].height < 0.5) continue;
        tops.push(rects[i].top);
      }
    }
    if (!tops.length) return null;
    return (Math.min.apply(null, tops) - blockTop) / k - (el._translationShift || 0);
  }

  function setBlockShift(el, shift) {
    const value = Math.abs(shift) < 0.05 ? 0 : Math.round(shift * 1000) / 1000;
    if ((el._translationShift || 0) === value) return;
    el._translationShift = value;
    el.style.transform = value ? 'translateY(' + value + 'px)' : '';
  }

  function clearWordOffsets(el) {
    const words = el._translationWords || (el._translationWords = Array.from(el.querySelectorAll('.wd, .hb-ch')));
    for (const word of words) {
      if (word._translationOffset) {
        word._translationOffset = 0;
        word.style.transform = '';
      }
    }
  }

  function fitTranslationBlocks(controllers) {
    const pairs = [];
    const fitted = [];
    // Read widths first; a hidden panel is fitted by its ResizeObserver when shown.
    for (const ctrl of controllers) {
      if (!ctrl.stack || !ctrl.stack.getBoundingClientRect().width) continue;
      fitted.push(ctrl);
      for (const p of ctrl.pairs) pairs.push(p);
    }
    // Reset earlier shifts before measuring.
    for (const p of pairs) {
      clearWordOffsets(p.en);
      clearWordOffsets(p.hb);
      setBlockShift(p.en, 0);
      setBlockShift(p.hb, 0);
      if (p.block.style.minHeight) p.block.style.minHeight = '';
    }
    for (const p of pairs) {
      const blockRect = p.block.getBoundingClientRect();
      const k = scaleOf(p.en);
      const enTop = firstLineTop(p.en, blockRect.top, k);
      const hbTop = firstLineTop(p.hb, blockRect.top, k);
      let enShift = 0, hbShift = 0;
      if (enTop !== null && hbTop !== null) {
        // Move the language whose first line sits higher down to the other one.
        if (enTop < hbTop) enShift = hbTop - enTop;
        else hbShift = enTop - hbTop;
      }
      setBlockShift(p.en, enShift);
      setBlockShift(p.hb, hbShift);
      const enRect = p.en.getBoundingClientRect();
      const hbRect = p.hb.getBoundingClientRect();
      const height = Math.max(enRect.bottom, hbRect.bottom, blockRect.top) - blockRect.top;
      p.block.style.minHeight = (height / k).toFixed(3) + 'px';
      p.block.dataset.aligned = 'true';
    }
    for (const ctrl of fitted) {
      ctrl.width = ctrl.stack.clientWidth;
      ctrl.fitted = true;
      pendingTranslations.delete(ctrl);
    }
  }

  function cleanupTranslations() {
    for (const [stack, ctrl] of translationControllers) {
      if (!stack.isConnected && ctrl.connectedOnce) {
        if (translationObserver) translationObserver.unobserve(stack);
        translationControllers.delete(stack);
        pendingTranslations.delete(ctrl);
      } else if (stack.isConnected) {
        ctrl.connectedOnce = true;
      }
    }
  }

  function flushTranslations() {
    translationFrame = 0;
    cleanupTranslations();
    const list = Array.from(pendingTranslations).filter(ctrl => ctrl.stack && ctrl.stack.isConnected);
    if (!list.length) return;
    fitTranslationBlocks(list);
    for (const ctrl of list) {
      if (ctrl.fitted) ctrl.remeasure();
    }
  }

  function scheduleTranslationFit(ctrl) {
    if (!ctrl.stack) return;
    pendingTranslations.add(ctrl);
    if (!translationFrame) translationFrame = requestAnimationFrame(flushTranslations);
  }

  function scheduleAllTranslationFits() {
    cleanupTranslations();
    translationControllers.forEach(ctrl => scheduleTranslationFit(ctrl));
  }

  function registerTranslation(ctrl) {
    if (!ctrl.stack) return;
    if (!translationObserver) {
      if ('ResizeObserver' in window) {
        translationObserver = new ResizeObserver(entries => {
          for (const entry of entries) {
            const item = translationControllers.get(entry.target);
            if (!item) continue;
            const width = entry.target.clientWidth;
            if (width && (!item.fitted || width !== item.width)) scheduleTranslationFit(item);
          }
        });
      }
      const onResize = () => {
        const width = window.innerWidth;
        if (width === translationWindowWidth) {
          // Mobile browser chrome changes only the height; leave the text layout alone.
          return;
        }
        translationWindowWidth = width;
        scheduleAllTranslationFits();
      };
      window.addEventListener('resize', onResize);
      window.addEventListener('orientationchange', scheduleAllTranslationFits);
      if (document.fonts) {
        document.fonts.ready.then(scheduleAllTranslationFits).catch(() => {});
        if (document.fonts.addEventListener) {
          document.fonts.addEventListener('loadingdone', scheduleAllTranslationFits);
        }
      }
      if ('MutationObserver' in window) {
        new MutationObserver(scheduleAllTranslationFits).observe(document.documentElement, {
          attributes: true, attributeFilter: ['class']
        });
      }
    }
    cleanupTranslations();
    translationControllers.set(ctrl.stack, ctrl);
    if (translationObserver) translationObserver.observe(ctrl.stack);
  }

  let activeWaveFollow = null;

  function createLabReveal(zone, opts) {
    opts = opts || {};
    const SPEED = opts.speed || 0.325;
    const GLOW_FLOOR = opts.glowFloor || 0.57;
    const SETTLED_EDGE = 0.72;
    const LEN_BASE = 0.34;
    const BRIDGE = 0.42;
    const WAVE_START = 40;
    const FLIP_MS = 650;
    const SWEEP_MS = 1850;
    const TAIL_MS = 680;
    const BAND = 26;
    const HOT = 52;

    const onBloom = typeof opts.onBloom === 'function' ? opts.onBloom : null;
    const getScale = typeof opts.getScale === 'function' ? opts.getScale : () => 1;

    const fxCanvas = zone.querySelector('.lab-fx-canvas');
    const ctx = fxCanvas.getContext('2d');
    const raysCanvas = document.createElement('canvas');
    const rctx = raysCanvas.getContext('2d');

    const cardWell = zone.querySelector('.card-well');
    const pocketEl = zone.querySelector('.dark-pocket');

    // Canvas coordinate box in unscaled zone CSS px (generous margin around card + text)
    // v8-5: padding grows with the light's reach so the pool + wavefront feather to zero INSIDE the canvas.
    // (v8-4 used 140/120/100, so the canvas box clipped the light: the hard vertical line edges Luke saw.)
    const PAD_X = 140;
    const PAD_TOP = 120;
    const PAD_BOT = 100;
    let padX = PAD_X, padTop = PAD_TOP, padBot = PAD_BOT;
    let textEnd = 680;
    let maxR = 760;
    let cvW = 620;
    let cvH = 1100;
    let dpr = Math.min(window.devicePixelRatio || 1, (window.innerWidth || 1280) <= 480 ? 1.5 : 2.0);

    let cardBox = { left: PAD_X + 93, top: PAD_TOP, width: 154, height: 215, r: 10 };
    let chars = [];
    let hchars = [];
    let discBadges = [];
    let L = null;
    let rayImg = null;

    let state = 'waiting'; // 'waiting' | 'sweeping' | 'lit'
    let t0 = 0;
    let settledGlow = 0;
    let poolA = 0;
    let litDone = false;
    let motes = [];
    let embers = [];
    let textSparks = [];
    let nextSparkAt = 0;
    let rafId = 0;
    let active = opts.startActive !== false;
    let measured = false;
    let waitingPaused = false;
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && waitingPaused) {
        waitingPaused = false;
        if (active || state === 'sweeping') ensureLoop();
      }
    });
    let lastNow = performance.now();
    let clock = 0;

    function setCharState(c, next) {
      if (c.state === next) return;
      c.el.classList.remove('s-' + c.state);
      c.state = next;
      c.el.classList.add('s-' + next);
    }

    // Split English .en-line into per-character <span class="ch s-unlit"> while preserving .info-chip & .sc spans!
    function splitEnglishLine(lineEl, isSparkEligible) {
      const walker = document.createTreeWalker(lineEl, NodeFilter.SHOW_TEXT, null);
      const textNodes = [];
      let n;
      while ((n = walker.nextNode())) {
        if (!n.nodeValue) continue;
        // Never split the small "i" inside .info-chip-dot
        if (n.parentElement && n.parentElement.closest('.info-chip-dot')) continue;
        textNodes.push(n);
      }

      for (const tn of textNodes) {
        const str = tn.nodeValue;
        const frag = document.createDocumentFragment();
        const tokens = str.split(/(\s+)/);
        for (const tok of tokens) {
          if (!tok) continue;
          if (/^\s+$/.test(tok)) {
            frag.appendChild(document.createTextNode(tok));
          } else {
            const wd = document.createElement('span');
            wd.className = 'wd';
            for (let i = 0; i < tok.length; i++) {
              const ch = document.createElement('span');
              ch.className = 'ch s-unlit';
              ch.textContent = tok[i];
              wd.appendChild(ch);
              chars.push({
                el: ch,
                line: lineEl,
                x: 0,
                y: 0,
                d: 0,
                jit: (Math.random() - 0.5) * 18,
                state: 'unlit',
                ignited: false,
                spark: isSparkEligible && /[A-Za-z]/.test(tok[i])
              });
            }
            frag.appendChild(wd);
          }
        }
        tn.parentNode.replaceChild(frag, tn);
      }
    }

    // Split RTL Hebrew .hb-line into word spans so RTL cursive/word shaping stays crisp while chain-translating
    function splitHebrewLine(lineEl) {
      const str = lineEl.textContent || '';
      lineEl.textContent = '';
      const frag = document.createDocumentFragment();
      const tokens = str.split(/(\s+)/);
      for (const tok of tokens) {
        if (!tok) continue;
        if (/^\s+$/.test(tok)) {
          frag.appendChild(document.createTextNode(tok));
        } else {
          const sp = document.createElement('span');
          sp.className = 'hb-ch s-unlit';
          sp.textContent = tok;
          frag.appendChild(sp);
          hchars.push({
            el: sp,
            line: lineEl,
            x: 0,
            y: 0,
            d: 0,
            jit: (Math.random() - 0.5) * 16,
            state: 'unlit',
            ignited: false
          });
        }
      }
      lineEl.appendChild(frag);
    }

    function buildText() {
      chars = [];
      hchars = [];
      const enLines = zone.querySelectorAll('.tl .en-line');
      enLines.forEach(el => {
        const sparkOk = !el.classList.contains('en-meta');
        splitEnglishLine(el, sparkOk);
      });
      const hbLines = zone.querySelectorAll('.tl .hb-line');
      hbLines.forEach(el => splitHebrewLine(el));

      discBadges = Array.from(zone.querySelectorAll('.info-chip')).map(btn => ({
        btn,
        dot: btn.querySelector('.info-chip-dot'),
        shown: false
      }));
    }

    // Signed distance from card rounded-rectangle perimeter in canvas-local px
    function cardSDF(x, y) {
      const cx = cardBox.left + cardBox.width * 0.5;
      const cy = cardBox.top + cardBox.height * 0.5;
      const r = cardBox.r;
      const ihx = cardBox.width * 0.5 - r;
      const ihy = cardBox.height * 0.5 - r;
      const ax = Math.abs(x - cx) - ihx;
      const ay = Math.abs(y - cy) - ihy;
      const qx = Math.max(ax, 0);
      const qy = Math.max(ay, 0);
      return Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - r;
    }

    function wobble(a, time, R) {
      const k = Math.min(1, R / 140);
      return k * (
        Math.sin(a * 5 + time * 1.7) * 2.6 +
        Math.sin(a * 11 - time * 2.3) * 1.5 +
        Math.sin(a * 23 + time * 3.1) * 0.7
      );
    }

    // Exact Reveal Lab v8 perimeter walk: arc-length parameter t around the card rounded rectangle
    // pushed out by F. Straight sides stay straight and corners are true circular arcs. The old
    // ray-intersection approximation kinked at the corners and made the wave look faceted / janky.
    function pointOnOffsetCard(F, t) {
      const cx = cardBox.left + cardBox.width * 0.5;
      const cy = cardBox.top + cardBox.height * 0.5;
      const hw = cardBox.width * 0.5, hh = cardBox.height * 0.5;
      F = Math.max(F, -cardBox.r + 0.5);
      const rr = cardBox.r + F, w = 2 * (hw + F), h = 2 * (hh + F);
      const sw = Math.max(0, w - 2 * rr), sh = Math.max(0, h - 2 * rr), arc = Math.PI * rr / 2;
      const per = 2 * sw + 2 * sh + 4 * arc;
      let u = (((t % 1) + 1) % 1) * per;
      const L = cx - hw - F, T = cy - hh - F, Rr = cx + hw + F, B = cy + hh + F;
      if (u < sw) return [L + rr + u, T];
      u -= sw;
      if (u < arc) { const a = -Math.PI / 2 + u / rr; return [Rr - rr + Math.cos(a) * rr, T + rr + Math.sin(a) * rr]; }
      u -= arc;
      if (u < sh) return [Rr, T + rr + u];
      u -= sh;
      if (u < arc) { const a = u / rr; return [Rr - rr + Math.cos(a) * rr, B - rr + Math.sin(a) * rr]; }
      u -= arc;
      if (u < sw) return [Rr - rr - u, B];
      u -= sw;
      if (u < arc) { const a = Math.PI / 2 + u / rr; return [L + rr + Math.cos(a) * rr, B - rr + Math.sin(a) * rr]; }
      u -= arc;
      if (u < sh) return [L, B - rr - u];
      u -= sh;
      const a = Math.PI + u / Math.max(rr, 0.001); return [L + rr + Math.cos(a) * rr, T + rr + Math.sin(a) * rr];
    }

    function wellRadius() {
      const img = cardWell.querySelector('.placed-card-img');
      const placed = zone.classList.contains('is-placed') || zone.classList.contains('is-revealing');
      const el = placed && img ? img : cardWell;
      const v = parseFloat(getComputedStyle(el).borderTopLeftRadius);
      return Number.isFinite(v) && v > 0 ? v : 10;
    }

    const translationStack = zone.querySelector('.lab-text-stack');
    const translation = {
      stack: translationStack,
      pairs: translationStack ? Array.from(translationStack.querySelectorAll(':scope > .tl')).map(block => ({
        block: block,
        en: block.querySelector(':scope > .en-line'),
        hb: block.querySelector(':scope > .hb-line')
      })).filter(pair => pair.en && pair.hb) : [],
      width: 0,
      fitted: false,
      connectedOnce: false,
      remeasure: () => {
        if (active || state === 'sweeping') measure();
        else measured = false;
      }
    };
    let fittingTranslation = false;

    function measure() {
      if (translation.stack && !fittingTranslation &&
          (!translation.fitted || pendingTranslations.has(translation) ||
           translation.width !== translation.stack.clientWidth)) {
        fittingTranslation = true;
        try { fitTranslationBlocks([translation]); }
        finally { fittingTranslation = false; }
      }
      measureOnce();
      const before = padX + '|' + padTop;
      measureOnce();
      if (before !== padX + '|' + padTop) measureOnce();
      measured = true;
    }

    function measureOnce() {

      const s = Math.max(0.05, getScale());
      const zr = zone.getBoundingClientRect();
      const zw = zone.offsetWidth || 340;
      const zh = zone.offsetHeight || 860;

      const reach = (textEnd || 680) + 110;
      const poolReach = reach + cardBox.height * 0.42 + 40;
      const need = Math.ceil(Math.max(reach, poolReach) + 60);
      padX = Math.max(PAD_X, need);
      padTop = Math.max(PAD_TOP, need);
      padBot = Math.max(PAD_BOT, need);
      cvW = Math.ceil(zw + padX * 2);
      cvH = Math.ceil(zh + padTop + padBot);
      fxCanvas.style.left = (-padX) + 'px';
      fxCanvas.style.top = (-padTop) + 'px';
      fxCanvas.style.width = cvW + 'px';
      fxCanvas.style.height = cvH + 'px';

      dpr = Math.min(window.devicePixelRatio || 1, (window.innerWidth || 1280) <= 480 ? 1.5 : 2.0);
      if (fxCanvas.width !== Math.round(cvW * dpr) || fxCanvas.height !== Math.round(cvH * dpr)) {
        fxCanvas.width = Math.round(cvW * dpr);
        fxCanvas.height = Math.round(cvH * dpr);
      }

      const cr = cardWell.getBoundingClientRect();
      cardBox = {
        left: (cr.left - zr.left) / s + padX,
        top: (cr.top - zr.top) / s + padTop,
        width: cr.width / s,
        height: cr.height / s,
        r: wellRadius()
      };

      let maxD = 260;
      for (const c of chars) {
        const r = c.el.getBoundingClientRect();
        c.x = (r.left - zr.left) / s + (r.width / s) * 0.5 + padX;
        c.y = (r.top - zr.top) / s + (r.height / s) * 0.5 + padTop;
        c.d = cardSDF(c.x, c.y);
        if (c.d + c.jit > maxD) maxD = c.d + c.jit;
      }
      for (const c of hchars) {
        const r = c.el.getBoundingClientRect();
        c.x = (r.left - zr.left) / s + (r.width / s) * 0.5 + padX;
        c.y = (r.top - zr.top) / s + (r.height / s) * 0.5 + padTop;
        c.d = cardSDF(c.x, c.y);
        if (c.d + c.jit > maxD) maxD = c.d + c.jit;
      }

      textEnd = maxD + 30;
      maxR = textEnd + 110;
    }

    function spawnMotes() {
      const cx = cardBox.left + cardBox.width * 0.5;
      const cy = cardBox.top + cardBox.height * 0.5;
      for (let i = 0; i < 34; i++) {
        const ang = Math.random() * PI2;
        const spd = 18 + Math.random() * 58;
        const bokeh = Math.random() < 0.28;
        motes.push({
          x: cx + (Math.random() - 0.5) * cardBox.width * 0.9,
          y: cy + (Math.random() - 0.5) * cardBox.height * 0.9,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 12,
          size: bokeh ? 7 + Math.random() * 9 : 2.2 + Math.random() * 3.5,
          peak: bokeh ? 0.26 + Math.random() * 0.18 : 0.65 + Math.random() * 0.35,
          life: 0,
          ttl: 1.6 + Math.random() * 1.9,
          curl: 1.1 + Math.random() * 1.4,
          ph: Math.random() * PI2,
          tw: 4 + Math.random() * 4,
          bokeh
        });
      }
    }

    function spawnEmber(x, y) {
      if (embers.length > 140 || reduceMotion) return;
      if (Math.random() > 0.32) return;
      embers.push({
        x: x + (Math.random() - 0.5) * 3,
        y: y + (Math.random() - 0.5) * 3,
        vx: (Math.random() - 0.5) * 24,
        vy: -16 - Math.random() * 28,
        size: 1.1 + Math.random() * 1.4,
        life: 0,
        ttl: 0.45 + Math.random() * 0.5
      });
    }

    function drawFront(R, time, alpha) {
      if (alpha <= 0.005 || R <= 1) return;
      const cx = cardBox.left + cardBox.width * 0.5;
      const cy = cardBox.top + cardBox.height * 0.5;

      // Warm expanding pool behind the leading edge
      const poolR = Math.max(20, R + cardBox.height * 0.42);
      const pg = ctx.createRadialGradient(cx, cy, Math.max(4, cardBox.width * 0.25), cx, cy, poolR);
      pg.addColorStop(0, 'rgba(255, 224, 146, ' + (alpha * 0.30).toFixed(3) + ')');
      pg.addColorStop(0.58, 'rgba(246, 186, 82, ' + (alpha * 0.16).toFixed(3) + ')');
      pg.addColorStop(0.88, 'rgba(255, 232, 168, ' + (alpha * 0.22).toFixed(3) + ')');
      pg.addColorStop(1, 'rgba(240, 175, 65, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(cx, cy, poolR, 0, PI2);
      ctx.fill();

      // Card-shaped wobbled luminous wavefront ring
      const steps = 360;
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = u * PI2;
        const rr = Math.max(2, R + wobble(a, time, R));
        const [px, py] = pointOnOffsetCard(rr, u);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      const isLight = document.documentElement.classList.contains('polarity-light');
      if (isLight) {
        // Series 13 Option A: warm amber-gold normal-blend backing halo so the wave stays rich on sunlit parchment
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = 'rgba(198, 139, 30, ' + (alpha * 0.45).toFixed(3) + ')';
        ctx.lineWidth = 30;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(176, 114, 18, ' + (alpha * 0.38).toFixed(3) + ')';
        ctx.lineWidth = 14;
        ctx.stroke();
        ctx.restore();
      }

      // Soft outer gold halo
      ctx.strokeStyle = 'rgba(255, 212, 118, ' + (alpha * (isLight ? 0.42 : 0.34)).toFixed(3) + ')';
      ctx.lineWidth = 26;
      ctx.stroke();

      // Bright mid wave
      ctx.strokeStyle = isLight
        ? 'rgba(255, 241, 184, ' + (alpha * 0.78).toFixed(3) + ')'
        : 'rgba(255, 236, 174, ' + (alpha * 0.62).toFixed(3) + ')';
      ctx.lineWidth = 10;
      ctx.stroke();

      // Crisp white-gold ignition crest
      ctx.strokeStyle = isLight
        ? 'rgba(255, 246, 212, ' + (alpha * 0.92).toFixed(3) + ')'
        : 'rgba(255, 250, 224, ' + (alpha * 0.85).toFixed(3) + ')';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
    }

    function drawEdgeRays(time, now) {
      const waiting = state === 'waiting';
      const rw = cardBox.width * 2.55;
      const rh = cardBox.height * 2.15;
      const rd = 0.34;
      const W = Math.max(8, Math.round(rw * rd));
      const H = Math.max(8, Math.round(rh * rd));
      if (raysCanvas.width !== W || raysCanvas.height !== H) {
        raysCanvas.width = W;
        raysCanvas.height = H;
      }
      rctx.setTransform(1, 0, 0, 1, 0, 0);
      rctx.clearRect(0, 0, W, H);

      const rs = Math.max(0, now - t0) / 1000;
      // Empty active slot (waiting): full living Reveal Lab glow, as on the lab pre-placed card.
      const swell = (waiting || state === 'lit') ? 0 : Math.min(1, rs / 0.55);
      let edgeFade = waiting ? 1 : state === 'lit'
        ? SETTLED_EDGE * settledGlow
        : Math.max(rs < 0.6 ? 1 : Math.max(0, 1 - (rs - 0.6) / 0.9), SETTLED_EDGE * settledGlow);
      if (edgeFade <= 0.01) return;

      if (!L || L.W !== W || L.H !== H || Math.abs(L.cw - cardBox.width) > 0.5) {
        L = prepareLightField(buildLightField(cardBox.width, cardBox.height, rw, rh, rd));
      }
      const t = reduceMotion ? 2.4 : time;
      if (!rayImg || rayImg.width !== W || rayImg.height !== H) {
        rayImg = rctx.createImageData(W, H);
      }
      const px = rayImg.data;
      px.fill(0);

      const M = 720;
      const I = new Float32Array(M);
      const TEX = new Float32Array(M);
      for (let m = 0; m < M; m++) {
        const u = m / M;
        const n1 = loopNoise(u, [3, 5, 7], t, 1.0);
        const n2 = loopNoise(u + 0.013 * Math.sin(t * 0.4), [6, 9, 11], t * 1.3, 2.7);
        let v = 0.5 + 0.5 * (1.5 * n1 + 0.8 * n2) * 1.3;
        v = clamp(v, 0, 1);
        v = v * v * (3 - 2 * v);
        I[m] = GLOW_FLOOR + (1 - GLOW_FLOOR) * Math.pow(v, 1.35);
        TEX[m] = 0.5 + 0.5 * (
          0.6 * Math.sin(PI2 * 29 * u - t * 0.9 + 0.7) +
          0.4 * Math.sin(PI2 * 43 * u + t * 1.2 + 2.1)
        );
      }

      const cw = cardBox.width;
      const bridgeA = waiting ? 0 : BRIDGE * Math.min(1, Math.max(poolA, edgeFade)); // lab 'down' state: bridge 0
      const settledOnly = waiting || state === 'lit' || (settledGlow > 0 && edgeFade <= SETTLED_EDGE * settledGlow + 0.001);
      const maxLen = 0.21 * cw * (1 + 0.9 * swell) * (settledOnly ? 0.84 : 1);

      const K = L.K, E1 = LUT.e1, E2 = LUT.e2, E3 = LUT.e3, PW = LUT.pw;
      const glowK = 1 / (0.24 * cw * 0.24 * cw * 0.5);
      const rootK = 1 / ((0.024 * cw + 0.6) ** 2);
      const seamK = 1 / ((0.010 * cw + 0.35) ** 2);

      for (let q = 0; q < K.n; q++) {
        const f = K.f[q], fl = f | 0, m1 = fl + 1 < M ? fl + 1 : 0, fr = K.fr[q];
        const it = I[fl] * (1 - fr) + I[m1] * fr;
        const tx = TEX[fl] * (1 - fr) + TEX[m1] * fr;
        const d2 = K.d2[q];
        const len = maxLen * (LEN_BASE + (1 - LEN_BASE) * it) * (0.62 + 0.38 * tx);
        let x = d2 / (len * len * 0.42) * 1024; if (x > 8191) x = 8191;
        const body = E1[x | 0] * PW.p85[(it * 4095) | 0] * (0.78 + 0.22 * tx);
        x = d2 * glowK * 1024; if (x > 8191) x = 8191;
        const glow = E2[x | 0] * (0.12 + 0.55 * it);
        x = d2 * rootK * 1024; if (x > 8191) x = 8191;
        const root = E3[x | 0] * PW.p125[(it * 4095) | 0];
        x = d2 * seamK * 1024; if (x > 8191) x = 8191;
        const seam = E3[x | 0] * PW.p11[(it * 4095) | 0];

        let a = 0.62 * body + 0.32 * glow + 0.95 * root;
        a = PW.p24[Math.min(4095, (a * 1024) | 0)] * 0.95 + 1.6 * seam;
        x = a * 1.3 * 1024; if (x > 8191) x = 8191;
        a = 1 - E3[x | 0];

        if (bridgeA > 0) {
          const hb = bridgeA * K.hb[q];
          a = 1 - (1 - Math.min(a, 1)) * (1 - hb);
        }
        a *= K.inFade[q];
        if (a <= 0.003) continue;
        if (a > 1.25) a = 1.25;

        let hot = Math.max(root, seam) * 1.25; if (hot > 1) hot = 1;
        const o = K.o[q];
        px[o]     = 236 + 19 * hot;
        px[o + 1] = 168 + 70 * hot + 10 * body;
        px[o + 2] = 84 + 120 * hot;
        px[o + 3] = (a * 255 + 0.5) | 0;
      }
      rctx.putImageData(rayImg, 0, 0);

      // Draw strictly OUTSIDE the card footprint (evenodd clip) so zero light bleeds on top of the card
      const rx = cardBox.left + cardBox.width * 0.5 - rw * 0.5;
      const ry = cardBox.top + cardBox.height * 0.5 - rh * 0.5;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, cvW, cvH);
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(cardBox.left + 1, cardBox.top + 1, cardBox.width - 2, cardBox.height - 2, cardBox.r - 1);
      } else {
        ctx.rect(cardBox.left + 1, cardBox.top + 1, cardBox.width - 2, cardBox.height - 2);
      }
      ctx.clip('evenodd');
      ctx.globalAlpha = edgeFade;
      ctx.drawImage(raysCanvas, rx, ry, rw, rh);
      ctx.restore();
    }

    function drawMotes(dt, time) {
      const ds = dustSprite(), bs = bokehSprite();
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i];
        m.life += dt;
        if (m.life >= m.ttl) { motes.splice(i, 1); continue; }
        const t = m.life / m.ttl;
        m.vx += Math.sin(time * m.curl + m.ph) * 14 * dt;
        m.vy += (Math.cos(time * m.curl * 0.8 + m.ph) * 8 - 6) * dt;
        m.vx *= (1 - 0.6 * dt); m.vy *= (1 - 0.4 * dt);
        m.x += m.vx * dt; m.y += m.vy * dt;
        const fade = Math.min(1, t / 0.15) * Math.pow(1 - t, 1.4);
        const tw = m.bokeh ? 1 : 0.7 + 0.3 * Math.sin(time * m.tw + m.ph);
        ctx.globalAlpha = m.peak * fade * tw;
        const s = m.size * (m.bokeh ? 1 + t * 0.4 : 1);
        ctx.drawImage(m.bokeh ? bs : ds, m.x - s, m.y - s, s * 2, s * 2);
      }
      const es = emberSprite();
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.life += dt;
        if (e.life >= e.ttl) { embers.splice(i, 1); continue; }
        const t = e.life / e.ttl;
        e.vy += 20 * dt; e.x += e.vx * dt; e.y += e.vy * dt;
        ctx.globalAlpha = (1 - t) * 0.95;
        const s = e.size * (1 - t * 0.5);
        ctx.drawImage(es, e.x - s * 1.6, e.y - s * 1.6, s * 3.2, s * 3.2);
      }
      ctx.globalAlpha = 1;
    }

    function drawTextSparks(dt, time, now) {
      if (state === 'lit' && !reduceMotion) {
        if (!nextSparkAt) nextSparkAt = now + 600;
        if (now >= nextSparkAt) {
          if (textSparks.length < 3) {
            const list = chars.filter(c => c.state === 'lit' && c.spark);
            if (list.length) {
              const c = list[Math.floor(Math.random() * list.length)];
              textSparks.push({
                x: c.x + (Math.random() - 0.5) * 3,
                y: c.y + (Math.random() - 0.5) * 3,
                vx: (Math.random() - 0.5) * 5,
                vy: -5 - Math.random() * 6,
                size: 1.9 + Math.random() * 1.2,
                life: 0,
                ttl: 1.5 + Math.random() * 0.7,
                ph: Math.random() * PI2,
                sway: 0.8 + Math.random() * 1.2
              });
            }
          }
          nextSparkAt = now + 1050 + Math.random() * 1050;
        }
      }
      if (!textSparks.length) return;
      const sp = sparkSprite();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = textSparks.length - 1; i >= 0; i--) {
        const m = textSparks[i];
        m.life += dt;
        if (m.life >= m.ttl) { textSparks.splice(i, 1); continue; }
        const t = m.life / m.ttl;
        m.x += (m.vx + Math.sin(time * m.sway + m.ph) * 4) * dt;
        m.y += m.vy * dt;
        const env = Math.min(1, t / 0.22) * Math.pow(1 - t, 1.3);
        const tw = 0.72 + 0.28 * Math.sin(time * 7 + m.ph);
        const a = env * tw;
        const r = m.size * (0.7 + 0.3 * env);
        ctx.globalAlpha = a;
        ctx.drawImage(sp, m.x - r * 3, m.y - r * 3, r * 6, r * 6);
        ctx.globalAlpha = a * 0.9;
        ctx.strokeStyle = 'rgba(255, 248, 226, 1)';
        ctx.lineWidth = 0.6;
        const len = r * 3.2 * (0.6 + 0.4 * env);
        ctx.beginPath();
        ctx.moveTo(m.x - len, m.y); ctx.lineTo(m.x + len, m.y);
        ctx.moveTo(m.x, m.y - len); ctx.lineTo(m.x, m.y + len);
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    function updateBadges() {
      for (const b of discBadges) {
        if (b.shown) continue;
        const cs = chars.filter(c => b.btn.contains(c.el));
        if (cs.length && cs.every(c => c.state === 'lit' || c.state === 'hot')) {
          b.shown = true;
          b.btn.classList.add('badge-lit');
        }
      }
    }

    function frame(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      clock += dt;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cvW, cvH);
      ctx.globalCompositeOperation = 'lighter';

      if (state === 'sweeping' || state === 'lit') {
        const landed = clamp((now - t0) / FLIP_MS, 0, 1);
        settledGlow = Math.max(settledGlow, landed * landed * (3 - 2 * landed));
      }

      if (state === 'sweeping') {
        const e = (now - t0 - WAVE_START) * SPEED;
        const total = SWEEP_MS + TAIL_MS;
        const p = clamp(e / total, 0, 1);
        let R = 0;
        if (e <= SWEEP_MS) {
          const q = clamp(e / SWEEP_MS, 0, 1);
          const eased = 0.25 * q + 0.75 * (q * q * (3 - 2 * q));
          R = eased * textEnd;
        } else {
          const q = clamp((e - SWEEP_MS) / TAIL_MS, 0, 1);
          R = textEnd + (maxR - textEnd) * (1 - Math.pow(1 - q, 1.6));
        }

        const frontFade = p >= 1 ? Math.max(0, 1 - (e - total) / 700) : Math.min(1, Math.max(0, e) / 160);
        poolA = e < 0 ? 0 : (e < 1300 ? 1 : Math.max(0, 1 - (e - 1300) / 1500));

        // Synchronized shroud bloom & dark pocket fade-in
        const bloomFrac = clamp(R / Math.max(1, textEnd), 0, 1);
        if (onBloom) onBloom(bloomFrac);
        if (pocketEl) pocketEl.style.opacity = String(clamp(bloomFrac * 1.45, 0, 1).toFixed(3));

        if (e >= 0 && !litDone) {
          for (const c of chars) {
            const rel = c.d + c.jit - R;
            if (rel > BAND) setCharState(c, 'unlit');
            else if (rel >= -BAND) {
              setCharState(c, 'burn');
              if (!c.ignited) { c.ignited = true; spawnEmber(c.x, c.y); }
            } else if (rel >= -BAND - HOT) {
              setCharState(c, 'hot');
              if (!c.ignited) c.ignited = true;
            } else {
              setCharState(c, 'lit');
              c.ignited = true;
            }
          }
          for (const c of hchars) {
            const rel = c.d + c.jit - R;
            if (rel > BAND) setCharState(c, 'unlit');
            else if (rel >= -BAND) {
              setCharState(c, 'burn');
              if (!c.ignited) { c.ignited = true; spawnEmber(c.x, c.y); }
            } else if (rel >= -BAND - HOT) {
              setCharState(c, 'hot');
              if (!c.ignited) c.ignited = true;
            } else {
              setCharState(c, 'lit');
              c.ignited = true;
            }
          }
        }
        updateBadges();

        drawFront(R, clock, Math.max(frontFade, poolA));
        if (e >= 0) updateFollow(R);

        if (p < 1 && e > 0 && !reduceMotion && Math.random() < 0.85) {
          const [ex, ey] = pointOnOffsetCard(Math.max(0, R), Math.random());
          if (ex >= 0 && ex <= cvW && ey >= 0 && ey <= cvH) {
            embers.push({
              x: ex, y: ey,
              vx: (Math.random() - 0.5) * 24,
              vy: -10 - Math.random() * 20,
              size: 0.9 + Math.random() * 1.0,
              life: 0,
              ttl: 0.45 + Math.random() * 0.45
            });
          }
        }

        if (p >= 1 && e - total > 650) {
          state = 'lit';
          litDone = true;
          for (const c of chars) setCharState(c, 'lit');
          for (const c of hchars) setCharState(c, 'lit');
          discBadges.forEach(b => { b.shown = true; b.btn.classList.add('badge-lit'); });
          if (onBloom) onBloom(1);
          if (pocketEl) pocketEl.style.opacity = '';
          zone.classList.remove('is-revealing');
          zone.classList.add('is-placed', 'is-lab-lit');
          stopFollow('ended');
        }
      }

      drawMotes(dt, clock);
      drawEdgeRays(clock, now);
      drawTextSparks(dt, clock, now);
      ctx.globalCompositeOperation = 'source-over';

      // Viewport-culling hygiene: only keep RAF ticking when active or mid-sweep.
      if (!active && state !== 'sweeping') {
        rafId = 0;
        if (state === 'waiting' && measured) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, cvW, cvH);
        }
        return;
      }
      rafId = requestAnimationFrame(frame);
      if (document.hidden) { cancelAnimationFrame(rafId); rafId = 0; waitingPaused = true; }
    }

    function ensureLoop() {
      if (!rafId) {
        if (!measured) measure();
        lastNow = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    }

    function setActive(next) {
      const want = !!next;
      if (want === active) {
        if (want && !rafId && !document.hidden) ensureLoop();
        return;
      }
      active = want;
      if (active) {
        fxCanvas.style.display = '';
        if (!measured) measure();
        if (!document.hidden) ensureLoop();
        else waitingPaused = true;
      } else if (state !== 'sweeping') {
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        waitingPaused = false;
        if (measured) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, cvW, cvH);
        }
        fxCanvas.style.display = 'none';
      }
    }

    function pause() { setActive(false); }
    function resume() { setActive(true); }

    // v9-3e4: follow the descending wave inside the Chronicle panel only.
    let follow = null;
    let followStatus = 'idle';
    let followWaveY = null;
    let followFraction = null;

    function followView(sc) {
      const r = sc.getBoundingClientRect();
      const top = Math.max(0, r.top + sc.clientTop);
      const bottom = Math.min(window.innerHeight, r.top + sc.clientTop + sc.clientHeight);
      return { top: top, bottom: bottom, height: Math.max(0, bottom - top) };
    }

    function waveYFor(R) {
      const card = cardWell.getBoundingClientRect();
      const sc = cardWell.offsetHeight ? card.height / cardWell.offsetHeight : 1;
      const k = Math.abs(sc - 1) < 0.05 ? 1 : (sc || 1);
      return card.bottom + Math.max(0, R) * k;
    }

    function stopFollow(reason) {
      if (!follow) return;
      const f = follow;
      follow = null;
      followStatus = reason;
      for (const [type, fn] of f.listeners) f.target.removeEventListener(type, fn, true);
      f.removeKey();
      f.sc.removeEventListener('scroll', f.onScroll);
      if (activeWaveFollow === cancelOwnFollow) activeWaveFollow = null;
    }

    function cancelOwnFollow(reason) { stopFollow(reason || 'cancelled'); }
    cancelOwnFollow.matches = entry => entry === zone;
    cancelOwnFollow.isTracking = () => !!follow && followStatus === 'tracking';
    cancelOwnFollow.sync = () => {
      if (!follow || followStatus === 'tracking') return;
      if (follow.expected === follow.sc.scrollTop) return;
      follow.programmatic = true;
      follow.expected = follow.sc.scrollTop;
      follow.position = follow.sc.scrollTop;
      follow.positions.push(follow.sc.scrollTop);
      if (follow.positions.length > 12) follow.positions.shift();
    };
    function notifyChronicle(sc, phase) {
      sc.dispatchEvent(new CustomEvent('ck-chronicle-sweep', { detail: { zone: zone, phase: phase } }));
    }

    function startFollow() {
      stopFollow('restarted');
      if (activeWaveFollow) activeWaveFollow('cancelled-other');
      followWaveY = null;
      followFraction = null;
      const sc = zone.closest('#labScroll');
      const mediaReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (sc) notifyChronicle(sc, 'start');
      if (reduceMotion || mediaReduced) { followStatus = 'reduced-motion'; return; }
      if (!sc || !translationStack || !cardWell) { followStatus = 'none'; return; }
      const view = followView(sc);
      const text = translationStack.getBoundingClientRect();
      if (!view.height || !text.height || sc.scrollHeight - sc.clientHeight <= 1) { followStatus = 'none'; return; }
      // The whole text is already visible: nothing to follow.
      if (text.bottom <= view.bottom + 1) { followStatus = 'fits'; return; }

      const f = {
        sc: sc,
        target: zone.closest('#labPanel') || sc,
        listeners: [],
        programmatic: false,
        expected: sc.scrollTop,
        position: sc.scrollTop,
        positions: [sc.scrollTop]
      };
      follow = f;
      followStatus = 'waiting';
      activeWaveFollow = cancelOwnFollow;

      const cancel = ev => {
        if (ev.type === 'keydown') {
          if (!['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(ev.key)) return;
        }
        stopFollow('cancelled-' + ev.type);
      };
      for (const type of ['touchstart', 'touchmove', 'wheel', 'pointerdown', 'keydown']) {
        // Keyboard input can land on the body, so bind keys to the document below.
        if (type === 'keydown') continue;
        f.target.addEventListener(type, cancel, { capture: true, passive: true });
        f.listeners.push([type, cancel]);
      }
      document.addEventListener('keydown', cancel, { capture: true, passive: true });
      f.removeKey = () => document.removeEventListener('keydown', cancel, true);

      f.onScroll = () => {
        if (follow !== f) return;
        const now = sc.scrollTop;
        if (f.programmatic && f.positions.some(v => Math.abs(v - now) <= 1)) return;
        if (Math.abs(now - f.expected) < 0.5) return;
        stopFollow('cancelled-scroll');
      };
      sc.addEventListener('scroll', f.onScroll, { passive: true });
    }

    function updateFollow(R) {
      if (!follow) return;
      const f = follow;
      const sc = f.sc;
      if (!zone.isConnected) { stopFollow('cancelled'); return; }
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        stopFollow('reduced-motion'); return;
      }
      if (followStatus !== 'tracking') notifyChronicle(sc, 'layout');
      if (follow !== f) return;
      const current = sc.scrollTop;
      if (Math.abs(current - f.expected) > 1) { stopFollow('cancelled-scroll'); return; }

      const view = followView(sc);
      if (!view.height) { stopFollow('cancelled'); return; }
      const text = translationStack.getBoundingClientRect();
      const waveY = waveYFor(R);
      followWaveY = waveY;
      followFraction = (waveY - view.top) / view.height;

      const toBottom = text.bottom + 12 - view.bottom; // Leave a little room below the last line.
      if (toBottom <= 1) { stopFollow('bottom'); return; }

      // Absolute content position, driven by this frame's wave radius.
      const middle = view.height / 2;
      const desired = current + (waveY - view.top - middle);
      if (R <= 0) return; // Do not move until the wave itself starts.
      if (desired <= f.position + 0.01 || waveY <= view.top + middle) return; // Wait until the wave passes the middle; never scroll back up.

      const maxScroll = Math.max(0, sc.scrollHeight - sc.clientHeight);
      const bottomScroll = current + toBottom;
      const next = clamp(Math.min(desired, bottomScroll), current, maxScroll);
      if (next > current) {
        if (followStatus !== 'tracking') notifyChronicle(sc, 'tracking');
        f.programmatic = true;
        sc.scrollTop = next;
        f.position = next;
        f.expected = sc.scrollTop;
        f.positions.push(sc.scrollTop);
        if (f.positions.length > 8) f.positions.shift();
        followStatus = 'tracking';
      }
      const after = followView(sc);
      const moved = sc.scrollTop - current;
      followWaveY = waveY - moved;
      followFraction = (followWaveY - after.top) / after.height;
      if (next >= bottomScroll - 1) stopFollow('bottom');
      else if (next >= maxScroll - 0.5) stopFollow('limit');
    }

    function trigger() {
      active = true;
      fxCanvas.style.display = '';
      measure();
      state = 'sweeping';
      litDone = false;
      t0 = performance.now();
      settledGlow = 0;
      poolA = 1;
      motes = [];
      embers = [];
      textSparks = [];
      nextSparkAt = 0;
      zone.classList.add('is-revealing', 'is-placed');
      zone.classList.remove('is-lab-lit');
      if (pocketEl) pocketEl.style.opacity = '0';
      spawnMotes();
      startFollow();
      ensureLoop();
    }

    function setInstantLit() {
      stopFollow('ended');
      state = 'lit';
      litDone = true;
      t0 = performance.now() - 10000;
      settledGlow = 1;
      poolA = 0;
      for (const c of chars) { setCharState(c, 'lit'); c.ignited = true; }
      for (const c of hchars) { setCharState(c, 'lit'); c.ignited = true; }
      discBadges.forEach(b => { b.shown = true; b.btn.classList.add('badge-lit'); });
      if (onBloom) onBloom(1);
      if (pocketEl) pocketEl.style.opacity = '';
      zone.classList.remove('is-revealing');
      zone.classList.add('is-placed', 'is-lab-lit');
      if (active) {
        if (!measured) measure();
        ensureLoop();
      }
    }

    function reset() {
      stopFollow('reset');
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      state = 'waiting';
      litDone = false;
      settledGlow = 0;
      poolA = 0;
      motes = [];
      embers = [];
      textSparks = [];
      nextSparkAt = 0;
      for (const c of chars) { setCharState(c, 'unlit'); c.ignited = false; }
      for (const c of hchars) { setCharState(c, 'unlit'); c.ignited = false; }
      discBadges.forEach(b => { b.shown = false; b.btn.classList.remove('badge-lit'); });
      if (pocketEl) pocketEl.style.opacity = '';
      zone.classList.remove('is-revealing', 'is-placed', 'is-lab-lit');
      if (measured) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cvW, cvH);
      }
      if (active) {
        measure();
        ensureLoop();
      }
    }

    buildText();
    registerTranslation(translation);
    scheduleTranslationFit(translation);
    if (active) {
      fxCanvas.style.display = '';
      measure();
      ensureLoop();
    } else {
      fxCanvas.style.display = 'none';
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { scheduleTranslationFit(translation); }).catch(() => {});
    }

    return {
      trigger,
      setInstantLit,
      reset,
      measure,
      setActive,
      pause,
      resume,
      isRunning: () => !!rafId,
      isActive: () => active,
      getState: () => ({
        state,
        active,
        running: !!rafId,
        chars: chars.length,
        hchars: hchars.length,
        enLit: chars.filter(c => c.state === 'lit').length,
        enBurn: chars.filter(c => c.state === 'burn' || c.state === 'hot').length,
        hbUnlit: hchars.filter(c => c.state === 'unlit').length,
        hbLit: hchars.filter(c => c.state === 'lit').length,
        settledGlow,
        follow: (function () {
          const sc = zone.closest('#labScroll');
          if (!sc || !translationStack || !cardWell) return null;
          const view = followView(sc);
          const now = performance.now();
          const e = (now - t0 - WAVE_START) * SPEED;
          const q = clamp(e / SWEEP_MS, 0, 1);
          const eased = 0.25 * q + 0.75 * (q * q * (3 - 2 * q));
          let R = eased * textEnd;
          if (e > SWEEP_MS) {
            const tq = clamp((e - SWEEP_MS) / TAIL_MS, 0, 1);
            R = textEnd + (maxR - textEnd) * (1 - Math.pow(1 - tq, 1.6));
          }
          const y = waveYFor(state === 'waiting' ? 0 : R);
          return {
            status: followStatus,
            tracking: !!follow,
            waveY: y,
            waveFraction: view.height ? (y - view.top) / view.height : null,
            panelTop: view.top,
            panelBottom: view.bottom,
            scrollTop: sc.scrollTop,
            maxScroll: Math.max(0, sc.scrollHeight - sc.clientHeight),
            textBottom: translationStack.getBoundingClientRect().bottom,
            textBottomVisible: translationStack.getBoundingClientRect().bottom <= view.bottom + 1.5
          };
        })()
      })
    };
  }

  window.CK_LAB_REVEAL = {
    create: createLabReveal,
    navigate: function (entry, phase) {
      const active = activeWaveFollow;
      if (!active) return;
      if (phase === 'before') {
        if (!entry || !active.matches(entry) || active.isTracking()) active('cancelled-navigation');
      } else if (phase === 'sync' && active.matches(entry)) {
        active.sync();
      }
    }
  };
})();
