function startDoosri(view, A) {
  const $ = (s, r = view) => r.querySelector(s), $$ = (s, r = view) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scroll = $('.scroll'), cv = $('canvas.floor'), cx = cv.getContext('2d'), air = $('.air'), secs = $$('.world section');
  const SO = ['purani', 'haldi', 'kauwa', 'baraat', 'pudina', 'tamatar'], ST = ['blue', 'yellow', 'pink', 'black', 'white'];
  const OWN = { purani: 'blue', haldi: 'yellow', kauwa: 'black', baraat: 'pink', pudina: 'yellow', tamatar: 'white' };
  const KC = { blue: '#2352b8', yellow: '#ffc81f', pink: '#ff7f9c', black: '#141416', white: '#f6f0e4' };
  const LINE = { purani: 'The one every house has.', haldi: 'Nobody walks off in it by accident.', kauwa: 'Goes with everything. Write your name on it.', baraat: 'For the wedding where you lost it.', pudina: 'Looks like chutney. Easy to spot.', tamatar: 'Seen from across the road.' };
  const HI = { purani: 'पुरानी', haldi: 'हल्दी', kauwa: 'कौवा', baraat: 'बारात', pudina: 'पुदीना', tamatar: 'टमाटर' };
  const INK = '#4a0a20';
  /* floors: shape, ground, colours, text colour */
  const F = {
    L: ['petal', '#b0ebcf', '#4a0a20', '#ff7f9c', INK], R: ['petal', '#6d1230', '#b0ebcf', '#ffc81f', '#b9f2d8'],
    purani: ['star', '#f0602c', '#fff1dc', '#2352b8', '#2b0710'], haldi: ['ring', '#c9125f', '#ff9a1f', '#ffe3ee', '#fff'],
    kauwa: ['leaf', '#8fd3ff', '#ffffff', '#ff5a3c', '#101a3a'], baraat: ['bloom', '#ffa51f', '#fff0c4', '#c9125f', '#4a0a20'],
    pudina: ['ring', '#0b5a45', '#ff7f9c', '#f6f0e4', '#eafff3'], tamatar: ['star', '#bdeef0', '#0d6d78', '#ffffff', '#08363c'],
    gate: ['check', '#cdbfe6', '#8a74b8', '#fff', '#26104a'], dog: ['leaf', '#a83a22', '#f7d9b0', '#ffc81f', '#fff1dc'],
    sea: ['sand', '#f3d193', '#e2b76d', '#fff', '#0b3a4a'], strap: ['bath', '#fff7ef', '#ff5f86', '#2352b8', '#7a0f33'],
    ask: ['plain', '#ffc81f', '#4a0a20', '#fff', INK], all: ['plain', '#fff7ef', '#ccc', '#fff', INK], end: ['diamond', '#2b0614', '#7a1a3a', '#ffc81f', '#ffe9ef'],
  };
  const el = (h) => { const t = document.createElement('div'); t.innerHTML = h; return t.firstElementChild; };
  /* ---------- a chappal is four pictures: shadow, sole, strap, underside */
  const dress = (c, s, t) => {
    c.dataset.s = s; c.dataset.t = t;
    $('.sh', c).src = $('.so', c).src = A['sole-' + s]; $('.dn img', c).src = A['under-' + s];
    const st = $('.st', c); if (t) st.src = A['strap-' + t]; st.style.visibility = t ? '' : 'hidden';
  };
  const fill = (c) => {
    c.innerHTML = '<img class="sh" alt=""><div class="in"><div class="up"><img class="so" alt=""><img class="st" alt=""><span class="pen"></span></div><div class="dn"><img alt=""></div></div>';
    dress(c, c.dataset.s, c.dataset.t);
    return c;
  };
  const make = (s, t, d) => fill(el(`<div class="ch" data-s="${s}" data-t="${t}" data-d="${d}"></div>`));
  $$('.ch').forEach(fill);
  view.style.setProperty('--so', `url(${A['sole-purani']})`);

  /* ---------- the floor: every tile can turn over */
  let W = 0, H = 0, T = 97, N = 4, X = 0, dpr = 1, lg = false, rows = [], dirty = true;
  const bits = new Map();
  const shape = {
    plain() {}, sand(g, c) { g.fillStyle = c[2]; for (let i = 0; i < 70; i++) { const x = (i * 0.618034) % 1, y = (i * 0.754878 + (i * i % 7) / 9) % 1; g.globalAlpha = .25 + (i % 4) * .15; g.fillRect(x, y, .012, .012); } g.globalAlpha = 1; },
    check(g, c) { g.fillStyle = c[2]; g.fillRect(0, 0, .5, .5); g.fillRect(.5, .5, .5, .5); g.fillStyle = c[3]; for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5]]) { g.beginPath(); g.moveTo(x, y - .09); g.lineTo(x + .09, y); g.lineTo(x, y + .09); g.lineTo(x - .09, y); g.fill(); } },
    petal(g, c) { lens(g, c[2], .5, .23); g.fillStyle = c[3]; disc(g, .5, .5, .085); corners(g, .13); g.fillStyle = c[1]; corners(g, .06); },
    leaf(g, c) { lens(g, c[2], .5, .15); g.fillStyle = c[3]; for (const [x, y] of [[.5, 0], [0, .5], [1, .5], [.5, 1]]) disc(g, x, y, .1); },
    ring(g, c) { g.strokeStyle = c[2]; g.lineWidth = .1; for (const r of [.41, .2]) for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } g.fillStyle = c[3]; g.beginPath(); g.moveTo(.5, .32); g.lineTo(.68, .5); g.lineTo(.5, .68); g.lineTo(.32, .5); g.fill(); },
    star(g, c) { g.fillStyle = c[2]; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? .24 : .47, a = i * Math.PI / 8; g.lineTo(.5 + r * Math.cos(a), .5 + r * Math.sin(a)); } g.fill(); g.fillStyle = c[3]; disc(g, .5, .5, .13); for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.beginPath(); g.moveTo(x, y - .2); g.lineTo(x + .2, y); g.lineTo(x, y + .2); g.lineTo(x - .2, y); g.fill(); } },
    bloom(g, c) { g.fillStyle = c[2]; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; disc(g, .5 + .25 * Math.cos(a), .5 + .25 * Math.sin(a), .125); } g.fillStyle = c[3]; disc(g, .5, .5, .2); corners(g, .17); g.fillStyle = c[1]; disc(g, .5, .5, .08); },
    bath(g, c) { g.strokeStyle = c[2]; g.lineWidth = .035; g.strokeRect(.09, .09, .82, .82); g.fillStyle = c[2]; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; disc(g, .5 + .13 * Math.cos(a), .5 + .13 * Math.sin(a), .1); } g.fillStyle = c[3]; disc(g, .5, .5, .06); },
    diamond(g, c) { g.strokeStyle = c[2]; g.lineWidth = .05; for (const r of [.5, .33]) { g.beginPath(); g.moveTo(.5, .5 - r); g.lineTo(.5 + r, .5); g.lineTo(.5, .5 + r); g.lineTo(.5 - r, .5); g.closePath(); g.stroke(); } g.fillStyle = c[3]; disc(g, .5, .5, .07); },
  };
  function disc(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  function corners(g, r) { for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) disc(g, x, y, r); }
  function lens(g, col, l, w) { g.fillStyle = col; for (let i = 0; i < 4; i++) { g.save(); g.translate(.5, .5); g.rotate(i * Math.PI / 2 + Math.PI / 4); g.beginPath(); g.moveTo(.06, 0); g.quadraticCurveTo(.36, -w * 1.3, .68, 0); g.quadraticCurveTo(.36, w * 1.3, .06, 0); g.fill(); g.restore(); } }
  const bit = (f, plain) => {
    const k = f + plain; if (bits.has(k)) return bits.get(k);
    const c = document.createElement('canvas'), n = Math.ceil(T * dpr); c.width = c.height = n;
    const g = c.getContext('2d'), d = F[f]; g.scale(n, n); g.fillStyle = d[1]; g.fillRect(0, 0, 1, 1);
    if (!plain || d[0] === 'sand') shape[d[0]](g, d);
    if (d[0] !== 'sand') { /* worn edge so it reads as a laid tile */
      g.strokeStyle = 'rgba(30,0,10,.28)'; g.lineWidth = .016; g.strokeRect(0, 0, 1, 1); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = .012; g.beginPath(); g.moveTo(.02, .98); g.lineTo(.02, .02); g.lineTo(.98, .02); g.stroke();
    }
    bits.set(k, c); return c;
  };
  /* a giant Hindi name laid into the shop floor */
  const words = new Map();
  const word = (s) => {
    const k = s + T; if (words.has(k)) return words.get(k);
    const c = document.createElement('canvas'), cols = 4, rs = 2; c.width = cols * T * dpr; c.height = rs * T * dpr;
    const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    let z = 1000; g.font = `400 ${z}px Modak`; z *= c.width * (lg ? .93 : .97) / g.measureText(HI[s]).width; z = Math.min(z, c.height * (lg ? 1 : .92));
    g.font = `400 ${z}px Modak`; g.fillStyle = F[s][2]; const m = g.measureText(HI[s]);
    g.fillText(HI[s], c.width / 2, lg ? c.height / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 : m.actualBoundingBoxAscent + T * dpr * .06);
    words.set(k, c); return c;
  };
  const S = secs.map((e, i) => ({ e, i, top: 0, n: 0, now: null, was: null, hit: null, plain: new Map(), seen: false }));
  const SH = S.find((s) => s.e.id === 'shop'), AL = S.find((s) => s.e.classList.contains('all'));
  const floorOf = (s, c, r) => {
    const e = s.e;
    if (e.classList.contains('hero') || e.classList.contains('price')) return lg || e.classList.contains('hero') ? (c < N / 2 ? 'L' : 'R') : r < 2 ? 'L' : 'R';
    if (e.classList.contains('ask')) return 'ask';
    if (e.classList.contains('end')) return 'end';
    if (s === AL) { if (r < 2) return 'all'; const i = lg ? Math.floor(c / 2) : Math.floor((r - 2) / 4) * 2 + Math.floor(c / 2); return SO[Math.max(0, Math.min(5, i))]; }
    return e.dataset.scene;
  };
  const face = (s, f, c, r, x, y) => { /* draws one tile */
    const p = s.plain.get(c + '.' + r), name = s === SH ? f : floorOf(s, c, r), id = p && F[p] ? p : name;
    const inWord = s === SH && (lg ? r > 0 && r < 3 && c > 7 && c < 12 : r > 0 && r < 3);
    cx.drawImage(bit(id, !!p || inWord), x, y, T + .6, T + .6);
    if (inWord && !p) { const w = word(f), rr = r - 1, c0 = lg ? c - 8 : c, k = T * dpr; if (c0 >= 0 && c0 < 4) cx.drawImage(w, c0 * k, rr * k, k, k, x, y, T + .6, T + .6); }
  };
  const ripple = (s, x, y, to, from) => { s.hit = { x, y, t: performance.now(), from: from ?? s.now, to }; s.now = to; if (calm) s.hit = null; dirty = true; };
  const DUR = 420, SPEED = 1.15; /* ms per px of distance */
  const draw = (now) => {
    const top = scroll.scrollTop; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = INK; cx.fillRect(0, 0, W, H);
    let busy = false; const extra = Math.ceil(X / T);
    for (const s of S) {
      if (s.top + s.n * T < top || s.top > top + H) continue;
      const r0 = Math.max(0, Math.floor((top - s.top) / T)), r1 = Math.min(s.n - 1, Math.floor((top + H - s.top) / T));
      let live = false;
      for (let r = r0; r <= r1; r++) for (let c = -extra; c < N + extra; c++) {
        const x = X + c * T, y = s.top + r * T - top;
        if (!s.hit) { face(s, s.now, c, r, x, y); continue; }
        const d = Math.hypot(x + T / 2 - s.hit.x, (r + .5) * T - s.hit.y), p = (now - s.hit.t - d * SPEED) / DUR;
        if (p >= 1) { face(s, s.hit.to, c, r, x, y); continue; }
        live = true;
        if (p <= 0) { if (s.hit.from !== 'dark') face(s, s.hit.from, c, r, x, y); continue; }
        const k = Math.cos(Math.PI * p), a = Math.abs(k), up = 1 + .1 * Math.sin(Math.PI * p);
        if (k > 0 && s.hit.from === 'dark') continue;
        cx.save(); cx.translate(x + T / 2, y + T / 2); cx.scale(a * up, up); cx.translate(-x - T / 2, -y - T / 2);
        face(s, k > 0 ? s.hit.from : s.hit.to, c, r, x, y); cx.fillStyle = `rgba(30,0,10,${.55 * (1 - a)})`; cx.fillRect(x, y, T, T); cx.restore();
      }
      if (s.hit && !live) { const far = now - s.hit.t > DUR + SPEED * Math.hypot(W, s.n * T); if (far) s.hit = null; else live = true; }
      if (s.e.dataset.scene === 'sea') { sea(s, s.top - top, now); live = !calm; }
      busy = busy || live;
    }
    return busy;
  };
  /* ---------- the sea */
  const wave = { t: -1, reach: 0 };
  const sea = (s, y0, now) => {
    const h = s.n * T, x1 = lg ? X + 8 * T : W, t = calm ? 0 : now / 1000, rest = h * (lg ? .8 : .88), x0 = lg ? -5 : -5;
    cx.save(); cx.beginPath(); cx.rect(0, y0, W, h); cx.clip();
    const line = (off, amp, ph) => { cx.beginPath(); cx.moveTo(-5, y0 + h + 5); const base = rest - wave.reach * h * .78 + off + Math.sin(t * .8) * T * .1; for (let x = -5; x <= W + 12; x += 12) cx.lineTo(x, y0 + base + Math.sin(x / (T * 1.1) + t * .9 + ph) * amp + Math.sin(x / (T * .47) - t * 1.3 + ph * 2) * amp * .45); cx.lineTo(W + 12, y0 + h + 5); cx.closePath(); };
    line(-T * .2, T * .14, .4); cx.fillStyle = 'rgba(120,80,20,.16)'; cx.fill();
    line(0, T * .16, 0); cx.fillStyle = '#fff'; cx.fill();
    line(T * .15, T * .17, .25); cx.fillStyle = '#7fe0dc'; cx.fill();
    line(T * .62, T * .18, 1.1); cx.fillStyle = '#fff'; cx.fill(); line(T * .69, T * .18, 1.18); cx.fillStyle = '#35bfc4'; cx.fill();
    line(T * 1.5, T * .2, 2.3); cx.fillStyle = '#0f93a6'; cx.fill();
    cx.restore();
  };
  const layout = () => {
    const b = view.getBoundingClientRect(); W = view.clientWidth; H = view.clientHeight; if (!W || !H) return;
    lg = W >= 700; N = lg ? 12 : 4; T = W / N; if (lg) T = Math.min(T, H / 6.9); T = Math.floor(T * 2) / 2; X = (W - N * T) / 2;
    dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; bits.clear(); words.clear();
    view.classList.toggle('lg', lg); view.style.setProperty('--T', T + 'px'); view.style.setProperty('--X', X + 'px');
    let y = 0;
    for (const s of S) {
      s.n = +getComputedStyle(s.e).getPropertyValue(lg ? '--R' : '--r'); s.top = y; y += s.n * T; s.plain.clear();
      for (const g of $$('[data-plain]', s.e)) { const c0 = g.offsetLeft / T, r0 = g.offsetTop / T; for (let c = Math.round(c0); c < Math.round(c0 + g.offsetWidth / T); c++) for (let r = Math.round(r0); r < Math.round(r0 + g.offsetHeight / T); r++) s.plain.set(c + '.' + r, g.dataset.plain || true); }
      paint(s);
    }
    dirty = true;
  };
  const paint = (s) => { const f = F[s === SH ? s.now || 'haldi' : floorOf(s, 0, 0)]; if (!s.now) s.now = s === SH ? 'haldi' : 'x'; s.e.style.setProperty('--fg', f[4]); s.e.style.setProperty('--bg', f[1]); };

  /* ---------- movement */
  const ease = 'cubic-bezier(.2,.7,.3,1)';
  const hop = (c, h = .13, r = 0, ms = 380) => {
    if (calm) return;
    $('.in', c).animate([{ transform: 'none' }, { transform: `scale(${1 + h}) rotate(${r}deg)`, offset: .45 }, { transform: 'none' }], { duration: ms, easing: 'ease-in-out', composite: 'add' });
    $('.sh', c).animate([{ translate: '0 0', opacity: .42 }, { translate: `${h * 50}% ${h * 60}%`, opacity: .22, offset: .45 }, { translate: '0 0', opacity: .42 }], { duration: ms, easing: 'ease-in-out' });
  };
  const thap = (x, y) => {
    if (calm) return; const t = el('<div class="thap">थप!</div>'); air.append(t); t.style.left = x + 'px'; t.style.top = y + 'px';
    t.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(-22deg)' }, { transform: 'translate(-50%,-50%) scale(1.15) rotate(-12deg)', offset: .25 }, { transform: 'translate(-50%,-50%) scale(1) rotate(-12deg)', offset: .75, opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.1) rotate(-10deg)', opacity: 0 }], { duration: 760, easing: 'ease-out' }).onfinish = () => t.remove();
  };
  const at = (c) => { const a = c.getBoundingClientRect(), v = view.getBoundingClientRect(), k = v.width / W || 1; return { x: (a.left - v.left + a.width / 2) / k, y: (a.top - v.top + a.height / 2) / k, w: c.offsetWidth, h: c.offsetHeight }; };
  /* copies a chappal into the air layer and sends it off the screen */
  const send = (c, vx, vy, done) => {
    const p = at(c), f = make(c.dataset.s, c.dataset.t, c.dataset.d); f.style.setProperty('--w', p.w + 'px'); f.style.left = p.x - p.w / 2 + 'px'; f.style.top = p.y - p.h / 2 + 'px'; air.append(f);
    const l = Math.hypot(vx, vy) || 1, far = Math.max(W, H) * 1.35, dx = vx / l * far, dy = vy / l * far, turn = (vx < 0 ? -1 : 1) * 420, ms = calm ? 1 : 820;
    f.animate([{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) rotate(${turn}deg)` }], { duration: ms, easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'forwards' }).onfinish = () => { f.remove(); done && done(); };
    $('.in', f).animate([{ transform: 'rotateX(0) scale(1)' }, { transform: 'rotateX(360deg) scale(1.45)', offset: .5 }, { transform: 'rotateX(760deg) scale(1.2)' }], { duration: ms });
    $('.sh', f).animate([{ translate: '0 0', opacity: .42 }, { translate: '40% 60%', opacity: 0 }], { duration: ms * .6, fill: 'forwards' });
  };
  /* a chappal falls out of the air, turns over once and slaps the floor */
  const drop = (c, land) => {
    if (calm) { land(); return; }
    const ms = 520, mir = c.dataset.d === 'L' ? 'scaleX(-1) ' : '';
    $('.in', c).animate([{ transform: mir + 'scale(2.3) rotateX(-380deg) rotate(40deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: mir + 'scale(1) rotateX(0deg) rotate(0deg)', offset: .82 }, { transform: mir + 'scale(1.035)', offset: .9 }, { transform: mir + 'scale(1)' }], { duration: ms, easing: 'cubic-bezier(.45,0,.85,.6)' });
    $('.sh', c).animate([{ translate: '60% 70%', opacity: 0, scale: 1.6 }, { translate: '0 0', opacity: .42, scale: 1 }], { duration: ms * .82, easing: 'ease-in' });
    setTimeout(land, ms * .8);
  };
  /* drag to throw, tap to kick */
  const throwable = (c, kicked, tapped) => {
    let s = null;
    c.addEventListener('pointerdown', (e) => { s = { x: e.clientX, y: e.clientY, t: performance.now(), px: e.clientX, py: e.clientY, pt: performance.now(), vx: 0, vy: 0, far: false }; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', (e) => {
      if (!s) return; const n = performance.now(), dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (!s.far && Math.hypot(dx, dy) > 8) { s.far = true; c.classList.add('drag'); }
      if (s.far) { c.style.transform = `translate(${dx}px,${dy}px) rotate(${dx * .08}deg) scale(1.06)`; const k = Math.max(8, n - s.pt); s.vx = .6 * s.vx + .4 * (e.clientX - s.px) / k; s.vy = .6 * s.vy + .4 * (e.clientY - s.py) / k; s.px = e.clientX; s.py = e.clientY; s.pt = n; }
    });
    const up = (e) => {
      if (!s) return; const q = s, dx = e.clientX - q.x, dy = e.clientY - q.y; s = null; c.classList.remove('drag');
      if (!q.far) { if (e.type === 'pointerup') (tapped || kicked)(0, -1); return; }
      if (e.type === 'pointerup' && (Math.hypot(q.vx, q.vy) > .35 || Math.hypot(dx, dy) > c.offsetWidth * .55)) { kicked(Math.hypot(q.vx, q.vy) > .2 ? q.vx : dx, Math.hypot(q.vx, q.vy) > .2 ? q.vy : dy); c.style.transform = ''; } else { c.animate([{ transform: c.style.transform }, { transform: 'none' }], { duration: 260, easing: ease }); c.style.transform = ''; }
    };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  };
  const go = (y) => scroll.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });

  /* ---------- the shop */
  const me = { lost: 'R', os: 'baraat', ot: 'pink', s: 'haldi', t: 'pink', size: 8 };
  const CM = ['24.5', '25.3', '26.2', '27.0', '27.9', '28.7', '29.6', '30.4'], flip = (d) => (d === 'L' ? 'R' : 'L'), side = (d) => (d === 'L' ? 'left' : 'right');
  let yours, ours, busy = false;
  const say = () => {
    $('[data-need]').textContent = side(me.lost); $('[data-name]').textContent = me.s[0].toUpperCase() + me.s.slice(1); $('[data-line]').textContent = LINE[me.s];
    $('[data-uk]').textContent = 'UK ' + me.size; $('[data-cm]').textContent = CM[me.size - 4] + ' cm, heel to toe'; $('[data-add]').textContent = `Add one ${side(me.lost)}`;
    $$('[data-straps] button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === me.t));
  };
  const seat = () => {
    $$('[data-slot]').forEach((s) => { s.innerHTML = ''; });
    yours = make(me.os, me.ot, flip(me.lost)); yours.classList.add('grey'); $('.pen', yours).textContent = 'mine'; yours.setAttribute('role', 'button'); yours.tabIndex = 0; yours.setAttribute('aria-label', 'The one you still have. Press to change its colour.');
    $(`[data-slot=${flip(me.lost)}]`).append(yours);
    const next = () => { me.os = SO[(SO.indexOf(me.os) + 1) % 6]; me.ot = OWN[me.os]; hop(yours, .1, -4); setTimeout(() => dress(yours, me.os, me.ot), calm ? 0 : 150); };
    yours.onclick = next; yours.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } };
    ours = make(me.s, me.t, me.lost); $(`[data-slot=${me.lost}]`).append(ours);
    throwable(ours, (x, y) => kick(x, y), () => kick(me.lost === 'L' ? -1 : 1, -.5)); say();
  };
  const land = () => {
    const p = at(ours), from = SH.now; ripple(SH, p.x, scroll.scrollTop - SH.top + p.y, me.s, from); paint(SH); thap(p.x + (me.lost === 'R' ? 1 : -1) * p.w * .2, p.y - p.h * .36); if (yours) hop(yours, .07, me.lost === 'R' ? -2 : 2, 300);
  };
  const kick = (x, y) => {
    if (busy) return; busy = true; send(ours, x, y); ours.style.visibility = 'hidden';
    me.s = SO[(SO.indexOf(me.s) + 1) % 6]; me.t = OWN[me.s];
    setTimeout(() => { dress(ours, me.s, me.t); ours.style.visibility = ''; say(); drop(ours, () => { land(); busy = false; }); }, calm ? 0 : 300);
  };
  $('[data-kick]').onclick = () => kick(me.lost === 'L' ? -1 : 1, -.5);
  $('[data-straps]').innerHTML = $('[data-newstraps]').innerHTML = ST.map((k) => `<button data-k="${k}" style="--k:${KC[k]}" aria-label="${k} strap" aria-pressed="false"></button>`).join('');
  const snap = (c, k) => { dress(c, c.dataset.s, k); if (!calm) $('.st', c).animate([{ transform: 'translateY(-60%) scale(1.5)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .7 }, { transform: 'scale(.95)', offset: .84 }, { transform: 'none' }], { duration: 330, easing: 'ease-in' }); };
  $('[data-straps]').onclick = (e) => { const k = e.target.dataset.k; if (k) { me.t = k; snap(ours, k); say(); } };
  $$('[data-size]').forEach((b) => { b.onclick = () => { const o = me.size; me.size = Math.max(4, Math.min(11, me.size + +b.dataset.size)); say(); if (o !== me.size) for (const c of [yours, ours]) c.animate([{ scale: 1 }, { scale: me.size > o ? 1.07 : .93 }, { scale: 1 }], { duration: 280, easing: ease }); }; });
  const inBag = { L: 0, R: 0, strap: 0 }, note = $('.note');
  const tally = () => {
    const { L, R, strap } = inBag, m = L + R; $('[data-n]').textContent = m + strap;
    const joke = !m && !strap ? 'Nothing here. Both feet must be fine.' : !m ? 'Just the strap. Good.' : L === R ? (L === 1 ? 'One of each. Some people call this a pair.' : L + ' of each. Some people call these pairs.') : m === 1 ? `One ${L ? 'left' : 'right'}. Just what you needed.` : !L || !R ? `${m} ${L ? 'lefts' : 'rights'}. Are you sure? It is fine if you are.` : `${L} left, ${R} right. We will not ask.`;
    note.innerHTML = `<strong>${joke}</strong>` + (m + strap ? `Rs ${m * 120 + strap * 30}, and ${m > 2 ? 'free delivery' : 'Rs 50 for delivery. Free from three chappals'}.` : '');
  };
  tally();
  $('.basket').onclick = () => { note.hidden = !note.hidden; $('.basket').setAttribute('aria-expanded', !note.hidden); };
  scroll.addEventListener('scroll', () => { if (!note.hidden) { note.hidden = true; $('.basket').setAttribute('aria-expanded', false); } });
  const shut = () => { note.hidden = true; $('.basket').setAttribute('aria-expanded', false); };
  view.addEventListener('pointerdown', (e) => { if (!e.target.closest('.basket,.note')) shut(); }); view.addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
  const bag = (c, n = 1, d = c.dataset.d) => {
    const p = at(c), b = at($('.basket')), f = make(c.dataset.s, c.dataset.t, d); f.style.setProperty('--w', p.w + 'px'); f.style.left = p.x - p.w / 2 + 'px'; f.style.top = p.y - p.h / 2 + 'px'; air.append(f);
    f.animate([{ transform: 'none' }, { transform: `translate(${(b.x - p.x) * .5}px,${(b.y - p.y) * .9}px) scale(.7) rotate(-90deg)`, offset: .55 }, { transform: `translate(${b.x - p.x}px,${b.y - p.y}px) scale(.08) rotate(-300deg)` }], { duration: calm ? 1 : 720, easing: 'ease-in-out' }).onfinish = () => { f.remove(); inBag[d] += n; tally(); if (!calm) $('.basket').animate([{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], { duration: 260 }); };
  };
  $('[data-add]').onclick = () => bag(ours);

  /* ---------- first screen: kick the one you lost */
  const heroes = { L: $('[data-hero=L]'), R: $('[data-hero=R]') }, holes = {};
  for (const d of ['L', 'R']) { holes[d] = $('.hole', heroes[d].parentElement); if (d === 'L') holes[d].style.transform = 'scaleX(-1)'; }
  let gone = false;
  const lose = (d, x, y) => {
    if (gone) return; gone = true; const c = heroes[d], k = heroes[flip(d)], p = at(c); send(c, x, y); c.style.visibility = 'hidden'; holes[d].classList.add('on');
    ripple(S[0], p.x, scroll.scrollTop + p.y, 'x'); setTimeout(() => hop(k, .1, d === 'L' ? 5 : -5, 420), 420); setTimeout(() => hop(k, .1, d === 'L' ? -4 : 4, 420), 900);
    me.lost = d; me.os = k.dataset.s; me.ot = k.dataset.t; me.s = d === 'R' ? 'haldi' : 'tamatar'; me.t = d === 'R' ? 'pink' : 'white'; const again = SH.seen; if (!again) SH.now = 'dark'; seat(); if (!again) paintShop(); ours.style.visibility = 'hidden'; busy = false; SH.seen = true;
    setTimeout(() => { SH.seen = false; go(SH.top - (lg ? Math.max(0, (H - SH.n * T) / 2) : 0)); }, calm ? 0 : 1250);
    setTimeout(() => { c.style.visibility = ''; holes[d].classList.remove('on'); gone = false; }, 4200);
  };
  const paintShop = () => { const k = SH.now; SH.now = me.s; paint(SH); SH.now = k; };
  throwable(heroes.L, (x, y) => lose('L', x, y), () => lose('L', -1, -.35)); throwable(heroes.R, (x, y) => lose('R', x, y), () => lose('R', 1, -.35));
  $$('[data-lose]').forEach((b) => { b.onclick = (e) => { lose(b.dataset.lose, b.dataset.lose === 'L' ? -1 : 1, -.35); if (!e.detail) setTimeout(() => $('[data-kick]').focus({ preventScroll: true }), calm ? 50 : 2300); }; });
  let beat = 0; const idle = setInterval(() => { if (!gone && scroll.scrollTop < H * .5 && !$('.ch.drag')) hop(heroes[beat++ % 2 ? 'R' : 'L'], .05, beat % 2 ? 2.5 : -2.5, 460); }, 900);

  /* ---------- feet: two chappals take turns */
  const walk = (a, b, dx, dy, n, ms, done) => {
    if (calm) { done && done(); return; }
    [a, b].forEach((c, i) => {
      const kf = []; for (let k = 0; k <= n; k++) { const m = Math.max(0, (k + (i ? 0 : .0)) / n); kf.push({ transform: `translate(${dx * m}px,${dy * m}px)` }); }
      const fr = [{ transform: 'translate(0,0) scale(1)', offset: 0 }];
      for (let k = 0; k < n; k++) { const t0 = (k + (i ? .5 : 0)) / (n + .5), t1 = (k + (i ? 1 : .5)) / (n + .5), p = (q) => `translate(${dx * q / n}px,${dy * q / n}px)`; fr.push({ transform: p(k) + ' scale(1)', offset: t0 }, { transform: p(k + .5) + ' scale(1.14)', offset: (t0 + t1) / 2 }, { transform: p(k + 1) + ' scale(1)', offset: t1 }); }
      fr.push({ transform: `translate(${dx}px,${dy}px) scale(1)`, offset: 1 });
      const an = c.animate(fr, { duration: ms, fill: 'forwards' }); if (i) an.onfinish = () => done && done();
    });
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
  const scene = {
    async gate(s) {
      const box = $('.crowd', s.e); box.innerHTML = ''; const P = lg ? [[-3, -2.1], [0, -2.1], [3, -2.1], [-3, .05], [3, .05], [-3, 2.2], [0, 2.2], [3, 2.2], [0, .05]] : [[-1.25, -1.6], [0, -1.6], [1.25, -1.6], [-1.25, 1.55], [0, 1.55], [1.25, 1.55], [-1.25, 0], [1.25, 0], [0, 0]].slice(0, 9);
      const look = [['kauwa', 'black'], ['tamatar', 'white'], ['pudina', 'yellow'], ['purani', 'blue'], ['haldi', 'black'], ['kauwa', 'white'], ['purani', 'pink'], ['tamatar', 'black'], ['baraat', 'pink']];
      const g = lg ? .46 : .3, ps = P.map(([x, y], i) => ['L', 'R'].map((d) => { const c = make(...look[i], d); c.style.transform = ''; c.style.left = `calc(50% + ${(x + (d === 'L' ? -g : g)) * T}px)`; c.style.top = `calc(50% + ${y * T}px)`; box.append(c); return c; }));
      await wait(900);
      const ord = lg ? [4, 1, 6, 0, 7, 2, 5] : [1, 0, 2, 7, 5, 4, 3], rest = lg ? 3 : 6;
      for (const i of ord) { const up = !lg || P[i][1] <= 0 || i === ord[0]; walk(...ps[i], !lg && i === 4 ? T * 1.25 : 0, (up ? -1 : 1) * (s.n * T), 7, 2300); await wait(420); }
      await wait(1100); const last = ps[8], thief = ps[rest], t = me.lost === 'L' ? 0 : 1, h = 1 - t; /* the last person leaves in one of theirs and one of yours */
      if (calm) { ps.flat().forEach((c) => c.remove()); box.append(last[h], thief[t]); return; }
      last[t].animate([{ transform: 'none' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 380, iterations: 2 }); await wait(800);
      walk(thief[h], last[t], 0, -s.n * T, 7, 2600); await wait(2700); hop(last[h], .1, 5); await wait(450); hop(last[h], .1, -5);
    },
    async dog(s) {
      const box = $('.play', s.e); box.innerHTML = ''; const a = make('kauwa', 'yellow', 'L'), b = make('kauwa', 'yellow', 'R'), g = (lg ? .95 : .78) * T; a.style.left = `calc(50% - ${g}px)`; b.style.left = `calc(50% + ${g}px)`; box.append(a, b); const L = me.lost === 'L', out = L ? a : b, left = L ? b : a, m = L ? -g : g; out.style.zIndex = 3;
      const w = box.offsetWidth, h = box.offsetHeight, paw = (x, y, r) => { const p = el(`<svg class="paw" viewBox="0 0 40 40" style="--paw:#fff3df;left:${x}px;top:${y}px;transform:translate(-50%,-50%) rotate(${r}deg)"><ellipse cx="20" cy="27" rx="10" ry="8.5"/><ellipse cx="7" cy="17" rx="4.4" ry="5.8"/><ellipse cx="15" cy="9" rx="4.4" ry="6"/><ellipse cx="25.500" cy="9" rx="4.400" ry="6"/><ellipse cx="33.500" cy="17" rx="4.400" ry="5.800"/></svg>`); box.append(p); p.animate([{ opacity: 0, scale: 1.5 }, { opacity: .95, scale: 1 }], { duration: 140, fill: 'forwards' }); };
      const bez = (q, P) => { const i = 1 - q; return [0, 1].map((k) => i * i * P[0][k] + 2 * i * q * P[1][k] + q * q * P[2][k]); };
      const trail = async (P, n, gap, skip = 0) => { for (let i = skip; i < n; i++) { const [x, y] = bez(i / (n - 1), P), [x2, y2] = bez(Math.min(1, i / (n - 1) + .02), P), an = Math.atan2(y2 - y, x2 - x), o = (i % 2 ? 1 : -1) * T * .17; paw(x - Math.sin(an) * o, y + Math.cos(an) * o, an * 57.3 + 90); await wait(gap); } };
      await wait(600); await trail([[w * .02, h * .96], [w * .1, h * .1], [w * .5 + (L ? -g * 1.3 : -g * .2), h * .13]], lg ? 13 : 11, 150);
      if (calm) { out.remove(); return; }
      await wait(250); const sh = out.animate([{ transform: 'rotate(-9deg)' }, { transform: 'rotate(9deg)' }], { duration: 90, iterations: 9, direction: 'alternate' }); await wait(820); sh.cancel();
      out.animate([{ transform: 'none' }, { transform: `translate(${w * .25}px,${-h * .22}px) rotate(50deg)`, offset: .4 }, { transform: `translate(${w * .95 + g - m}px,${-h * .5}px) rotate(80deg)` }], { duration: 1500, easing: 'ease-in', fill: 'forwards' });
      await wait(260); trail([[w * .5 + g, h * .35], [w * .75, h * .2], [w * 1.02, h * .02]], 7, 130); await wait(1300); hop(left, .1, 5); await wait(440); hop(left, .1, -5);
    },
    async sea(s) {
      const box = $('.play', s.e); box.innerHTML = ''; const a = make('haldi', 'blue', 'L'), b = make('haldi', 'blue', 'R'), g = (lg ? .95 : .78) * T; a.style.left = `calc(50% - ${g}px)`; b.style.left = `calc(50% + ${g}px)`; const L = me.lost === 'L', out = L ? a : b, left = L ? b : a; left.style.top = lg ? '48%' : '40%'; out.style.top = lg ? '58%' : '50%'; a.style.rotate = '-7deg'; b.style.rotate = '9deg'; box.append(a, b);
      if (calm) { out.remove(); return; }
      const roll = (to, ms, ez) => new Promise((r) => { const f = wave.reach, t0 = performance.now(); const k = (n) => { const p = Math.min(1, (n - t0) / ms); wave.reach = f + (to - f) * ez(p); p < 1 ? requestAnimationFrame(k) : r(); }; requestAnimationFrame(k); });
      const soft = (p) => 1 - (1 - p) ** 3, io = (p) => p * p * (3 - 2 * p);
      await wait(700); await roll(.28, 1300, soft); await roll(.02, 1300, io);
      const bob = (c, k) => c.animate([{ transform: 'none' }, { transform: `translate(${k * 6}px,-16px) rotate(${k * 6}deg)` }, { transform: `translate(${-k * 4}px,-6px) rotate(${-k * 4}deg)` }, { transform: 'none' }], { duration: 2600, easing: 'ease-in-out' });
      setTimeout(() => { bob(left, 1); }, 900); roll(lg ? .56 : .74, 1700, soft); await wait(1150);
      out.animate([{ transform: 'none' }, { transform: 'translate(10px,-34px) rotate(16deg)', offset: .22 }, { transform: `translate(${T * .7}px,${s.n * T * .35}px) rotate(70deg)`, offset: .6 }, { transform: `translate(${T * .2}px,${s.n * T}px) rotate(130deg)` }], { duration: 3600, easing: 'ease-in-out', fill: 'forwards' });
      await wait(650); await roll(.03, 2600, io); hop(left, .1, 5); await wait(450); hop(left, .1, -5);
    },
    async strap(s) {
      const box = $('.play', s.e); box.innerHTML = ''; const c = make('tamatar', 'white', 'R'); box.append(c); const st = $('.st', c), txt = $('[data-strapsay]'), dots = $('[data-newstraps]'), btn = $('[data-addstrap]'); let broke = false, p0 = null;
      dots.hidden = true; dots.style.display = 'none'; btn.hidden = true; txt.textContent = 'Go on, pull it.';
      c.style.touchAction = 'pan-y'; c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-label', 'Pull the strap');
      const tug = calm ? null : st.animate([{ transform: 'none' }, { transform: 'scale(1.05,1.03)' }, { transform: 'none' }], { duration: 1300, iterations: Infinity });
      const pop = (dx, dy) => {
        if (broke) return; broke = true; tug && tug.cancel(); const a = st.cloneNode(); a.style.cssText = 'transform:none'; $('.up', c).append(a); st.style.visibility = 'hidden'; const l = Math.hypot(dx, dy) || 1;
        a.animate([{ transform: `translate(${dx * .6}px,${dy * .6}px) scale(1.1)` }, { transform: `translate(${dx / l * W}px,${dy / l * H - 200}px) rotate(500deg) scale(1.3)` }], { duration: calm ? 1 : 800, easing: 'cubic-bezier(.2,.5,.6,1)' }).onfinish = () => a.remove();
        st.style.transform = ''; hop(c, .08, 6, 300); txt.textContent = 'Then you have not lost anything. Keep the chappal. Pick a strap and it goes in with water and a push.'; dots.hidden = false; dots.style.display = '';
      };
      c.onpointerdown = (e) => { if (broke) return; p0 = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); tug && tug.pause(); };
      c.onpointermove = (e) => { if (!p0 || broke) return; const dx = e.clientX - p0[0], dy = e.clientY - p0[1], l = Math.hypot(dx, dy); st.style.transformOrigin = '45% 42%'; st.style.transform = `translate(${dx * .3}px,${dy * .3}px) scale(${1 + l / 900},${1 + l / 420})`; if (l > c.offsetWidth * .42) { p0 = null; pop(dx, dy); } };
      c.onpointerup = (e) => { if (!p0) return; const l = Math.hypot(e.clientX - p0[0], e.clientY - p0[1]); p0 = null; if (l < 8) pop(60, -160); else { st.style.transform = ''; tug && tug.play(); } };
      c.onpointercancel = () => { p0 = null; if (!broke) { st.style.transform = ''; tug && tug.play(); } };
      c.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pop(60, -160); } };
      dots.onclick = (e) => { const k = e.target.dataset.k; if (!k) return; st.style.visibility = ''; snap(c, k); $$('button', dots).forEach((b) => b.setAttribute('aria-pressed', b === e.target)); btn.hidden = false; const p = at(c); setTimeout(() => ripple(s, p.x, scroll.scrollTop - s.top + p.y, 'x'), 230); };
      btn.onclick = () => { inBag.strap++; tally(); $('.basket').animate([{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], { duration: 260 }); };
    },
    async end(s) {
      const box = $('.mat', s.e); box.innerHTML = ''; const a = make('baraat', 'pink', 'L'), b = make('haldi', 'yellow', 'R'), g = (lg ? .95 : .78) * T; a.style.left = `calc(50% - ${g}px)`; b.style.left = `calc(50% + ${g}px)`; box.append(a, b); if (calm) return;
      const d = -s.n * T; for (const c of [a, b]) c.style.top = `calc(50% - ${d}px)`; await wait(200); walk(a, b, 0, d, 6, 2400); await wait(4600);
      const q = at(b); b.style.top = '50%'; b.getAnimations().forEach((x) => x.cancel()); b.animate([{ transform: 'none' }, { transform: `translate(${T * .15}px,0) rotate(6deg)`, offset: .2 }, { transform: `translate(${T * .15}px,0) rotate(6deg)`, offset: .45 }, { transform: `translate(${W}px,${-T}px) rotate(24deg)` }], { duration: 2200, easing: 'ease-in', fill: 'forwards' });
    },
  };
  $$('[data-to]').forEach((b) => { b.onclick = () => go(SH.top); });
  $('[data-two]').onclick = () => { const c = $('[data-scene=dog] .ch'); bag(c, 2, me.lost); };

  /* ---------- all six */
  SO.forEach((n, i) => {
    const d = i % 2 ? 'R' : 'L', r = 3 + Math.floor(i / 2) * 4, c = (i % 2) * 2 + 1, k = i * 2 + 1;
    const a = el(`<div class="g it" style="--p:${r}/${c}/${r + 3}/${c + 2};--d:3/${k}/7/${k + 2}"></div>`), ch = make(n, OWN[n], d); a.append(ch);
    const b = el(`<div class="g lab" data-plain="${n}" style="--p:${r + 3}/${c}/${r + 4}/${c + 2};--d:7/${k}/8/${k + 2};color:${F[n][4]}"><div><b>${n[0].toUpperCase() + n.slice(1)}</b><i>Rs&nbsp;120</i></div><div class="lr"><button aria-label="Add one left ${n}">Left</button><button aria-label="Add one right ${n}">Right</button></div></div>`);
    AL.e.append(a, b); const lr = $$('button', b);
    [['L', lr[0]], ['R', lr[1]]].forEach(([q, x]) => { x.onclick = () => { ch.dataset.d = q; hop(ch, .1, q === 'L' ? -6 : 6); bag(ch); }; });
    ch.addEventListener('pointerenter', () => hop(ch, .09, i % 2 ? 5 : -5)); ch.onclick = () => hop(ch, .12, i % 2 ? 7 : -7);
  });

  /* ---------- run */
  const enter = (s) => {
    s.seen = true; s.e.classList.remove('shut'); const e = s.e, k = e.dataset.scene || (e.classList.contains('end') ? 'end' : '');
    if (s === SH) { ours.style.visibility = ''; drop(ours, land); return; }
    if (s.i) ripple(s, X + N * T * (s.i % 2 ? .2 : .8), lg ? s.n * T * .4 : Math.min(s.n * T * .3, H * .3), 'x', 'dark');
    if (k) scene[k](s);
  };
  seat(); layout(); SH.now = 'dark'; paintShop(); ours.style.visibility = 'hidden';
  for (const s of S) if (s.i && s !== SH) { s.e.classList.add('shut'); s.hit = { x: 0, y: 0, t: Infinity, from: 'dark', to: 'x' }; }
  let last = -1, raf = 0, dead = false;
  const tick = (now) => {
    if (dead) return; raf = requestAnimationFrame(tick); if (view.clientWidth !== W || view.clientHeight !== H) layout(); if (!W) return;
    const t = scroll.scrollTop; for (const s of S) if (!s.seen && s.top < t + H * .62 && s.top + s.n * T > t + H * .2) enter(s);
    /* scenes play again when you come back to them */
    for (const s of S) if (s.seen && s.i && s !== SH && (s.top > t + H * 1.6 || s.top + s.n * T < t - H * .6) && s.e.dataset.scene && s.e.dataset.scene !== 'strap') s.seen = false;
    if (dirty || t !== last) { last = t; dirty = draw(now); }
  };
  const face0 = SH.now; const fd = face; /* before the first landing the shop floor is bare */
  F.dark = ['plain', '#7a1636', '#000', '#000', '#fff']; HI.dark = ' ';
  const fonts = document.fonts ? Promise.all(['400 40px Modak', '400 40px Shrikhand'].map((f) => document.fonts.load(f, 'हल्दी Lost').catch(() => 0))) : Promise.resolve();
  fonts.then(() => { words.clear(); dirty = true; });
  raf = requestAnimationFrame(tick);
  return () => { dead = true; cancelAnimationFrame(raf); clearInterval(idle); };
}

startDoosri(document.querySelector(".view"),{"sole-baraat": "a/sole-baraat.webp", "sole-haldi": "a/sole-haldi.webp", "sole-kauwa": "a/sole-kauwa.webp", "sole-pudina": "a/sole-pudina.webp", "sole-purani": "a/sole-purani.webp", "sole-tamatar": "a/sole-tamatar.webp", "strap-black": "a/strap-black.webp", "strap-blue": "a/strap-blue.webp", "strap-pink": "a/strap-pink.webp", "strap-white": "a/strap-white.webp", "strap-yellow": "a/strap-yellow.webp", "under-baraat": "a/under-baraat.webp", "under-haldi": "a/under-haldi.webp", "under-kauwa": "a/under-kauwa.webp", "under-pudina": "a/under-pudina.webp", "under-purani": "a/under-purani.webp", "under-tamatar": "a/under-tamatar.webp"});
