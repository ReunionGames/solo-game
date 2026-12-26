/* Epic Journey reveal lab: face-down red description back -> atmospheric flip -> concentrated magic front -> burning-fuse Hebrew to English */
(function () {
  'use strict';
  function placeSheetVeil() {}
  // Two-slot comparison lab (Luke, t1588u): every card compartment is an independent instance.
  function createCompartment(entry, opts) {
    opts = opts || {};
    let destroyed = false;
    let inView = true;
    let rafId = 0;
    let io = null;
    let roEntry = null;
    let roCard = null;
    const $ = s => document.querySelector(s);
    const mode = entry.dataset.mode || 'translit';   // 'translit' (slot 1) | 'translation' (slot 2, real RTL Hebrew)
    const sheet = $('#sheet') || document.getElementById('scrollSheet') || entry.closest('.scroll-shell') || entry;
    const cardSlot = entry.querySelector('.card-frame') || entry.querySelector('.card-slot'), card = entry.querySelector('.card-flip-wrap'),
          lift = entry.querySelector('.card-lift'), flipper = entry.querySelector('.card-flipper');
    const rim = null, canvas = entry.querySelector('.fx'), ctx = canvas.getContext('2d');
    const entryBody = entry.querySelector('.entry-body');

    const FLIP_MS = 1050;        // flip duration
    const WAVE_START = 0;        // light starts flooding out the moment the card lifts off (Luke, t1571u)
    // v6 speed experiment (Luke, t1602u): data-speed scales the reveal clock; Panel 1 = 1, Panel 2 = 0.65
    const SPEED = Math.max(0.1, parseFloat(entry.dataset.speed || '0.325') || 0.325);
    const SCRIPT = (entry.dataset.script || 'hebrew').toLowerCase();
    const SWEEP_MS = 2500;       // time for the front to cross the passage
    const BAND = 9;              // px half-width of the burning band
    const HOT = 46;              // px behind the front still cooling

    let chars = [];
    let origin = { x: 0, y: 0 };
    let maxR = 0, textStart = 0, textEnd = 0;
    const TAIL_MS = 900;
    // a glyph turns fully settled ('lit') only once the front is more than BAND + HOT past it (Luke, t1592u):
    // the tail must carry the front at least that far beyond the last glyph, even when the compartment corner (maxR) is closer.
    const tailEnd = () => Math.max(maxR, textEnd - 26 + BAND + HOT + 12);
    let settleMix = 0; // 0 = sweeping compartment light, 1 = settled compartment light (Luke, t1592u)
    let state = 'down';          // down | flipping | sweeping | lit
    let litDone = false;
    let t0 = 0, runId = 0;
    let motes = [], embers = [];
    let dpr = 1;

    // ---------- text splitting ----------
    function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    // English written phonetically in Hebrew letters, one Hebrew letter per English character (Luke, t1588u/t1589u).
    // Consistent, so a Hebrew reader can read the English sounds back out of it. 1-for-1 keeps every word length,
    // line break and letter slot exactly as the English, so the per-letter decode looks identical to before.
    const TR = { a:'א', b:'ב', c:'כ', d:'ד', e:'ע', f:'פ', g:'ג', h:'ה', i:'י', j:'ג', k:'ק', l:'ל', m:'מ', n:'נ',
    o:'ו', p:'פ', q:'ק', r:'ר', s:'ס', t:'ט', u:'ו', v:'ב', w:'ו', x:'כ', y:'י', z:'ז', '1':'א' };
    // c -> כ, t -> ט (hard t), v -> ב (vet), k -> ק.
    const FINAL = { 'כ':'ך', 'מ':'ם', 'נ':'ן', 'פ':'ף', 'צ':'ץ' };
    const GR = { a:'α', b:'β', c:'κ', d:'δ', e:'ε', f:'φ', g:'γ', h:'η', i:'ι', j:'ι', k:'κ', l:'λ', m:'μ', n:'ν',
    o:'ο', p:'π', q:'κ', r:'ρ', s:'σ', t:'τ', u:'υ', v:'β', w:'ω', x:'ξ', y:'υ', z:'ζ', '1':'α' };
    function transliterate(part) {
    const arr = Array.from(part);
    let lastLetter = -1;
    arr.forEach((ch, i) => { if (/[A-Za-z0-9]/.test(ch)) lastLetter = i; });
    if (SCRIPT === 'greek') {
      return arr.map((ch, i) => {
        let g = GR[ch.toLowerCase()];
        if (g === undefined) return null;
        if (i === lastLetter && g === 'σ') g = 'ς';
        return g;
      });
    }
    return arr.map((ch, i) => {
    let h = TR[ch.toLowerCase()];
    if (h === undefined) return null;
    if (i === lastLetter && FINAL[h]) h = FINAL[h];
    return h;
    });
    }
    let hchars = [];   // slot 2: the real RTL Hebrew glyphs
    const lineTemplates = new Map();
    function templateOf(el) {
    if (!el) return { html: '', text: '' };
    if (!lineTemplates.has(el)) {
      const clone = (el ? el.cloneNode(true) : document.createElement('span'));
      clone.querySelectorAll('.sr-only, .no-split').forEach(n => n.remove());
      lineTemplates.set(el, { html: clone.innerHTML, text: clone.textContent });
    }
    return lineTemplates.get(el);
    }
    const INLINE_PROPS = ['font-family', 'font-weight', 'font-size', 'font-style', 'letter-spacing', 'text-transform', 'color', 'text-shadow'];
    function splitLine(el, seedBase) {
    if (!el) return;
    const tpl = templateOf(el);
    const text = (el && el.dataset ? el.dataset : {}).text || tpl.text;
    if (el && el.dataset) el.dataset.text = text;
    el.innerHTML = tpl.html;
    if (el && el.dataset) el.dataset.text = text;
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = text;
    sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
    // flatten into runs of text, each carrying its inline wrapper chain (so <span> / <button> survive the split)
    const runs = [];
    (function walk(node, chain) {
      for (const n of Array.from(node.childNodes)) {
        if (n.nodeType === 1 && (n.classList.contains('sr-only') || n.classList.contains('no-split'))) continue;

        if (n.nodeType === 3) runs.push({ text: n.nodeValue, chain });
        else if (n.nodeType === 1) walk(n, chain.concat([n]));
      }
    })(el, []);
    el.textContent = '';
    el.appendChild(sr);
    const units = [];
    for (const r of runs) for (const part of r.text.split(/(\s+)/)) if (part) units.push({ part, chain: r.chain });
    // translation mode: lines paired with a real .hb-line translation are not transliterated;
    // unpaired lines (the Event # kicker and verse reference) keep their letter-for-letter ancient letters.
    const pairedTl = mode === 'translation' && el.closest ? el.closest('.tl') : null;
    const heb = mode !== 'translation' || !(pairedTl && pairedTl.querySelector('.hb-line'));
    let idx = 0;
    const clones = new Map();
    function hostFor(chain) {
      let parent = el;
      chain.forEach((node, depth) => {
        const key = chain.slice(0, depth + 1);
        let c = clones.get(node);
        if (!c) {
          c = (node ? node.cloneNode(false) : document.createElement('span'));
          // inline elements take their look from the element itself; copy it so the split letters match exactly
          const cs = getComputedStyle(node);
          for (const pr of INLINE_PROPS) c.style.setProperty(pr, cs.getPropertyValue(pr));
          clones.set(node, c);
          parent.appendChild(c);
        }
        parent = c;
      });
      return parent;
    }
    for (const u of units) {
    const part = u.part;
    const host = hostFor(u.chain);
    if (/^\s+$/.test(part)) { host.appendChild(document.createTextNode(' ')); idx += part.length; continue; }
    const w = document.createElement('span');
    w.className = 'wd'; w.setAttribute('aria-hidden', 'true');
    // transliterate the whole word (final letter forms), then map back onto this run's characters
    const tr = heb ? transliterate(part) : null;
    Array.from(part).forEach((ch, ci) => {
    const sc = document.createElement('span');
    sc.className = 'ch s-unlit';
    const en = document.createElement('span'); en.className = 'en'; en.textContent = ch;
    sc.appendChild(en);
    if (tr && tr[ci]) {
    const hb = document.createElement('span'); hb.className = 'hb';
    hb.textContent = tr[ci];
    sc.appendChild(hb);
    }
    w.appendChild(sc);
    const k = seedBase + idx;
    chars.push({ el: sc, line: el, x: 0, y: 0, d: 0, jit: (hash(k) - 0.5) * 26, state: 'unlit', ignited: false, spark: !!/[A-Za-z0-9]/.test(ch) });
    idx++;
    });
    host.appendChild(w);
    }
    }
    // slot 2: split a real Hebrew line into one span per glyph (laid out right-to-left by dir="rtl")
    function splitHebrew(el, seedBase) {
    if (!el) return;
    const text = ((el && el.dataset ? el.dataset : {}) && (el && el.dataset ? el.dataset : {}).text) || el.textContent;
    if (el && el.dataset) el.dataset.text = text;
    el.textContent = '';
    const parts = text.split(/(\s+)/);
    let idx = 0;
    for (const part of parts) {
    if (!part) continue;
    if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(' ')); idx += part.length; continue; }
    const w = document.createElement('span');
    w.className = 'wd';
    for (const ch of Array.from(part)) {
    const sc = document.createElement('span');
    sc.className = 'hc s-unlit'; sc.textContent = ch;
    w.appendChild(sc);
    const k = seedBase + idx;
    hchars.push({ el: sc, x: 0, y: 0, d: 0, jit: (hash(k) - 0.5) * 26, state: 'unlit', ignited: false });
    idx++;
    }
    el.appendChild(w);
    }
    }
    // the info badge beside Yahweh is not part of the letter split (it would be lost on rebuild), so keep it and put it back
    const infoBadges = Array.from(entry.querySelectorAll('.yahweh-info, .disc-info')).map(b => ({ el: b, term: (b && (b && b.dataset ? b.dataset : {}) && (b && b.dataset ? b.dataset : {}).term) || 'yahweh' }));
    function buildText() {
    chars = []; hchars = [];
    if (mode === 'translit') splitLine($('#periodHeading'), 0);
    entry.querySelectorAll('.fuse-line').forEach((el, i) => splitLine(el, (i + 1) * 100));
    infoBadges.forEach(bdg => { const ref = entry.querySelector('.disc-ref[data-term="' + bdg.term + '"]') || entry.querySelector('.yahweh-ref'); if (ref && !bdg.el.isConnected) ref.after(bdg.el); });
    if (mode === 'translation') entry.querySelectorAll('.hb-line').forEach((el, i) => splitHebrew(el, (i + 1) * 100 + 50));
    fitTranslationLines();
    }
    // slot 2: keep each line box tall enough for both the English and the Hebrew, so the swap never shifts layout
    function fitTranslationLines() {
    if (mode !== 'translation') return;
    entry.querySelectorAll('.tl').forEach(tl => {
    const en = tl.querySelector('.fuse-line'), hb = tl.querySelector('.hb-line');
    tl.style.minHeight = '';
    const h = Math.max(en.offsetHeight, hb.offsetHeight);
    tl.style.minHeight = h + 'px';
    });
    }

    function measure() {
      fitTranslationLines();
      sizeCanvas();
      const cr = viewToLocal(card.getBoundingClientRect());
      origin = { x: cr.left + cr.width / 2, y: cr.top + cr.height / 2 };
      const sr = sheet.getBoundingClientRect();
      const sl = viewToLocal(sr);
      sheet.style.setProperty('--ox', (origin.x - sl.left) + 'px');
      sheet.style.setProperty('--oy', (origin.y - sl.top) + 'px');
      measureCard();
      let m = 0;
      for (const c of chars.concat(hchars)) {
        const r = viewToLocal(c.el.getBoundingClientRect());
        c.x = r.left + r.width / 2; c.y = r.top + r.height / 2;
        // distance from the card's rounded-rectangle perimeter: 0 at the edge, negative under the card (Luke, t1572u)
        c.d = cardSDF(c.x, c.y); // v6: card-shaped front, outward distance from the card's rounded rectangle (Luke, t1601u)
        m = Math.max(m, c.d + c.jit);
      }
      // reach the far corners of the compartment (#entry) so all of it is lit, and nothing beyond (Luke, t1566u)
      const er = viewToLocal(entry.getBoundingClientRect());
      for (const [qx, qy] of [[er.left, er.top], [er.right, er.top], [er.left, er.bottom], [er.right, er.bottom]]) m = Math.max(m, cardSDF(qx, qy)); // v6: the front finishes at the compartment corner farthest from the card
      maxR = m + 30;
      entry.style.setProperty('--eox', (origin.x - er.left) + 'px');
      entry.style.setProperty('--eoy', (origin.y - er.top) + 'px');
      placeContainment(viewToLocal(sr), er);
      const ds = chars.concat(hchars).map(c => c.d + c.jit);
      textStart = Math.max(0, Math.min(...ds) - 14);
      textEnd = Math.max(...ds) + 26;
    }

    const litLayer = $('#litLayer'), veil = $('#veil');
    // Keep the sheet veil everywhere outside #entry (even-odd clip: sheet box minus the rounded compartment),
    // and clip the warm lit wash to the rounded compartment. Coordinates come from getBoundingClientRect,
    // relative to the sheet, so they follow scrolling and iOS viewport changes like the light origin does.
    function rrPath(x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    }
    function placeContainment(sr, er) {
      const W = sr.width, H = sr.height;
      const x = er.left - sr.left, y = er.top - sr.top;
            const inner = rrPath(x, y, er.width, er.height, 5);
      placeSheetVeil();
      if (litLayer) litLayer.style.clipPath = `path("${inner}")`;
      entry.style.setProperty('--vw', W + 'px');
      entry.style.setProperty('--vh', H + 'px');
      entry.style.setProperty('--vx', (sr.left - er.left) + 'px');
      entry.style.setProperty('--vy', (sr.top - er.top) + 'px');
    }
    // Card footprint geometry in viewport px. The slot does not lift or turn, so this is the resting footprint
    // the card covered, which is the light source underneath (Luke, t1572u).
    let cardBox = { cx: 0, cy: 0, hw: 1, hh: 1, rad: 7 };
    function measureCard() {
      const w = geo.cardW, h = geo.cardH;
      const sr = viewToLocal(cardSlot.getBoundingClientRect());
      cardBox = { cx: sr.left + sr.width / 2, cy: sr.top + sr.height / 2, hw: w / 2, hh: h / 2, rad: 7 };
    }
    // v5 across-and-down sweep (Luke, t1599u): distance is measured from the compartment's top-left corner along the
    // diagonal, so the wavefront is a soft diagonal line that travels right and down, lighting the header first and
    // reaching the bottom-right corner last. Same metric for the letters and the compartment light.
    // v6 card-shaped sweep (Luke, t1601u): the front is the card's rounded rectangle pushed outward.
    // Straight vertical wall moving right beside the card, straight horizontal wall moving down below it,
    // joined by a smooth quarter-circle bend round the bottom-right corner. (v5 diagonal sweep removed.)
    function cardSDF(px, py) {
      const { cx, cy, hw, hh, rad } = cardBox;
      const qx = Math.abs(px - cx) - (hw - rad), qy = Math.abs(py - cy) - (hh - rad);
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
    }
    // the outline of everywhere within distance F of the card footprint: the card's rounded rect pushed out by F
    function offsetCardPath(F, inset) {
      const { cx, cy, hw, hh, rad } = cardBox;
      const f = F - (inset || 0);
      ctx.beginPath();
      ctx.roundRect(cx - hw - f, cy - hh - f, 2 * (hw + f), 2 * (hh + f), Math.max(0, rad + f));
    }
    // CSS cubic-bezier solver
    function cubicBezier(x1, y1, x2, y2) {
      const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
      const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
      const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t;
      const dx = t => (3 * ax * t + 2 * bx) * t + cx;
      return x => {
        if (x <= 0) return 0; if (x >= 1) return 1;
        let t = x;
        for (let i = 0; i < 6; i++) { const e = sx(t) - x; if (Math.abs(e) < 1e-5) return sy(t); const d = dx(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
        let lo = 0, hi = 1; t = x;
        for (let i = 0; i < 24; i++) { const e = sx(t); if (Math.abs(e - x) < 1e-5) break; if (x > e) lo = t; else hi = t; t = (lo + hi) / 2; }
        return sy(t);
      };
    }
    const easeLift = cubicBezier(.4, .05, .25, 1), easeFlip = cubicBezier(.45, .05, .2, 1);
    let flipFrom = 180, flipTo = 180, flipStart = 0, liftStart = -1;
    // .card-lift.lift { animation: cotkLiftArc 1.05s cubic-bezier(.4,.05,.25,1) both }
    function liftPose(now) {
      if (liftStart < 0) return { s: 1, ty: 0 };
      const p = Math.min(1, Math.max(0, (now - liftStart) / 1050));
      const keys = [[0, 1, 0], [0.30, 1.04, -8], [0.72, 1.035, -7], [1, 1, 0]];
      for (let i = 1; i < keys.length; i++) {
        if (p <= keys[i][0] || i === keys.length - 1) {
          const [p0, s0, y0] = keys[i - 1], [p1, s1, y1] = keys[i];
          const u = easeLift((p - p0) / (p1 - p0));
          return { s: s0 + (s1 - s0) * u, ty: y0 + (y1 - y0) * u };
        }
      }
      return { s: 1, ty: 0 };
    }
    // .card-flipper transition: transform 1.05s cubic-bezier(.45,.05,.2,1); 180deg -> 360deg
    function flipAngle(now) {
      const p = Math.min(1, Math.max(0, (now - flipStart) / 1050));
      return flipFrom + (flipTo - flipFrom) * easeFlip(p);
    }
    // where the turning card is on screen right now (projected quad), so light drawn above the card never covers it
    function cardQuad(pad) {
      const w = geo.cardW, h = geo.cardH;
      // the turning card stays centred on its resting footprint (the lift only scales and translates Y)
      const cx = cardBox.cx, cy = cardBox.cy;
      // transforms computed from the timeline instead of getComputedStyle (which forced a style recalc every
      // frame while the text classes were changing) (perf, t1581u). Same CSS curves as the stylesheet.
      const lt = liftPose(performance.now());
      const lm = { a: lt.s, d: lt.s, e: 0, f: lt.ty };
      const ang = flipAngle(performance.now()) * Math.PI / 180;
      const fm = { m11: Math.cos(ang), m31: Math.sin(ang) };
      const P = 1100;
      const g = pad || 0;
      return [[-w/2 - g, -h/2 - g], [w/2 + g, -h/2 - g], [w/2 + g, h/2 + g], [-w/2 - g, h/2 + g]].map(([x, y]) => {
        const x1 = lm.a * x + lm.e, y1 = lm.d * y + lm.f;
        const x2 = fm.m11 * x1, z2 = fm.m31 * x1;
        const k = P / (P - z2);
        return [cx + x2 * k, cy + y1 * k];
      });
    }
    function pointOnOffsetCard(F, t) {
      const { cx, cy, hw, hh, rad } = cardBox;
      const rr = rad + F, w = 2 * (hw + F), h = 2 * (hh + F);
      const sw = w - 2 * rr, sh = h - 2 * rr, arc = Math.PI * rr / 2;
      const per = 2 * sw + 2 * sh + 4 * arc;
      let u = t * per;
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
      const a = Math.PI + u / rr; return [L + rr + Math.cos(a) * rr, T + rr + Math.sin(a) * rr];
    }
    function quadPath(q) {
      ctx.moveTo(q[0][0], q[0][1]);
      for (let i = 1; i < 4; i++) ctx.lineTo(q[i][0], q[i][1]);
      ctx.closePath();
    }

    // Masks that follow the perimeter flood: the compartment veil is hidden wherever the light has reached
    // (inside the card footprint pushed out by F), and the warm wash shows only there. Soft edges like before.
    const entryVeil = entry.querySelector('.entry-veil');
    let lastMaskKey = '';
    function svgMask(W, H, x, y, w, h, r, hole, blur) {
      const bg = hole ? 'white' : 'black', fg = hole ? 'black' : 'white';
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'><defs><filter id='b' x='-30%' y='-30%' width='160%' height='160%'><feGaussianBlur stdDeviation='${blur}'/></filter></defs><rect width='100%' height='100%' fill='${bg}'/><rect x='${x}' y='${y}' width='${w}' height='${h}' rx='${r}' ry='${r}' fill='${fg}' filter='url(#b)'/></svg>`;
      return `url('data:image/svg+xml,${encodeURIComponent(svg)}')`;
    }
    function setPerimeterMasks(F, active) {
      const key = active ? F.toFixed(1) : 'off';
      if (key === lastMaskKey) return;
      lastMaskKey = key;
      if (!active) {
        for (const el of [entryVeil]) { el.style.webkitMaskImage = ''; el.style.maskImage = ''; }
        if (litLayer) litLayer.style.webkitMaskImage = ''; if (litLayer) litLayer.style.maskImage = '';
        return;
      }
      const { cx, cy, hw, hh, rad } = cardBox;
      const f = Math.max(F, 0);
      const er = viewToLocal(entry.getBoundingClientRect()), sr = viewToLocal(sheet.getBoundingClientRect());
      const w = 2 * (hw + f), h = 2 * (hh + f), rr = rad + f;
      const mv = svgMask(er.width, er.height, cx - hw - f - er.left, cy - hh - f - er.top, w, h, rr, true, 3.2);
      entryVeil.style.webkitMaskImage = mv; entryVeil.style.maskImage = mv;
      const ml = svgMask(sr.width, sr.height, cx - hw - f - sr.left, cy - hh - f - sr.top, w, h, rr, false, 3);
      if (litLayer) litLayer.style.webkitMaskImage = ml; if (litLayer) litLayer.style.maskImage = ml;
    }

    function clipCanvasToEntry() {
      const er = localRect(geo.entry);
      ctx.beginPath();
      ctx.roundRect(er.left, er.top, er.width, er.height, 5);
      ctx.clip();
    }

    function setChar(c, st) {
      if (c.state === st) return;
      c.el.classList.remove('s-' + c.state);
      c.el.classList.add('s-' + st);
      c.state = st;
    }

    // ---------- canvas ----------
    // The canvas bitmap is mapped onto the canvas's own displayed box. Size and scale from that box
    // (not innerWidth/innerHeight), so one drawing unit is always one CSS px of the box the card and
    // letters are measured in, even if the box and the window size disagree (e.g. iOS Safari 100vh
    // vs innerHeight while the toolbars are showing). Also handles a canvas whose box is offset.
    let cvW = innerWidth, cvH = innerHeight, cvL = 0, cvT = 0;
    // v7 iOS WebKit / Grok in-app browser fix (Luke, t1616u + t1617u): getBoundingClientRect() is in viewport px,
    // which iOS scales under pinch-zoom / visualViewport changes, while offsetWidth/offsetHeight and the canvas
    // bitmap stay in layout CSS px. Mixing them shifted the glow rim off the card edge. Every rect is now converted
    // into ONE #entry-local layout-CSS-px system: (viewport rect - fx canvas origin) / (canvas rect / canvas layout size).
    let viewL = 0, viewT = 0, kx = 1, ky = 1;
    // All light drawing uses coordinates local to the #fx canvas, which sits absolutely inside #entry.
    // Layout is read only in measure() (load, resize, fonts/images ready), never in the animation loop, and
    // scrolling never changes local coordinates, so the light stays locked to the card (perf t1581u, scroll t1580u).
    const geo = { entry: null, sheet: null, card: null, slot: null, rays: null, cardW: 0, cardH: 0 };
    const plain = r => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height });
    function sizeCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 1); // soft light only: 1x backing store, upscaled smoothly (perf, t1581u)
      const r = canvas.getBoundingClientRect();
      // layout CSS px size of the fx canvas (falls back to the rect when not laid out)
      cvW = canvas.offsetWidth || r.width || innerWidth; cvH = canvas.offsetHeight || r.height || innerHeight;
      kx = r.width && cvW ? r.width / cvW : 1; ky = r.height && cvH ? r.height / cvH : 1;
      if (!isFinite(kx) || kx <= 0) kx = 1; if (!isFinite(ky) || ky <= 0) ky = 1;
      viewL = r.left || 0; viewT = r.top || 0;
      cvL = 0; cvT = 0; // geo.* are stored already converted to fx-local layout px
      canvas.width = Math.max(1, Math.round(cvW * dpr)); canvas.height = Math.max(1, Math.round(cvH * dpr));
      ctx.setTransform(canvas.width / cvW, 0, 0, canvas.height / cvH, 0, 0);
      geo.entry = viewToLocal(entry.getBoundingClientRect());
      geo.sheet = viewToLocal(sheet.getBoundingClientRect());
      geo.card = viewToLocal(card.getBoundingClientRect());
      geo.slot = viewToLocal(cardSlot.getBoundingClientRect());
      geo.rays = viewToLocal(raysWrap.getBoundingClientRect());
      // card footprint size in layout CSS px: offsetWidth/offsetHeight are untransformed layout sizes (the flip/lift
      // transforms never change them), and they match the converted rects above because those are layout px too
      geo.cardW = card.offsetWidth || geo.card.width; geo.cardH = card.offsetHeight || geo.card.height;
    }
    // a viewport rect (getBoundingClientRect) -> fx-canvas-local layout CSS px
    function viewToLocal(r) {
      const l = (r.left - viewL) / kx, t = (r.top - viewT) / ky, w = r.width / kx, h = r.height / ky;
      return { left: l, top: t, right: l + w, bottom: t + h, width: w, height: h };
    }
    // geo.* rects are already fx-local layout px (cvL = cvT = 0), so this is an identity copy for them
    function localRect(r) { return { left: r.left - cvL, top: r.top - cvT, right: r.right - cvL, bottom: r.bottom - cvT, width: r.width, height: r.height }; }
    // resting card footprint in local px (the slot never lifts or turns)
    function restCardRect() {
      const s = geo.slot;
      const cx = s.left - cvL + s.width / 2, cy = s.top - cvT + s.height / 2;
      return { left: cx - geo.cardW / 2, top: cy - geo.cardH / 2, right: cx + geo.cardW / 2, bottom: cy + geo.cardH / 2, width: geo.cardW, height: geo.cardH };
    }
    const sprites = {};
    function sprite(key, stops) {
      if (sprites[key]) return sprites[key];
      const s = document.createElement('canvas'); s.width = s.height = 64;
      const g = s.getContext('2d');
      const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      for (const [o, col] of stops) grd.addColorStop(o, col);
      g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
      sprites[key] = s; return s;
    }
    const dustSprite = () => sprite('dust', [[0, 'rgba(255,236,190,1)'], [0.25, 'rgba(255,206,120,.75)'], [0.6, 'rgba(230,150,60,.22)'], [1, 'rgba(220,140,50,0)']]);
    const bokehSprite = () => sprite('bokeh', [[0, 'rgba(255,200,120,.55)'], [0.55, 'rgba(240,160,70,.22)'], [0.85, 'rgba(220,130,50,.06)'], [1, 'rgba(200,120,40,0)']]);
    const emberSprite = () => sprite('ember', [[0, 'rgba(255,250,225,1)'], [0.3, 'rgba(255,214,130,.9)'], [0.7, 'rgba(255,140,40,.3)'], [1, 'rgba(255,110,20,0)']]);

    function spawnMotes() {
      const cr = restCardRect();
      const n = innerWidth < 560 ? 46 : 70;
      for (let i = 0; i < n; i++) {
        // start around the card edges
        const side = Math.random();
        let x, y;
        if (side < 0.5) { x = cr.left + Math.random() * cr.width; y = Math.random() < .5 ? cr.top + Math.random() * 10 : cr.bottom - Math.random() * 10; }
        else { x = Math.random() < .5 ? cr.left + Math.random() * 8 : cr.right - Math.random() * 8; y = cr.top + Math.random() * cr.height; }
        const bokeh = Math.random() < 0.22;
        const ang = Math.random() * Math.PI * 2;
        const sp = bokeh ? 6 + Math.random() * 10 : 12 + Math.random() * 30;
        motes.push({
          x, y, bokeh,
          vx: Math.cos(ang) * sp * 0.7, vy: Math.sin(ang) * sp * 0.5 - (bokeh ? 8 : 16),
          size: bokeh ? 14 + Math.random() * 22 : 1.6 + Math.random() * 2.8,
          life: 0, ttl: 1.8 + Math.random() * 1.8,
          ph: Math.random() * 6.28, curl: 0.6 + Math.random() * 1.2,
          peak: bokeh ? 0.35 + Math.random() * 0.25 : 0.55 + Math.random() * 0.45,
          tw: 1.5 + Math.random() * 3
        });
      }
      // a few slow ambient motes in the glow under the card, released as it lifts
      for (let i = 0; i < 14; i++) {
        motes.push({ x: cr.left + Math.random() * cr.width, y: cr.top + cr.height * (0.3 + Math.random() * 0.8), bokeh: false,
          vx: (Math.random() - .5) * 10, vy: -8 - Math.random() * 12, size: 1.2 + Math.random() * 2,
          life: 0, ttl: 2.4 + Math.random() * 1.6, ph: Math.random() * 6.28, curl: 0.8, peak: 0.5 + Math.random() * 0.4, tw: 2 + Math.random() * 2 });
      }
    }
    function spawnEmber(x, y) {
      const n = 1 + (Math.random() < 0.5 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        embers.push({ x: x + (Math.random() - .5) * 3, y: y + (Math.random() - .5) * 3,
          vx: (Math.random() - .5) * 26, vy: -18 - Math.random() * 30,
          size: 1.1 + Math.random() * 1.3, life: 0, ttl: 0.45 + Math.random() * 0.5 });
      }
    }

    function drawMotes(dt, time) {
      const ds = dustSprite(), bs = bokehSprite();
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i];
        m.life += dt;
        if (m.life >= m.ttl) { motes.splice(i, 1); continue; }
        const t = m.life / m.ttl;
        // gentle curl drift, slowing over time, rising like warm air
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

    // organic radius modulation so the front feels alive, not a sterile circle
    function wobble(a, time, R) {
      const k = R === undefined ? 1 : Math.min(1, R / 140);
      return k * (Math.sin(a * 5 + time * 1.7) * 2.2 + Math.sin(a * 11 - time * 2.3) * 1.3 + Math.sin(a * 23 + time * 3.1) * 0.6);
    }
    function ringPath(R, time, scale) {
      ctx.beginPath();
      const N = 180;
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        const r = Math.max(0, R + wobble(a, time, R) * (scale || 1));
        const x = origin.x + Math.cos(a) * r, y = origin.y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }
    // The bright pool that was held under the card (Luke, t1572u): the whole card footprint glows at full brightness
    // as soon as the card lifts, and the flood spills outward from its edge. Drawn above the veils, kept off the card
    // itself. Once the card has landed it eases gently into the warm settled compartment.
    let poolA = 0;
    let lightF = 0, lightOn = false, lightDoneAt = 0;
    function drawPool(F, time) {
      if (poolA <= 0.01) return;
      ctx.save();
      offsetCardPath(0);
      ctx.clip();
      const { cx, cy, hw, hh } = cardBox;
      const breathe = 0.96 + 0.04 * Math.sin(time * 2.1);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(hw, hh));
      g.addColorStop(0, 'rgba(255, 246, 222, 1)');
      g.addColorStop(0.7, 'rgba(255, 236, 196, 1)');
      g.addColorStop(1, 'rgba(255, 226, 170, 1)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.92 * poolA * breathe;
      ctx.fillStyle = g;
      ctx.fillRect(cx - hw - 10, cy - hh - 10, 2 * hw + 20, 2 * hh + 20);
      ctx.restore();
    }

    // Perimeter flood (Luke, t1572u): the wave starts at the card's edge (F = 0) and moves outward, so the rings
    // are the card's rounded rectangle pushed out by F, never a circle from the card's centre.
    function drawFront(R, time, fade) {
      if (fade <= 0 || state === 'down') return;
      const F = Math.max(0, R);
      ctx.save();
      clipCanvasToEntry(); // the expanding light front stays inside the compartment (Luke, t1566u)
      ctx.beginPath();
      ctx.rect(-10, -10, cvW + 20, cvH + 20);
      drawPool(F, time); // fx is behind the card slot, so the card itself hides the pool: no quad punch-out (Luke, t1591u)
      // the soft leading glow of the flood is painted with the compartment wash (drawCompartmentLight)
      ctx.restore();
    }

    // ---------- compartment light: darkness veil + warm wash + soft wavefront, one per-pixel field ----------
    // Every pixel uses d = signed distance from the resting card's rounded-rectangle outline (cardSDF), the same
    // distance the wavefront F travels along. Behind the front (d <= F) the darkness is lifted and the parchment is
    // warmly lit all the way back to the bright pool under the card; ahead of it the darkness stays. The front itself
    // is a soft golden swell, brightest just behind the leading edge, melting into the lit parchment behind it.
    const veilCv = entryVeil, vctx = veilCv.getContext('2d');
    let VF = null;
    const VSCALE = 0.5; // field resolution relative to CSS px (soft light, so half-res is plenty and cheap)
    // radial-gradient(ellipse 120% 90% at 50% 45%, rgba(4,2,1,.50), rgba(2,1,1,.70) 70%, rgba(0,0,0,.84)) over the sheet
    function veilDarkness(px, py, sr) {
      const cx = sr.left + sr.width * 0.5, cy = sr.top + sr.height * 0.45;
      const hw = sr.width / 2, hh = sr.height / 2;
      const mx = Math.max(cx - sr.left, sr.right - cx), my = Math.max(cy - sr.top, sr.bottom - cy);
      const k = Math.hypot(mx / hw, my / hh); // farthest-corner
      const rx = 1.2 * hw * k, ry = 0.9 * hh * k;
      return Math.min(1, Math.hypot((px - cx) / rx, (py - cy) / ry));
    }
    const veilKey = () => { const er = geo.entry, sr = geo.sheet; return er.width + 'x' + er.height + '|' + sr.width + 'x' + sr.height + '@' + (cardBox.cx - (er.left - cvL)).toFixed(1) + ',' + (cardBox.cy - (er.top - cvT)).toFixed(1) + ',' + (sr.left - er.left).toFixed(1) + ',' + (sr.top - er.top).toFixed(1); };
    function buildVeilField() {
      const er = localRect(geo.entry), sr = localRect(geo.sheet);
      const W = Math.max(1, Math.round(er.width * VSCALE)), H = Math.max(1, Math.round(er.height * VSCALE));
      const dist = new Float32Array(W * H), cardDist = new Float32Array(W * H), vt = new Float32Array(W * H), bd = new Float32Array(W * H), side = new Float32Array(W * H);
      for (let j = 0; j < H; j++) {
        const py = er.top + (j + 0.5) / VSCALE;
        for (let i = 0; i < W; i++) {
          const px = er.left + (i + 0.5) / VSCALE;
          dist[j * W + i] = cardSDF(px, py); // v6 card-shaped front
          cardDist[j * W + i] = cardSDF(px, py);
          vt[j * W + i] = veilDarkness(px, py, sr);
          // distance in from #entry's inner boundary (rounded corners), and the x position along the compartment
          const lx = px - er.left, ly = py - er.top, br = 5;
          const bx = Math.abs(lx - er.width / 2) - (er.width / 2 - br), by = Math.abs(ly - er.height / 2) - (er.height / 2 - br);
          bd[j * W + i] = -(Math.hypot(Math.max(bx, 0), Math.max(by, 0)) + Math.min(Math.max(bx, by), 0) - br);
          side[j * W + i] = lx + ly;
        }
      }
      veilCv.width = W; veilCv.height = H;
      // per-pixel constants that never change for a given layout (perf, t1581u)
      const n = W * H;
      const va = new Float32Array(n), vr = new Float32Array(n), vg = new Float32Array(n), vb = new Float32Array(n);
      const rimBase = new Float32Array(n), rimSin = new Float32Array(n), rimCos = new Float32Array(n), nearD = new Float32Array(n);
      for (let k = 0; k < n; k++) {
        const t = vt[k];
        if (t < 0.7) { const u = t / 0.7; va[k] = 0.50 + 0.20 * u; vr[k] = 4 - 2 * u; vg[k] = 2 - u; vb[k] = 1; }
        else { const u = (t - 0.7) / 0.3; va[k] = 0.70 + 0.14 * u; vr[k] = 2 - 2 * u; vg[k] = 1 - u; vb[k] = 1 - u; }
        const bdk = bd[k];
        if (bdk < RIM_REACH) {
          const inFrom = Math.max(0, bdk);
          const band = Math.exp(-inFrom / 7.5) * 0.78 + Math.exp(-inFrom / 22) * 0.22;
          const near = Math.exp(-Math.max(0, cardDist[k]) / 210);
          rimBase[k] = RIM * band * (0.22 + 0.78 * near);
        }
        rimSin[k] = Math.sin(side[k] * 0.02); rimCos[k] = Math.cos(side[k] * 0.02);
        nearD[k] = Math.max(0, cardDist[k]);
      }
      VF = { W, H, dist, vt, bd, side, va, vr, vg, vb, rimBase, rimSin, rimCos, nearD, img: vctx.createImageData(W, H), waitImg: null, key: veilKey() };
    }
    // lookup tables: EXP8[i] = exp(-i/1024); POW16[i] = exp(-(i/1024)^1.6) (perf, t1581u)
    const EXP8 = new Float32Array(8192), POW16 = new Float32Array(2048);
    for (let i = 0; i < 8192; i++) EXP8[i] = Math.exp(-i / 1024);
    for (let i = 0; i < 2048; i++) POW16[i] = Math.exp(-Math.pow(i / 1024, 1.6));
    const SETTLED = 0.0, CREST = 0.42, RIM = 0.62, RIM_REACH = 60;
    const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    function drawCompartmentLight(time, now) {
      const key = veilKey();
      if (!VF || VF.key !== key) buildVeilField();
      const done = litDone;
      const mix = done ? 1 : settleMix;
      if (done && !lightDoneAt) lightDoneAt = now;
      if (!done) lightDoneAt = 0;
      // once the compartment is fully lit, the last of the darkness eases away (as the old veil fade did)
      const doneFade = done ? Math.min(1, (now - lightDoneAt) / 1400) : 0;
      const active = lightOn && state !== 'down';
      const F = active ? lightF : -1;
      const flick = 0.92 + 0.08 * Math.sin(time * 6.1) * Math.sin(time * 2.7 + 1);
      const { W, H, dist, vt, bd, side, img } = VF;
      // inner edges of the compartment catching the glow from the card (Luke, t1579u): rises as the flood reaches the
      // boundary, stays gently lit and breathes with the settled under-card glow.
      const rimBreath = reduceMotion ? 1 : 0.86 + 0.14 * Math.sin(time * 1.15);
      const rimSettle = done ? Math.min(1, (now - lightDoneAt) / 900) : 0;
      const px = img.data;
      // waiting: the compartment darkness never changes, so paint the cached image (perf, t1581u)
      if (!active && !done) {
        if (!VF.waitImg) {
          const wi = vctx.createImageData(W, H), wp = wi.data;
          for (let k = 0; k < W * H; k++) { const o = k * 4; wp[o] = Math.round(VF.vr[k]); wp[o + 1] = Math.round(VF.vg[k]); wp[o + 2] = Math.round(VF.vb[k]); wp[o + 3] = Math.round(VF.va[k] * 255); }
          VF.waitImg = wi;
        }
        vctx.putImageData(VF.waitImg, 0, 0);
        return;
      }
      const softIn = 30 + Math.min(26, Math.max(0, F) * 0.12);  // how far behind the front the swell reaches
      const softOut = 14 + Math.min(12, Math.max(0, F) * 0.06); // soft fade ahead of the front
      const prog = active ? Math.min(1, F / 50) : 0;             // the wash grows in as the flood leaves the card
      const { va: VA, vr: VR, vg: VG, vb: VB, rimBase, rimSin, rimCos, nearD } = VF;
      // lift = 1 - sstep(lA, lB, d)
      const lA = F - softIn * 0.3, lB = F + softOut * 2.6, lInv = 1 / (lB - lA);
      const aA = F - 40, aInv = 1 / 46;
      const sbA = softIn * 0.9, sbInv = 1 / 70;
      const swIn = 1 / softIn, swOut = 1 / (softOut * 1.9);
      const EX = EXP8, P16 = POW16;
      const rimOn = (active || done);
      const calm = done ? 1 - 0.3 * rimSettle : 1;
      const rimMul = calm * (done ? 1 + (rimBreath - 1) * rimSettle : 1); // breathing eases in from 1, no step at 'lit' (Luke, t1592u)
      const shimmer = done && !reduceMotion;
      const sT = Math.sin(time * 0.9), cT = Math.cos(time * 0.9);
      const fadeK = 1 - doneFade;
      for (let k = 0; k < W * H; k++) {
        const d = dist[k];
        const o = k * 4;
        const va = VA[k];
        // lifted: 1 well behind the front, 0 ahead of it
        let lift;
        { let t = (d - lA) * lInv; t = t < 0 ? 0 : t > 1 ? 1 : t; lift = 1 - t * t * (3 - 2 * t); }
        if (mix > 0) lift = lift + (1 - lift) * mix; // darkness lifts everywhere as the light settles (Luke, t1592u)
        const veilA = va * (1 - lift) * fadeK;
        // warm wash
        let warm = 0, crest = 0;
        if (!done && lift > 0) {
          const behind = F - d;
          let swell;
          if (behind >= -4) { let u = (behind + 4) * swIn; if (u < 0) u = 0; swell = u >= 2 ? 0 : P16[(u * 1024) | 0]; }
          else { const u = (behind + 4) * swOut; const q = u * u; swell = q >= 8 ? 0 : EX[(q * 1024) | 0]; }
          crest = CREST * swell * flick;
          const nd = nearD[k];
          const fromPool = nd >= 288 ? 0 : 0.14 * EX[(nd * (1024 / 36)) | 0];
          // behind the golden-white wavefront the warm flood tint eases back to the natural surface (Luke, t1579u)
          let t = (behind - sbA) * sbInv; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const settleBack = 1 - t * t * (3 - 2 * t);
          if (d > F) warm = crest * prog * lift;
          else warm = (crest + fromPool * settleBack) * prog;
        }
        if (mix > 0 && mix < 1) warm *= 1 - mix; // the sweeping golden wash eases out into the settled surface
        let rim = 0;
        const rb = rimBase[k];
        if (rb > 0 && rimOn) {
          let arrive;
          let t = (d - aA) * aInv; t = t < 0 ? 0 : t > 1 ? 1 : t; arrive = 1 - t * t * (3 - 2 * t);
          if (mix > 0) arrive = arrive + (1 - arrive) * mix;
          if (arrive > 0) {
            rim = rb * arrive * rimMul;
            if (shimmer) rim *= 1 + rimSettle * (-0.07 + 0.07 * (sT * rimCos[k] + cT * rimSin[k])); // shimmer eases in from 1 (Luke, t1592u)
          }
        }
        warm += rim;
        const la = warm < 0.92 ? warm : 0.92;
        const outA = la + veilA * (1 - la);
        if (outA <= 0.002) { px[o + 3] = 0; continue; }
        const hot = Math.min(1, crest * 2.2);
        const lg = 198 + 34 * hot, lb = 108 + 72 * hot;
        const vk = veilA * (1 - la), inv = 1 / outA;
        px[o]     = (255 * la + VR[k] * vk) * inv + 0.5;
        px[o + 1] = (lg * la + VG[k] * vk) * inv + 0.5;
        px[o + 2] = (lb * la + VB[k] * vk) * inv + 0.5;
        px[o + 3] = outA * 255 + 0.5;
      }
      vctx.putImageData(img, 0, 0);
      // The compartment canvas now sits BEHIND the card (Luke, t1578u), so the card covers it naturally.
      // The old punch-out of the card shape is gone: at half resolution it erased a soft ring of the warm
      // settled wash just outside the card, which showed as the dark edge / shadow round the settled card.
    }

    // ---------- waiting edge rays (behind the card) ----------
    // Soft golden shafts escaping from uneven points around the face-down card, as if the trapped light
    // underneath is straining to burst out (Luke, 24 Dec 2026). Drawn on its own canvas behind the card.
    const raysWrap = entry.querySelector('.edge-rays'), raysCanvas = raysWrap.querySelector('canvas'), rctx = raysCanvas.getContext('2d');
    // Living trapped light (Luke, t1561u): one continuous light all the way round the card. Every point of the
    // border sends light straight OUT, perpendicular to that edge (radially round the corners), and its length and
    // brightness wax and wane around the perimeter and over time, like the shimmer in Discovery. The bright root at
    // the edge melts outward into the soft glow, so there is no separate bead outline; where the wisps die down to
    // almost nothing, the edge light fades away with them. Drawn per pixel on the canvas behind the card.
    const SETTLED_EDGE = 0.42;
    // v7 (Luke, t1619u): minimum brightness of the darker stretches, configurable per panel with data-glow-floor (default 0.42)
    const GLOW_FLOOR = (() => { const v = parseFloat(entry.dataset.glowFloor); return isFinite(v) ? Math.min(0.95, Math.max(0, v)) : 0.57; })();
    // slightly fuller minimum wisp reach in the quiet troughs when the floor is raised, so the dark gaps still glow warmly
    const LEN_BASE = 0.06 + Math.max(0, GLOW_FLOOR - 0.42) * 0.5;
    const BRIDGE = 1.45;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let L = null; // cached per-pixel geometry for the current canvas/card size
    function buildLightField(cw, ch, ww, wh, rd) {
      const W = Math.round(ww * rd), H = Math.round(wh * rd);
      // v8: pixel centres are placed with the ACTUAL raster scale (W/ww), not the nominal rd, because W is rounded.
      // Using rd shifted the sampled light by up to ~0.7 CSS px when the canvas was stretched back to ww x wh.
      const hw = cw / 2, hh = ch / 2, rad = Math.min(7, hw, hh);
      const cx = ww / 2, cy = wh / 2;
      // sw/sh = length of ONE straight side (top or side). They were doubled before, so the offsets built from
      // them no longer matched the top/right edge coordinates: s jumped at 4 of the 8 corner tangents (t1563u).
      const sw = cw - 2 * rad, sh = ch - 2 * rad, arc = Math.PI * rad / 2;
      const per = 2 * sw + 2 * sh + 4 * arc;
      const n = W * H;
      const dist = new Float32Array(n), uu = new Float32Array(n);
      const TAU = Math.PI * 2;
      for (let j = 0; j < H; j++) {
        const py = (j + 0.5) * wh / H - cy;
        for (let i = 0; i < W; i++) {
          const px = (i + 0.5) * ww / W - cx;
          const ax = Math.abs(px), ay = Math.abs(py);
          const qx = ax - (hw - rad), qy = ay - (hh - rad);
          const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
          const d = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - rad; // signed distance to rounded rect
          const k = j * W + i;
          dist[k] = d;
          // v8 (Luke, t1620u): do NOT skip interior pixels. The field is drawn at rd = 0.34 (about 3 CSS px per
          // field pixel). Where the card's right edge falls just after a field-pixel boundary, the first pixel
          // inside that edge is deeper than 1.5px, so it was left transparent. Bilinear upscaling then blended
          // that transparent pixel into the seam, which showed as a dark groove just outside the flipped card's
          // right edge and a bright rim a few px further out. Interior pixels are kept at edge strength (d clamped
          // to 0 below) and the card covers them, so the glow meets the card edge on every side.
          // Perimeter coordinate s = arc length along the rounded-rect contour of the point's closest
          // boundary point. Outside the rectangle the closest point is the radial projection from the corner
          // centre, so s depends only on the angle from that centre and is continuous across every corner
          // tangent. (The old corner branch used atan2 of the absolute offsets, which folded the angle and
          // jumped by the corner arc length at the tangents: the straight joins Luke saw, t1563u.)
          // Clockwise from the end of the top-left corner on the top edge.
          let s;
          if (qx > 0 && qy > 0) { // corner zone: angle from the corner centre, clockwise from straight up
            const ccx = (px >= 0 ? 1 : -1) * (hw - rad), ccy = (py >= 0 ? 1 : -1) * (hh - rad);
            let a = Math.atan2(py - ccy, px - ccx) + Math.PI / 2; // 0 = up, PI/2 = right, PI = down, 3PI/2 = left
            a = ((a % TAU) + TAU) % TAU;
            if (px >= 0 && py < 0) s = sw + a * rad;                                  // top-right: a in [0, PI/2]
            else if (px >= 0) s = sw + arc + sh + (a - Math.PI / 2) * rad;            // bottom-right: [PI/2, PI]
            else if (py >= 0) s = 2 * sw + 2 * arc + sh + (a - Math.PI) * rad;        // bottom-left: [PI, 3PI/2]
            else { if (a < Math.PI) a += TAU; s = 2 * sw + 3 * arc + 2 * sh + (a - 3 * Math.PI / 2) * rad; } // top-left: [3PI/2, 2PI]         // top-left: [3PI/2, 2PI]
          } else if (qy > qx) { // top or bottom edge
            s = py < 0 ? px + (hw - rad) : sw + 2 * arc + sh + ((hw - rad) - px); // bottom: after top + TR arc + right + BR arc
          } else { // left or right edge
            s = px > 0 ? sw + arc + (py + (hh - rad)) : 2 * sw + 3 * arc + sh + ((hh - rad) - py);
          }
          uu[k] = ((s % per) + per) % per / per;
        }
      }
      return { W, H, dist, uu, per, cw, n };
    }
    // smooth organic noise around the loop (periodic in u), travelling slowly
    function loopNoise(u, waves, t, seed) {
      let v = 0;
      for (let q = 0; q < waves.length; q++) {
        const m = waves[q], dir = q % 2 ? -1 : 1;
        v += Math.sin(2 * Math.PI * m * u + dir * t * (0.35 + 0.17 * q) + seed * (q + 1) * 2.399);
      }
      return v / waves.length;
    }
    // lookup tables for the edge-light maths (perf, t1581u)
    let rayImg = null;
    const LUT = (() => {
      const mk = fn => { const a = new Float32Array(8192); for (let i = 0; i < 8192; i++) a[i] = fn(i / 1024); return a; };
      const pw = (e) => { const a = new Float32Array(4096); for (let i = 0; i < 4096; i++) a[i] = Math.pow(i / 4095, e); return a; };
      const p24 = new Float32Array(4096); for (let i = 0; i < 4096; i++) p24[i] = Math.pow(i / 1024, 2.4);
      return { e1: mk(v => Math.exp(-v)), e2: mk(v => Math.exp(-v)), e3: mk(v => Math.exp(-v)), pw: { p85: pw(0.85), p125: pw(1.25), p11: pw(1.1), p24 } };
    })();
    const LUTS = LUT;
    function prepareLightField(F) {
      const M = 720, idx = [];
      for (let k = 0; k < F.n; k++) {
        const u = F.uu[k]; if (u < 0) continue;
        const d = F.dist[k];
        // far from the card the light is far below 1/255: skip those pixels entirely
        if (d > 0.75 * F.cw) continue;
        idx.push(k);
      }
      const n = idx.length;
      const K = { n, f: new Float32Array(n), fr: new Float32Array(n), d2: new Float32Array(n), inFade: new Float32Array(n), hb: new Float32Array(n), o: new Int32Array(n) };
      for (let q = 0; q < n; q++) {
        const k = idx[q], u = F.uu[k], d = F.dist[k];
        const f = u * M, fl = Math.floor(f);
        K.f[q] = fl % M; K.fr[q] = f - fl;
        const dd = Math.max(d, 0); K.d2[q] = dd * dd;
        // inside the card the field continues at its edge strength (d clamped to 0 above), so the low-res upscale
        // never blends dark transparent interior pixels into the rim (Luke, t1591u).
        K.inFade[q] = 1;
        K.hb[q] = Math.exp(-dd / (0.13 * F.cw + 2)); // seam bridge falloff, precomputed (Luke, t1591u)
        K.o[q] = k * 4;
      }
      F.K = K;
      return F;
    }
    let edgeFade = 1;
    let settledGlow = 0; // calm glow seeping from under the settled card, 0..1 (Luke, t1579u)
    function drawEdgeRays(time) {
      const wr = localRect(geo.rays);
      if (!wr.width || !wr.height) return;
      // half a field pixel per CSS px: the light is soft, and bilinear upscaling gives the old 1px blur for free (perf, t1581u)
      const rd = 0.34;
      const W = Math.round(wr.width * rd), H = Math.round(wr.height * rd);
      if (raysCanvas.width !== W || raysCanvas.height !== H) { raysCanvas.width = W; raysCanvas.height = H; }
      rctx.setTransform(1, 0, 0, 1, 0, 0);
      rctx.clearRect(0, 0, W, H);
      // Release on lift-off (Luke, t1571u): the trapped edge light does not snap off. It swells and stretches outward
      // as the card lifts, then hands over to the spreading flood, fading only once that flood has grown past it.
      let swell = 0;
      if (state === 'down') { edgeFade = 1; }
      else {
        const rs = Math.max(0, performance.now() - t0) / 1000;
        swell = Math.min(1, rs / 0.55);
        edgeFade = rs < 0.6 ? 1 + 0.0 * rs : Math.max(0, 1 - (rs - 0.6) / 0.9);
        // once the card has landed, a calmer glow returns from underneath it and keeps gently living (Luke, t1579u)
        edgeFade = Math.max(edgeFade, SETTLED_EDGE * settledGlow);
        if (edgeFade <= 0.01) return;
      }
      const cr = restCardRect();
      if (!L || L.W !== W || L.H !== H || Math.abs(L.cw - cr.width) > 0.5) L = prepareLightField(buildLightField(cr.width, cr.height, wr.width, wr.height, rd));
      const t = reduceMotion ? 2.4 : time;
      if (!rayImg || rayImg.width !== W || rayImg.height !== H) rayImg = rctx.createImageData(W, H);
      const img = rayImg;
      const px = img.data;
      px.fill(0);
      // lookup table: the shimmer field depends only on position round the loop
      const M = 720, I = new Float32Array(M), TEX = new Float32Array(M);
      for (let m = 0; m < M; m++) {
        const u = m / M;
        const n1 = loopNoise(u, [3, 5, 7], t, 1.0);
        const n2 = loopNoise(u + 0.013 * Math.sin(t * 0.4), [6, 9, 11], t * 1.3, 2.7);
        let v = 0.5 + 0.5 * (1.5 * n1 + 0.8 * n2) * 1.3;
        v = Math.max(0, Math.min(1, v));
        v = v * v * (3 - 2 * v);
        const FLOOR = GLOW_FLOOR;         // no dead zones: quiet stretches keep at least the slim glow Luke circled (t1562u); v7 per-panel via data-glow-floor
        I[m] = FLOOR + (1 - FLOOR) * Math.pow(v, 1.35);
        // fine wispy texture: narrow tongues of slightly different length packed side by side
        const f = 0.5 + 0.5 * (0.6 * Math.sin(2 * Math.PI * 29 * u - t * 0.9 + 0.7) + 0.4 * Math.sin(2 * Math.PI * 43 * u + t * 1.2 + 2.1));
        TEX[m] = f;
      }
      const cw = cr.width;
      const bridgeA = state === 'down' ? 0 : BRIDGE * Math.min(1, Math.max(poolA, edgeFade));
      const settledOnly = state !== 'down' && settledGlow > 0 && edgeFade <= SETTLED_EDGE * settledGlow + 0.001;
      const maxLen = 0.19 * cw * (1 + 1.1 * (typeof swell === 'number' ? swell : 0)) * (settledOnly ? 0.8 : 1); // swell outward on release           // never longer than the current wisps (~20% of card width)
      // Same maths as before, but every per-pixel constant is precomputed (prepareLightField) and every
      // exp/pow goes through a lookup table, so a frame costs a fraction of a millisecond (perf, t1581u).
      const K = L.K, E1 = LUT.e1, E2 = LUT.e2, E3 = LUT.e3, PW = LUT.pw;
      const invLen2 = 1 / (maxLen * maxLen * 0.42), glowK = 1 / (0.24 * cw * 0.24 * cw * 0.5);
      const rootK = 1 / ((0.022 * cw + 0.6) ** 2), seamK = 1 / ((0.009 * cw + 0.35) ** 2);
      for (let q = 0; q < K.n; q++) {
        const f = K.f[q], fl = f | 0, m1 = fl + 1 < M ? fl + 1 : 0, fr = K.fr[q];
        const it = I[fl] * (1 - fr) + I[m1] * fr;
        const tx = TEX[fl] * (1 - fr) + TEX[m1] * fr;
        const d2 = K.d2[q];
        const len = maxLen * (LEN_BASE + (1 - LEN_BASE) * it) * (0.62 + 0.38 * tx);
        let x = d2 / (len * len * 0.42) * 1024; if (x > 8191) x = 8191;
        const body = E1[x | 0] * PW.p85[(it * 4095) | 0] * (0.78 + 0.22 * tx);
        x = d2 * glowK * 1024; if (x > 8191) x = 8191;
        const glow = E2[x | 0] * (0.10 + 0.55 * it);
        x = d2 * rootK * 1024; if (x > 8191) x = 8191;
        const root = E3[x | 0] * PW.p125[(it * 4095) | 0];
        // thin bright seam right at the card edge (d ~ 0): the light is brightest where it seeps out (Luke, t1568u)
        x = d2 * seamK * 1024; if (x > 8191) x = 8191;
        const seam = E3[x | 0] * PW.p11[(it * 4095) | 0];
        let a = 0.62 * body + 0.30 * glow + 0.95 * root;
        a = PW.p24[Math.min(4095, (a * 1024) | 0)] * 0.95 + 1.6 * seam; // un-veiled now (t1567u): quiet stretches stay subtle, peaks climb
        x = a * 1.3 * 1024; if (x > 8191) x = 8191;
        a = 1 - E3[x | 0]; // soft saturation so peaks approach full strength without hard clipping
        // Seam bridge (Luke, t1591u): once the card lifts, the uncovered footprint is the source and the edge light
        // is its rays. A soft halo rooted at the source carries on outward and fades slowly, so the band a few px
        // outside the old card edge never dips dark between the source and the outer glow. Zero inside the waiting state.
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
      rctx.putImageData(img, 0, 0);
      // Show the living edge light ABOVE the darkness veils, so its brightest bits are not dimmed by a dark
      // overlay (Luke, t1567u). Drawn on the fx canvas, kept outside the card itself and inside the compartment.
      const er = localRect(geo.entry);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.beginPath();
      ctx.roundRect(er.left, er.top, er.width, er.height, 5);
      ctx.clip();
      // Once the card lifts, the footprint it uncovered is the bright source itself: draw the edge-light field straight
      // through it (it carries on at full strength inside d <= 0), so the source and its rays are one continuous light
      // with no dark seam along the old card edge (Luke, t1591u). While waiting, the footprint stays as before.
      if (state === 'down') {
        ctx.beginPath();
        ctx.rect(-10, -10, cvW + 20, cvH + 20);
        ctx.roundRect(cr.left + 0.5, cr.top + 0.5, cr.width - 1, cr.height - 1, 6.5);
        ctx.clip('evenodd');
      }
      ctx.globalAlpha = edgeFade;
      ctx.drawImage(raysCanvas, wr.left, wr.top, wr.width, wr.height);
      ctx.restore();
    }

    // ---------- settled text sparkles (Luke, t1579u) ----------
    // Every now and then a tiny, delicate golden-white sparkle is emitted from somewhere in the revealed English text,
    // rises softly and fades. Sparse: roughly one every 1-2 s, only a few alive at once.
    let textSparks = [], nextSparkAt = 0;
    const sparkSprite = () => sprite('spark', [[0, 'rgba(255,252,238,1)'], [0.22, 'rgba(255,236,190,.85)'], [0.55, 'rgba(255,206,120,.28)'], [1, 'rgba(240,170,80,0)']]);
    function spawnTextSpark(now) {
      const list = chars.filter(c => c.state === 'lit' && c.spark);
      if (!list.length) return;
      const c = list[Math.floor(Math.random() * list.length)];
      textSparks.push({ x: c.x + (Math.random() - 0.5) * 3, y: c.y + (Math.random() - 0.5) * 3,
        vx: (Math.random() - 0.5) * 5, vy: -5 - Math.random() * 6,
        size: 1.9 + Math.random() * 1.2, life: 0, ttl: 1.5 + Math.random() * 0.7,
        ph: Math.random() * 6.28, sway: 0.8 + Math.random() * 1.2 });
    }
    function drawTextSparks(dt, time, now) {
      if (state === 'lit') {
        if (!nextSparkAt) nextSparkAt = now + 500;
        if (now >= nextSparkAt) {
          if (textSparks.length < 3 && !reduceMotion) spawnTextSpark(now);
          nextSparkAt = now + 1000 + Math.random() * 1000;
        }
      }
      if (!textSparks.length) return;
      const sp = sparkSprite();
      ctx.save();
      clipCanvasToEntry();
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
        // fine four-point glint
        ctx.globalAlpha = a * 0.9;
        ctx.strokeStyle = 'rgba(255, 248, 226, 1)';
        ctx.lineWidth = 0.6;
        const L = r * 3.2 * (0.6 + 0.4 * env);
        ctx.beginPath();
        ctx.moveTo(m.x - L, m.y); ctx.lineTo(m.x + L, m.y);
        ctx.moveTo(m.x, m.y - L); ctx.lineTo(m.x, m.y + L);
        ctx.stroke();
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(255, 253, 244, 1)';
        ctx.beginPath(); ctx.arc(m.x, m.y, Math.max(0.6, r * 0.5), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    // ---------- Why "Yahweh"? pill: hidden while waiting, fades in once the front clears the bottom of Paragraph 2 ----------
    const p2Line = entry.querySelectorAll('.entry-para')[1] || null;
    let whyShown = false;
    function updateWhy() {
      if (whyShown || !p2Line) return;
      const cs = chars.filter(c => c.line === p2Line);
      if (cs.length && cs.every(c => c.state === 'lit')) { whyShown = true; entry.classList.add('why-ready'); }
    }

    // ---------- Yahweh info badge: fades in once the word Yahweh in Paragraph 1 is revealed ----------
    const yRef = entry.querySelector('.yahweh-ref');
    let badgeShown = false;
    // v4: every discovery badge (Yahweh, God's mountain, ...) fades in once its own phrase is fully revealed
    const discBadges = infoBadges.map(b => ({ el: b.el, term: b.term, shown: false }));
    function updateBadge() {
      for (const b of discBadges) {
        if (b.shown) continue;
        const ref = entry.querySelector('.disc-ref[data-term="' + b.term + '"]');
        const cs = ref ? chars.filter(c => ref.contains(c.el)) : [];
        if (cs.length && cs.every(c => c.state === 'lit')) {
          b.shown = true; b.el.classList.add('badge-lit');
          if (b.term === 'yahweh') { badgeShown = true; entry.classList.add('yahweh-lit'); }
        }
      }
    }

    // ---------- timeline ----------
    let last = performance.now(), clock = 0;
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
      ctx.clearRect(-10, -10, cvW + 20, cvH + 20);
      ctx.globalCompositeOperation = 'lighter';
      let R = 0, frontFade = 0;
      if (state === 'flipping' || state === 'sweeping' || state === 'lit') { // spreading begins at lift-off (Luke, t1571u)
        const e = (now - t0 - WAVE_START) * SPEED;
        const total = SWEEP_MS + TAIL_MS;
        const p = Math.max(0, Math.min(1, e / total));
        if (e <= SWEEP_MS) {
          // steady travel across the writing, with a soft start as it blooms out of the card
          const q = Math.max(0, e) / SWEEP_MS;
          const eased = 0.25 * q + 0.75 * (q * q * (3 - 2 * q));
          R = eased * textEnd;
        } else {
          const q = Math.min(1, (e - SWEEP_MS) / TAIL_MS);
          R = textEnd + (tailEnd() - textEnd) * (1 - Math.pow(1 - q, 1.6));
        }
        frontFade = p >= 1 ? Math.max(0, 1 - (e - total) / 700) : Math.min(1, e / 160);
        if (e >= 0 && !litDone) { // once settled, every glyph stays settled (far-right RTL Hebrew glyphs could otherwise fall back to 'hot')
                lightF = Math.max(0, R); lightOn = true; // compartment veil + wash follow the perimeter flood (Luke, t1572u)
          for (const c of chars) {
            const dd = c.d + c.jit;
            const rel = dd - R; // >0 ahead of front, <0 behind
            if (rel > BAND) { setChar(c, 'unlit'); }
            else if (rel >= -BAND) {
              setChar(c, 'burn');
              if (!c.ignited) { c.ignited = true; spawnEmber(c.x, c.y); }
            } else if (rel >= -BAND - HOT) { setChar(c, 'hot'); if (!c.ignited) c.ignited = true; }
            else { setChar(c, 'lit'); c.ignited = true; }
          }
          // slot 2 (Luke, t1588u): each real Hebrew glyph ignites into golden fire and fades out as the same
          // left-to-right wavefront crosses its own position; the English glyph there materialises right behind it.
          for (const c of hchars) {
          const rel = c.d + c.jit - R;
          if (rel > BAND) { setChar(c, 'unlit'); }
          else if (rel >= -BAND) {
          setChar(c, 'burn');
          if (!c.ignited) { c.ignited = true; spawnEmber(c.x, c.y); }
          } else if (rel >= -BAND - HOT) { setChar(c, 'hot'); if (!c.ignited) c.ignited = true; }
          else { setChar(c, 'lit'); c.ignited = true; }
          }
        }
        updateWhy();
        updateBadge();
        settleMix = p >= 1 ? Math.min(1, Math.max(0, (e - total) / 700)) : 0;
        settleMix = settleMix * settleMix * (3 - 2 * settleMix);
        if (p >= 1 && e - total > 700 && state === 'sweeping') {
          if (opts.onLitDone) { try { opts.onLitDone(); } catch (err) {} }
          state = 'lit';
          for (const c of chars) setChar(c, 'lit');
          for (const c of hchars) setChar(c, 'lit');
          entry.classList.add('lit-done'); litDone = true;
        }
        // pool: full brightness from lift-off, easing into the warm settled compartment after the card lands
        poolA = e < 0 ? 0 : (e < 1300 ? 1 : Math.max(0.0, 1 - (e - 1300) / 1500));
        drawFront(R, clock, Math.max(frontFade, poolA));
        // fine embers shedding off the leading edge
        if (p < 1 && e > 0 && Math.random() < 0.9) {
          // embers shed off the leading edge, which is the card outline pushed out by R (Luke, t1572u)
          const [ex, ey] = pointOnOffsetCard(Math.max(0, R), Math.random());
          const er = localRect(geo.entry);
          if (ex >= er.left && ex <= er.right && ey >= er.top && ey <= er.bottom) embers.push({ x: ex, y: ey, vx: (Math.random() - .5) * 20 + (Math.random() - .5) * 20, vy: -10 - Math.random() * 20, size: 0.8 + Math.random() * 0.9, life: 0, ttl: 0.5 + Math.random() * 0.5 });
        }
      }
      // settled under-card glow eases in once the compartment is lit, and breathes (Luke, t1579u)
      // v8 (Luke, t1620u): the settled glow used to wait until the whole wave finished, so the flipped card sat
      // without its glow for most of the slow wave. It now eases in from lift-off and is fully back by the moment
      // the card lands face-up (~FLIP_MS), then stays through the wave and after it. The release glow is still
      // brighter than the settled level until landing, so the max() in drawEdgeRays hands over seamlessly.
      if (state === 'flipping' || state === 'sweeping' || state === 'lit') {
        const landed = Math.min(1, Math.max(0, (now - t0) / FLIP_MS));
        settledGlow = Math.max(settledGlow, landed * landed * (3 - 2 * landed));
      }
      drawCompartmentLight(clock, now);
      ctx.save();
      clipCanvasToEntry(); // gold dust and embers stay inside the compartment too (Luke, t1566u)
      drawMotes(dt, clock);
      ctx.restore();
      drawEdgeRays(clock);
      drawTextSparks(dt, clock, now);
      ctx.globalCompositeOperation = 'source-over';
      if (!destroyed && (inView || state === 'flipping' || state === 'sweeping')) { rafId = requestAnimationFrame(frame); } else { rafId = 0; }
    }

    function startFlip() {
      if (state !== 'down') return;
      state = 'flipping';
      const id = ++runId;
      entry.classList.add('flipping');
      if (opts.onFlipStart) { try { opts.onFlipStart(); } catch (e) {} }
      lift.classList.add('lift');
      entry.querySelectorAll('.rim-flash').forEach(r => { r.classList.remove('go'); void r.offsetWidth; r.classList.add('go'); });
      if (id === runId) { flipper.classList.add('front'); flipFrom = flipAngle(performance.now()); flipTo = 360; flipStart = performance.now(); liftStart = flipStart; measure(); } // lift, turn and light release begin together
      setTimeout(() => { if (id === runId) spawnMotes(); }, 90); // sparkles rise from the uncovered light as it lifts
      t0 = performance.now();
      setTimeout(() => {
        if (id !== runId) return;
        state = 'sweeping';
        entry.classList.add('flipped');
        lift.classList.remove('lift'); liftStart = -1;
      }, FLIP_MS + 60); // the card lands into light that is already spreading
    }

    function reset() {
      runId++;
      if (window.__spaceReset) window.__spaceReset();
      state = 'down';
      motes = []; embers = []; textSparks = []; nextSparkAt = 0; settledGlow = 0;
      entry.classList.remove('flipping', 'flipped', 'lit-done'); litDone = false;
      flipper.style.transition = 'none';
      flipper.classList.remove('front');
      lift.classList.remove('lift');
      flipFrom = 180; flipTo = 180; flipStart = 0; liftStart = -1;
      entry.querySelectorAll('.rim-flash').forEach(r => r.classList.remove('go'));
      void flipper.offsetWidth;
      flipper.style.transition = '';
        poolA = 0;
      lightF = 0; lightOn = false; lightDoneAt = 0; settleMix = 0;
      for (const c of chars.concat(hchars)) { setChar(c, 'unlit'); c.ignited = false; }
      whyShown = false; entry.classList.remove('why-ready');
      badgeShown = false; entry.classList.remove('yahweh-lit');
      discBadges.forEach(b => { b.shown = false; b.el.classList.remove('badge-lit'); });
      measure();
    }

    card.addEventListener('click', startFlip);
    card.addEventListener('keydown', e => { card.classList.add('kbd'); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startFlip(); } });
    card.addEventListener('pointerdown', () => card.classList.remove('kbd'));
    window.addEventListener('resize', () => { sizeCanvas(); measure(); });
    // the Why "Yahweh"? note changes the compartment height: resize the canvas and re-place the rim straight away
    if (window.ResizeObserver) {
      let lastW = -1, lastH = -1;
      const remeasure = () => { sizeCanvas(); measure(); };
      new ResizeObserver(() => {
        const w = entry.offsetWidth, h = entry.offsetHeight;
        if (w === lastW && h === lastH) return;
        lastW = w; lastH = h;
        remeasure();
      }).observe(entry);
      // v7: the card frame can change size without the compartment changing (image load, aspect-ratio settle)
      let lastCW = -1, lastCH = -1;
      new ResizeObserver(() => {
        const w = cardSlot.offsetWidth, h = cardSlot.offsetHeight;
        if (w === lastCW && h === lastCH) return;
        lastCW = w; lastCH = h;
        remeasure();
      }).observe(cardSlot);
    }
    if (window.visualViewport) { visualViewport.addEventListener('resize', () => { sizeCanvas(); measure(); }); visualViewport.addEventListener('scroll', () => { sizeCanvas(); measure(); }); }
    // (scroll listener moved to the page level: local coordinates never change on scroll)

    async function boot() {
      sizeCanvas();
      try { await document.fonts.ready; } catch (e) {}
      buildText();
      if (settledWanted) applySettled();
      measure();
      if (!destroyed && (inView || state === 'flipping' || state === 'sweeping')) { rafId = requestAnimationFrame(frame); } else { rafId = 0; }
      // re-measure once images are in
      Promise.all(Array.from(document.images).map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })))
        .then(() => { measure(); });
    }
    boot();
    if (window.IntersectionObserver) {
      io = new IntersectionObserver(entries => {
        const vis = entries.some(en => en.isIntersecting);
        inView = vis;
        if (vis && !destroyed && !rafId) { rafId = requestAnimationFrame(frame); }
      }, { rootMargin: '240px 0px' });
      io.observe(entry);
    }
    // SPI-214: show an already-placed card in its settled state (face up, English lit, living settled glow)
    // without replaying the flip and light wave, e.g. when the Journey loads with cards already placed.
    let settledWanted = false;
    function applySettled() {
      runId++;
      state = 'lit';
      entry.classList.remove('waiting', 'flipping');
      entry.classList.add('flipped', 'lit-done');
      litDone = true;
      flipper.classList.add('front');
      flipFrom = 360; flipTo = 360; flipStart = 0; liftStart = -1;
      lift.classList.remove('lift');
      settledGlow = 1;
      settleMix = 1;
      poolA = 0;
      lightOn = true;
      for (const c of chars.concat(hchars)) { setChar(c, 'lit'); c.ignited = true; }
      if (!destroyed && inView && !rafId) rafId = requestAnimationFrame(frame);
    }
    function settle() {
      settledWanted = true;
      applySettled();
    }
    function destroy() {
      destroyed = true;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (io) { io.disconnect(); io = null; }
    }
    return { entry, reset, startFlip, settle, destroy, measure: () => { sizeCanvas(); measure(); }, get state() { return state; }, mode: entry.dataset.mode || 'translit',
      info: () => ({ origin, maxR, textStart, textEnd, chars: chars.length, hchars: (typeof hchars !== 'undefined' ? hchars.length : 0), states: chars.reduce((a,c)=>{a[c.state]=(a[c.state]||0)+1;return a;},{}) }) };
  }



  // Public Epic Journey Reveal Engine API (Card 1 v8: 0.325x speed, 0.57 halfway glow, Hebrew OT / Greek NT)
  
  // Shared IntersectionObserver (rootMargin: 250px 0px) and 1-active-reveal cap (Build Plan v5)
  const __ejIOHandlers = new WeakMap();
  const __ejSharedIO = window.IntersectionObserver
    ? new IntersectionObserver(entries => {
        for (const en of entries) {
          const fn = __ejIOHandlers.get(en.target);
          if (fn) fn(en.isIntersecting);
        }
      }, { rootMargin: '250px 0px' })
    : null;
  let __ejActiveRevealEl = null;
  const __ejCompartments = new WeakMap();

  const TR_PUB = { a:'א', b:'ב', c:'כ', d:'ד', e:'ע', f:'פ', g:'ג', h:'ה', i:'י', j:'ג', k:'ק', l:'ל', m:'מ', n:'נ',
    o:'ו', p:'פ', q:'ק', r:'ר', s:'ס', t:'ט', u:'ו', v:'ב', w:'ו', x:'כ', y:'י', z:'ז', '1':'א' };
  const FINAL_PUB = { 'כ':'ך', 'מ':'ם', 'נ':'ן', 'פ':'ף', 'צ':'ץ' };
  const GR_PUB = { a:'α', b:'β', c:'κ', d:'δ', e:'ε', f:'φ', g:'γ', h:'η', i:'ι', j:'ι', k:'κ', l:'λ', m:'μ', n:'ν',
    o:'ο', p:'π', q:'κ', r:'ρ', s:'σ', t:'τ', u:'υ', v:'β', w:'ω', x:'ξ', y:'υ', z:'ζ', '1':'α' };

  function transliterateText(text, script) {
    const isGreek = (script || 'hebrew').toLowerCase() === 'greek';
    return String(text || '').replace(/[A-Za-z0-9]+/g, word => {
      const arr = Array.from(word);
      const last = arr.length - 1;
      return arr.map((ch, i) => {
        if (isGreek) {
          let g = GR_PUB[ch.toLowerCase()];
          if (!g) return ch;
          if (i === last && g === 'σ') g = 'ς';
          return g;
        }
        let h = TR_PUB[ch.toLowerCase()];
        if (!h) return ch;
        if (i === last && FINAL_PUB[h]) h = FINAL_PUB[h];
        return h;
      }).join('');
    });
  }

  function playReveal(slotEl, opts) {
    opts = opts || {};
    if (!slotEl) return Promise.resolve();
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (__ejActiveRevealEl && __ejActiveRevealEl !== slotEl) {
      __ejActiveRevealEl.classList.remove('is-revealing');
      __ejActiveRevealEl.classList.add('is-lit');
      __ejActiveRevealEl = null;
    }
    __ejActiveRevealEl = slotEl;
    slotEl.classList.add('is-revealing');
    slotEl.dataset.revealSpeed = '0.325';
    slotEl.dataset.glowFloor = '0.57';
    try { window.dispatchEvent(new CustomEvent('ej-reveal-start', { detail: { slotEl } })); } catch (e) {}
    if (typeof opts.onStart === 'function') opts.onStart(slotEl);

    const finish = () => {
      if (__ejActiveRevealEl === slotEl) __ejActiveRevealEl = null;
      slotEl.classList.remove('is-revealing');
      slotEl.classList.add('is-lit');
      try { window.dispatchEvent(new CustomEvent('ej-reveal-settle', { detail: { slotEl } })); } catch (e) {}
      if (typeof opts.onSettle === 'function') opts.onSettle(slotEl);
    };

    if (reduceMotion) {
      return new Promise(resolve => {
        setTimeout(() => { finish(); resolve(); }, 180);
      });
    }

    // If a full canvas compartment is attached, trigger its startFlip; otherwise run the timed CSS/card reveal at 0.325x
    const comp = __ejCompartments.get(slotEl);
    if (comp && typeof comp.startFlip === 'function') {
      try { comp.startFlip(); } catch (e) {}
    }
    return new Promise(resolve => {
      setTimeout(() => { finish(); resolve(); }, opts.durationMs || 680);
    });
  }

  function observeSlot(el, cb) {
    if (!__ejSharedIO || !el) return;
    __ejIOHandlers.set(el, cb);
    __ejSharedIO.observe(el);
  }

  function unobserveSlot(el) {
    if (!__ejSharedIO || !el) return;
    __ejIOHandlers.delete(el);
    __ejSharedIO.unobserve(el);
  }

  window.CKRevealEngine = {
    SPEED_DEFAULT: 0.325,
    GLOW_FLOOR_DEFAULT: 0.57,
    attach: function (el, opts) {
      const c = createCompartment(el, opts);
      if (el && c) __ejCompartments.set(el, c);
      return c;
    },
    playReveal,
    observeSlot,
    unobserveSlot,
    getActiveRevealCount: () => (__ejActiveRevealEl ? 1 : 0),
    transliterateText
  };
})();
