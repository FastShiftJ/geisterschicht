/* Geisterschicht: gemalte Bilder. Jede Funktion malt mit v = 0 das Original, mit v = 1, 2 … eine Veränderung. */
(() => {
  'use strict';
  const K = GS.kit, P = GS.art = {};
  const grad = (g, x0, y0, x1, y1, ...st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };
  const rad = (g, x, y, r, ...st) => { const q = g.createRadialGradient(x, y, 0, x, y, r); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };
  const ell = (g, x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); };
  const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => i ? (q.length > 2 ? g.bezierCurveTo(...q) : g.lineTo(...q)) : g.moveTo(...q)); g.closePath(); g.fill(); };
  /* Pinselduktus und Firnis */
  const varnish = (g, w, h, seed = 1, tint = 'rgba(120,80,30,.16)') => {
    const r = K.rng(seed);
    for (let i = 0; i < 500; i++) { g.globalAlpha = .035; g.strokeStyle = r() > .5 ? '#fff2d0' : '#000'; g.lineWidth = 1 + r() * 4; const x = r() * w, y = r() * h, a = r() * 6.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = tint; g.fillRect(0, 0, w, h);
    const q = g.createRadialGradient(w / 2, h * .45, w * .25, w / 2, h / 2, h * .75); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  };

  /* Brustbild. turn -1 (links) … 1 (rechts); eyes: offen, zu, leer; gone: Person fehlt */
  const portrait = (g, w, h, o) => {
    g.fillStyle = rad(g, w * .5, h * .4, h * .7, o.bg || '#5b4a30', o.bg2 || '#17110a'); g.fillRect(0, 0, w, h);
    if (o.curtain) { g.fillStyle = grad(g, 0, 0, w * .4, 0, o.curtain, '#120604'); g.beginPath(); g.moveTo(0, 0); g.lineTo(w * .42, 0); g.bezierCurveTo(w * .3, h * .3, w * .12, h * .4, w * .1, h); g.lineTo(0, h); g.fill(); for (let i = 1; i < 5; i++) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * .09 * i, 0); g.quadraticCurveTo(w * .06 * i, h * .4, w * .025 * i, h); g.stroke(); } }
    if (o.gone) { if (o.chair) { const c = '#3a2212'; poly(g, c, [w * .24, h], [w * .24, h * .42], [w * .3, h * .3, w * .7, h * .3, w * .76, h * .42], [w * .76, h]); poly(g, '#5e1c1c', [w * .31, h], [w * .31, h * .47], [w * .36, h * .37, w * .64, h * .37, w * .69, h * .47], [w * .69, h]); } return; }
    const t = o.turn || 0, cx = w * .5 + t * w * .015, cy = h * .37, rx = w * .165, ry = h * .165, coat = o.coat || '#1c1a1c', skin = o.skin || '#d3a57c', sh = o.shade || '#7a4c30', hair = o.hair || '#2a1a10';
    if (o.hairBack) poly(g, hair, [cx - rx * 1.25, cy - ry * .2], [cx - rx * 1.5, cy + ry * 1.3, cx - rx * 1.4, cy + ry * 2, cx - rx * 1.2, cy + ry * 2.3], [cx + rx * 1.2, cy + ry * 2.3], [cx + rx * 1.4, cy + ry * 2, cx + rx * 1.5, cy + ry * 1.3, cx + rx * 1.25, cy - ry * .2]);
    /* Schultern */
    poly(g, grad(g, 0, h * .5, w, h, o.coat2 || '#4a4038', coat, '#080606'), [w * .06, h], [w * .08, h * .74, w * .26, h * .66, cx - w * .1, h * .6], [cx + w * .1, h * .6], [w * .76, h * .66, w * .92, h * .74, w * .95, h]);
    poly(g, sh, [cx - w * .075, cy + ry * .5], [cx - w * .085, h * .62], [cx, h * .68], [cx + w * .085, h * .62], [cx + w * .075, cy + ry * .5]);
    if (o.collar === 'ruff') { for (let i = 0; i < 15; i++) { const a = Math.PI * (i / 14); ell(g, cx - Math.cos(a) * w * .2, h * .575 + Math.sin(a) * h * .065, w * .034, h * .03, i % 2 ? '#e9e2cf' : '#bfb6a0'); } ell(g, cx, h * .565, w * .17, h * .038, '#d8d0bb'); }
    if (o.collar === 'white') { poly(g, '#e2dac6', [cx - w * .09, h * .585], [cx - w * .17, h * .72], [cx, h * .67], [cx + w * .17, h * .72], [cx + w * .09, h * .585], [cx, h * .65]); }
    if (o.chain) { g.strokeStyle = '#c79a4a'; g.lineWidth = w * .016; g.setLineDash([w * .02, w * .008]); g.beginPath(); g.arc(cx, h * .56, w * .27, .55, Math.PI - .55); g.stroke(); g.setLineDash([]); ell(g, cx, h * .775, w * .035, w * .035, '#d9ae5b'); }
    /* Kopf */
    ell(g, cx, cy - ry * .12, rx * 1.12, ry * 1.12, hair);
    ell(g, cx + t * rx * .16, cy, rx, ry, grad(g, cx - rx, 0, cx + rx, 0, t > .3 ? sh : skin, skin, t > .3 ? skin : sh));
    if (o.hairTop !== false) { g.save(); g.beginPath(); g.ellipse(cx + t * rx * .16, cy, rx * 1.06, ry * 1.06, 0, 0, 7); g.clip(); ell(g, cx - t * rx * .35, cy - ry * 1.02, rx * 1.25, ry * .55, hair); if (Math.abs(t) > .3) ell(g, cx - Math.sign(t) * rx * 1.05, cy - ry * .1, rx * .62, ry * 1.2, hair); g.restore(); }
    if (Math.abs(t) > .3) ell(g, cx - Math.sign(t) * rx * .55, cy + ry * .08, rx * .11, ry * .16, sh);
    const ex = cx + t * rx * .55, sp = rx * (.42 - Math.abs(t) * .12), ey = cy - ry * .05, er = rx * .17;
    for (const s of [-1, 1]) {
      const x = ex + s * sp, k = (Math.abs(t) > .3 && s * Math.sign(t) > 0) ? .7 : 1;
      if (o.eyes === 'leer') { ell(g, x, ey, er * 1.35 * k, er * 1.35, '#050303'); continue; }
      ell(g, x, ey - er * .1, er * 1.35 * k, er * 1.05, 'rgba(60,30,18,.55)');
      if (o.eyes === 'zu') { g.strokeStyle = '#2a150c'; g.lineWidth = er * .35; g.beginPath(); g.arc(x, ey - er * .4, er * k, .35, Math.PI - .35); g.stroke(); }
      else { ell(g, x, ey, er * 1.05 * k, er * .62, '#e9dfcb'); ell(g, x + (o.gaze ?? t) * er * .5, ey, er * .52, er * .58, '#160c08'); ell(g, x + (o.gaze ?? t) * er * .5 - er * .15, ey - er * .18, er * .14, er * .14, '#fff'); }
      g.strokeStyle = hair; g.lineWidth = er * .5; g.beginPath(); g.moveTo(x - er * 1.2 * k, ey - er * 1.25); g.quadraticCurveTo(x, ey - er * 1.9, x + er * 1.2 * k, ey - er * 1.25); g.stroke();
    }
    const nx = ex + t * rx * .25; g.strokeStyle = sh; g.lineWidth = rx * .075; g.beginPath(); g.moveTo(ex + t * rx * .05, ey); g.lineTo(nx + (t >= 0 ? 1 : -1) * rx * .1, cy + ry * .3); g.lineTo(nx - (t >= 0 ? 1 : -1) * rx * .06, cy + ry * .34); g.stroke();
    if (o.beard) { ell(g, ex, cy + ry * .78, rx * .72, ry * .55, hair); ell(g, ex, cy + ry * .42, rx * .42, ry * .1, hair); ell(g, ex, cy + ry * 1.12, rx * .42, ry * .42, hair); }
    const my = cy + ry * .56; g.strokeStyle = o.lip || '#7d2d25'; g.lineWidth = rx * .1; g.beginPath();
    if (o.mouth === 'grins') { g.fillStyle = '#1a0605'; g.moveTo(ex - rx * .55, my - ry * .1); g.quadraticCurveTo(ex, my + ry * .55, ex + rx * .55, my - ry * .1); g.quadraticCurveTo(ex, my + ry * .12, ex - rx * .55, my - ry * .1); g.fill(); g.strokeStyle = '#e8dcc0'; g.lineWidth = rx * .09; g.beginPath(); g.moveTo(ex - rx * .4, my + ry * .05); g.quadraticCurveTo(ex, my + ry * .28, ex + rx * .4, my + ry * .05); g.stroke(); }
    else { g.moveTo(ex - rx * .26, my); g.quadraticCurveTo(ex, my + (o.mouth === 'froh' ? ry * .12 : -ry * .02), ex + rx * .26, my); g.stroke(); }
    if (o.hat) { ell(g, cx, cy - ry * .78, rx * 1.75, ry * .22, '#0d0a09'); poly(g, '#14100e', [cx - rx * .95, cy - ry * .8], [cx - rx * .9, cy - ry * 1.7], [cx + rx * .9, cy - ry * 1.7], [cx + rx * .95, cy - ry * .8]); ell(g, cx, cy - ry * 1.7, rx * .9, ry * .14, '#221a16'); }
    if (o.after) o.after(g, cx, cy, rx, ry);
  };

  GS.malen = { grad, rad, ell, poly, varnish, portrait };
  P.gruender = (g, w, h, v) => { portrait(g, w, h, { bg: '#6a5a3a', turn: v === 1 ? .85 : -.85, gone: v === 2, chair: true, beard: true, hair: '#8c8476', coat: '#15161c', coat2: '#3b3e48', collar: 'white', chain: true }); varnish(g, w, h, 1); };
  P.dame = (g, w, h, v) => { portrait(g, w, h, { bg: '#3f4a38', curtain: '#4d1a18', turn: v ? -.9 : .9, eyes: 'offen', hair: '#5a2d14', hairBack: true, coat: '#1d3b3a', coat2: '#4a7a70', collar: 'ruff', skin: '#e6c4a0', shade: '#a87552', mouth: 'froh' }); varnish(g, w, h, 2); };
  P.kaufmann = (g, w, h, v) => { portrait(g, w, h, { bg: '#5a3d26', turn: v ? 0 : -.5, eyes: v ? 'leer' : 'offen', skin: v ? '#ddd8c8' : '#d3a57c', shade: v ? '#8f8b7d' : '#7a4c30', hat: true, hair: '#1f130c', beard: true, coat: '#201311', coat2: '#5b3327', collar: 'white', mouth: 'x' }); varnish(g, w, h, 3); };
  P.maedchen = (g, w, h, v) => { portrait(g, w, h, { bg: '#4a5560', gone: v === 1, chair: true, turn: 0, gaze: 0, hair: '#c39a58', hairBack: true, coat: '#6e7f8e', coat2: '#b9c6cd', skin: '#ecd0b2', shade: '#b98c68', mouth: 'froh', after: (q, cx, cy, rx, ry) => ell(q, cx + rx * .8, cy - ry * .85, rx * .3, rx * .2, '#a33a2e', .5) }); varnish(g, w, h, 4, 'rgba(120,80,30,.1)'); };
  P.pierrot = (g, w, h, v) => {
    portrait(g, w, h, { bg: '#2f4650', turn: 0, gaze: 0, hairTop: false, hair: '#0e0d0f', coat: v ? '#0c0c10' : '#b9b4a6', coat2: v ? '#26222a' : '#efe9da', collar: 'ruff', skin: '#efe8d8', shade: '#a7a296', eyes: v ? 'leer' : 'offen', mouth: v ? 'grins' : 'x', lip: '#6e2018', after: (q, cx, cy, rx, ry) => {
      ell(q, cx, cy - ry * .86, rx * 1.08, ry * .42, '#0e0d0f'); q.fillStyle = '#1b2430'; if (!v) { q.beginPath(); q.ellipse(cx - rx * .45, cy + ry * .28, rx * .07, ry * .13, 0, 0, 7); q.fill(); }
      for (let i = 0; i < 2; i++) ell(q, w * .5, h * (.76 + i * .13), w * .035, w * .035, v ? '#e2dac6' : '#15151a');
    } }); varnish(g, w, h, 5, 'rgba(120,80,30,.08)');
  };
  P.selbst = (g, w, h, v) => {
    portrait(g, w, h, { bg: '#7b7460', bg2: '#4c4636', turn: .5, coat: '#5a5a4a', coat2: '#8a8a70', hair: '#6b4a2a', skin: '#d8b08a', collar: 'white' });
    if (v) { g.save(); for (let i = 0; i < 60; i++) { const a = i * .55, r = w * .19 * (1 - i / 80); g.strokeStyle = i % 3 ? '#e3c3a0' : '#4a3020'; g.globalAlpha = .85; g.lineWidth = w * .04; g.beginPath(); g.ellipse(w * .51, h * .37, r, r * 1.2, .3, a, a + 1.3); g.stroke(); } g.restore(); }
    varnish(g, w, h, 6, 'rgba(120,80,30,.05)');
  };

  P.landschaft = (g, w, h, v) => {
    g.fillStyle = grad(g, 0, 0, 0, h, '#1c2f3c', '#4e6a6c', '#b39a6a', '#4a4a30'); g.fillRect(0, 0, w, h);
    ell(g, w * .74, h * .22, h * .19, h * .19, 'rgba(240,226,180,.16)'); ell(g, w * .74, h * .22, h * .085, h * .085, '#f0e2b4');
    const r = K.rng(5); for (let i = 0; i < 22; i++) ell(g, r() * w, h * (.1 + r() * .32), w * (.05 + r() * .08), h * .02, 'rgba(210,200,170,.14)');
    poly(g, '#3d5250', [0, h * .55], [w * .2, h * .36, w * .3, h * .5, w * .5, h * .5], [w * .7, h * .42, w * .8, h * .42, w, h * .56], [w, h], [0, h]);
    poly(g, '#27382c', [0, h * .7], [w * .25, h * .5, w * .55, h * .62, w, h * .66], [w, h], [0, h]);
    poly(g, '#8b7a52', [w * .42, h], [w * .46, h * .8, w * .35, h * .74, w * .36, h * .62], [w * .39, h * .62], [w * .41, h * .74, w * .56, h * .8, w * .62, h]);
    poly(g, '#1c1a1a', [w * .27, h * .63], [w * .27, h * .44], [w * .355, h * .33], [w * .44, h * .44], [w * .44, h * .63]); g.fillRect(w * .39, h * .32, w * .025, h * .1);
    const lit = v === 1; for (const [x, y] of [[.295, .47], [.375, .47], [.295, .55]]) { if (lit) ell(g, w * (x + .017), h * (y + .025), w * .05, w * .05, 'rgba(255,170,60,.35)'); g.fillStyle = lit ? '#ffcf6a' : '#0b0a0c'; g.fillRect(w * x, h * y, w * .036, h * .052); }
    for (const [x, s] of [[.08, 1.2], [.16, .85], [.9, 1.5], [.8, .9]]) { g.fillStyle = '#15100a'; g.fillRect(w * x - 3, h * (.72 - .25 * s), 7, h * .28 * s); for (let i = 0; i < 9; i++) ell(g, w * x + (r() - .5) * w * .08 * s, h * (.72 - .27 * s) + (r() - .5) * h * .16 * s, w * .035 * s, h * .05 * s, i % 2 ? '#1b2a1d' : '#263a27'); }
    if (lit) { g.fillStyle = '#050505'; ell(g, w * .47, h * .7, w * .012, h * .03, '#050505'); poly(g, '#050505', [w * .447, h * .93], [w * .455, h * .74], [w * .485, h * .74], [w * .497, h * .93]); }
    varnish(g, w, h, 7);
  };
  P.seestueck = (g, w, h, v) => {
    g.fillStyle = grad(g, 0, 0, 0, h * .6, '#1d262e', '#454c4a', '#8a744e'); g.fillRect(0, 0, w, h);
    const r = K.rng(9); for (let i = 0; i < 26; i++) ell(g, r() * w, r() * h * .4, w * (.06 + r() * .12), h * (.02 + r() * .05), i % 2 ? 'rgba(20,26,32,.28)' : 'rgba(220,205,170,.14)');
    g.fillStyle = grad(g, 0, h * .56, 0, h, '#5d7070', '#1a2c32', '#0a1418'); g.fillRect(0, h * .56, w, h);
    if (!v) {
      poly(g, '#1a120c', [w * .33, h * .56], [w * .37, h * .68], [w * .62, h * .68], [w * .7, h * .53], [w * .63, h * .57]);
      g.strokeStyle = '#1a120c'; g.lineWidth = w * .009; for (const x of [.41, .5, .59]) { g.beginPath(); g.moveTo(w * x, h * .6); g.lineTo(w * x, h * (x === .5 ? .14 : .2)); g.stroke(); }
      for (const [x, y, s] of [[.41, .24, .8], [.41, .4, 1], [.5, .18, .9], [.5, .35, 1.15], [.59, .25, .8], [.59, .41, 1]]) poly(g, grad(g, w * (x - .05), 0, w * (x + .06), 0, '#fdf3d4', '#d2bd8c'), [w * (x - .045 * s), h * y], [w * (x + .045 * s), h * y], [w * (x + .075 * s), h * (y + .06), w * (x + .07 * s), h * (y + .1), w * (x + .05 * s), h * (y + .145 * s)], [w * (x - .04 * s), h * (y + .145 * s)]);
    } else { g.strokeStyle = '#1a120c'; g.lineWidth = w * .012; g.beginPath(); g.moveTo(w * .5, h * .72); g.lineTo(w * .55, h * .5); g.moveTo(w * .515, h * .57); g.lineTo(w * .575, h * .6); g.stroke(); }
    for (let i = 0; i < 70; i++) { const y = h * (.58 + r() * .42), l = w * .04 * (.4 + (y / h - .55) * 3); g.strokeStyle = i % 3 ? 'rgba(200,215,200,.25)' : 'rgba(5,15,20,.4)'; g.lineWidth = 2; const x = r() * w; g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x, y - 7, x + l, y); g.stroke(); }
    varnish(g, w, h, 10);
  };
  P.stillleben = (g, w, h, v) => {
    g.fillStyle = grad(g, 0, 0, w, h, '#3a2c1c', '#120c08'); g.fillRect(0, 0, w, h); g.fillStyle = grad(g, 0, h * .66, 0, h, '#6d4a2a', '#24140a'); g.fillRect(0, h * .66, w, h);
    const lit = !!v; if (lit) ell(g, w * .76, h * .24, w * .4, w * .4, rad(g, w * .76, h * .24, w * .4, 'rgba(255,180,80,.65)', 'rgba(255,150,50,0)'));
    g.fillStyle = '#e8dcc0'; g.fillRect(w * .735, h * .32, w * .05, h * .32); ell(g, w * .76, h * .66, w * .1, h * .025, '#b48a40'); g.fillStyle = '#b48a40'; g.fillRect(w * .73, h * .6, w * .06, h * .05);
    if (lit) { ell(g, w * .76, h * .25, w * .024, h * .06, '#ffcf6a'); ell(g, w * .76, h * .265, w * .012, h * .035, '#fff6dc'); } else { g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .76, h * .32); g.lineTo(w * .763, h * .29); g.stroke(); }
    ell(g, w * .35, h * .73, w * .25, h * .1, '#5e6e70'); ell(g, w * .35, h * .69, w * .25, h * .05, '#93a4a4');
    if (!v) for (const [x, y, c] of [[.22, .62, '#8a2a1c'], [.34, .58, '#a83c22'], [.46, .62, '#7a8a34'], [.29, .54, '#b5822c'], [.41, .53, '#93301e']]) { ell(g, w * x, h * y, w * .075, h * .065, c); ell(g, w * x - w * .02, h * y - h * .018, w * .024, h * .016, 'rgba(255,240,210,.4)'); }
    else { ell(g, w * .34, h * .56, w * .13, h * .11, '#d8caa8'); g.fillStyle = '#d8caa8'; g.fillRect(w * .275, h * .62, w * .13, h * .055); ell(g, w * .29, h * .565, w * .035, h * .034, '#0c0806'); ell(g, w * .385, h * .565, w * .035, h * .034, '#0c0806'); ell(g, w * .338, h * .615, w * .012, h * .018, '#0c0806'); for (let i = 0; i < 6; i++) { g.fillStyle = '#4a3a26'; g.fillRect(w * (.285 + i * .02), h * .645, 2, h * .03); } }
    varnish(g, w, h, 11);
  };
  P.papyrus = (g, w, h, v) => {
    g.fillStyle = '#c9a869'; g.fillRect(0, 0, w, h); const r = K.rng(3);
    for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${i % 2 ? '90,60,20' : '250,225,160'},.1)`; g.fillRect(0, r() * h, w, 1 + r() * 2); g.fillRect(r() * w, 0, 1 + r(), h); }
    g.fillStyle = '#7a2f1c'; g.fillRect(0, h * .06, w, h * .025); g.fillRect(0, h * .9, w, h * .025); g.fillStyle = '#1f4e52'; g.fillRect(0, h * .1, w, h * .015); g.fillRect(0, h * .87, w, h * .015);
    const man = (x, dir, kind) => {
      g.save(); g.translate(w * x, h * .85); g.scale(dir * h / 200, h / 200); const sk = kind === 1 ? '#1c1714' : '#8a3f22';
      g.fillStyle = sk; g.fillRect(-9, -56, 7, 54); g.save(); g.rotate(-.16); g.fillRect(4, -56, 7, 55); g.restore(); g.fillRect(-9, -4, 15, 4); g.fillRect(13, -4, 14, 4);
      poly(g, '#efe3c2', [-12, -84], [10, -84], [17, -44], [-14, -44]); poly(g, sk, [-18, -118], [18, -118], [10, -82], [-11, -82]); poly(g, '#1f5a5e', [-15, -119], [15, -119], [8, -108], [-8, -108]);
      g.strokeStyle = sk; g.lineWidth = 6; g.beginPath(); g.moveTo(15, -114); g.lineTo(26, -96); g.lineTo(38, -108); g.moveTo(-15, -114); g.lineTo(-20, -92); g.lineTo(-12, -72); g.stroke();
      g.strokeStyle = '#4a2f16'; g.lineWidth = 3; g.beginPath(); g.moveTo(38, -146); g.lineTo(38, 0); g.stroke();
      if (kind === 1) { ell(g, 0, -130, 10, 11, sk); poly(g, sk, [4, -136], [26, -126], [26, -122], [2, -122]); poly(g, sk, [-8, -136], [-6, -160], [2, -138]); }
      else { ell(g, 1, -131, 10, 12, sk); poly(g, '#14100e', [-13, -114], [-13, -146, 8, -150, 10, -138], [-1, -134], [-2, -114]); poly(g, sk, [10, -134], [15, -127], [9, -125]); if (kind === 2) poly(g, '#d2b050', [-8, -144], [-6, -172], [6, -172], [9, -143]); }
      ell(g, 4, -132, 2.6, 1.6, '#fff'); g.restore();
    };
    man(.14, 1, 0); man(.38, v ? -1 : 1, 1); man(.62, v ? -1 : 1, 0); man(.86, v ? 1 : -1, 2);
    g.fillStyle = '#3a2410'; for (let i = 0; i < 26; i++) { const x = w * (.03 + (i % 13) * .074), y = h * (.15 + (i / 13 | 0) * .055), k = i * 7 % 5; if (k === 0) g.fillRect(x, y, 12, 4); else if (k === 1) ell(g, x + 5, y + 3, 5, 3, '#3a2410'); else if (k === 2) poly(g, '#3a2410', [x, y + 7], [x + 5, y - 2], [x + 10, y + 7]); else if (k === 3) { g.fillRect(x + 4, y - 2, 3, 10); g.fillRect(x, y, 11, 2.5); } else { g.fillRect(x, y - 2, 3, 10); g.fillRect(x + 6, y - 2, 3, 10); } }
    K.grunge(g, w, h, .45);
  };
  P.auge = (g, w, h, v) => {
    g.fillStyle = '#a4804a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,35,12,.7)'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24);
    const c = '#2a1708', x = w * .5, y = h * .46; g.lineCap = 'round'; g.strokeStyle = c; g.lineWidth = h * .05; g.beginPath(); g.moveTo(w * .16, h * .24); g.quadraticCurveTo(x, h * .06, w * .84, h * .24); g.stroke();
    if (v) { g.beginPath(); g.moveTo(w * .16, y); g.quadraticCurveTo(x, h * .68, w * .84, y); g.stroke(); g.lineWidth = h * .022; for (let i = 0; i < 6; i++) { const t = .22 + i * .11; g.beginPath(); g.moveTo(w * t, h * .53); g.lineTo(w * (t - .02), h * .63); g.stroke(); } }
    else { poly(g, '#e6d5a8', [w * .16, y], [w * .35, h * .24, w * .65, h * .24, w * .84, y], [w * .65, h * .64, w * .35, h * .64, w * .16, y]); g.beginPath(); g.moveTo(w * .16, y); g.quadraticCurveTo(x, h * .18, w * .84, y); g.quadraticCurveTo(x, h * .7, w * .16, y); g.stroke(); ell(g, x, h * .44, h * .13, h * .13, '#1f5a5e'); ell(g, x, h * .44, h * .07, h * .07, '#0c0806'); }
    g.strokeStyle = c; g.lineWidth = h * .045; g.beginPath(); g.moveTo(w * .42, h * .64); g.lineTo(w * .4, h * .86); g.moveTo(w * .56, h * .64); g.quadraticCurveTo(w * .6, h * .9, w * .78, h * .84); g.quadraticCurveTo(w * .86, h * .74, w * .76, h * .72); g.stroke();
    K.grunge(g, w, h, .6);
  };
  P.falter = (g, w, h, v) => {
    g.fillStyle = '#d9cfb4'; g.fillRect(0, 0, w, h); const cols = ['#b5622a', '#3b6a7a', '#c79a3a', '#6d3a52', '#2f5a48', '#8c8a7a'];
    const moth = (x, y, s, c) => { g.save(); g.translate(x, y); g.scale(s, s); for (const d of [-1, 1]) { ell(g, d * 17, -9, 17, 12, c, d * -.5); ell(g, d * 12, 11, 11, 10, c, d * .5); ell(g, d * 20, -10, 5, 5, 'rgba(20,12,6,.75)'); ell(g, d * 12, 12, 3.5, 3.5, 'rgba(250,235,200,.6)'); } ell(g, 0, 0, 3, 15, '#1b120c'); g.restore(); };
    if (v === 1) { moth(w * .5, h * .5, w / 62, '#4a3a2c'); for (const d of [-1, 1]) { ell(g, w * (.5 + d * .29), h * .37, w * .075, w * .075, '#e8d8a8'); ell(g, w * (.5 + d * .29), h * .37, w * .04, w * .04, '#0c0806'); } }
    else for (let i = 0; i < 12; i++) { const x = w * (.17 + (i % 4) * .22), y = h * (.2 + (i / 4 | 0) * .3); moth(x, y, w / 230, cols[(i * 5 + 1) % 6]); g.fillStyle = '#6d6350'; g.fillRect(x - w * .05, y + h * .1, w * .1, 3); }
    K.grunge(g, w, h, .3);
  };
  P.expedition = (g, w, h, v) => {
    g.fillStyle = grad(g, 0, 0, 0, h, '#c9b48c', '#a48c62', '#6d5636'); g.fillRect(0, 0, w, h); poly(g, '#8d7650', [0, h * .55], [w * .2, h * .3], [w * .42, h * .52], [w * .7, h * .34], [w, h * .56], [w, h], [0, h]); poly(g, '#5a4528', [w * .02, h * .8], [w * .17, h * .3], [w * .33, h * .8]);
    [[.2, .92], [.36, 1], [.5, .9], [.64, 1.03], [.8, .94]].forEach(([x, s], i) => {
      if (v === 1 && i === 2) return;
      const X = w * x, Y = h * .93, H = h * .72 * s; poly(g, i % 2 ? '#3a2a18' : '#4d3a22', [X - w * .066, Y], [X - w * .072, Y - H * .74], [X + w * .072, Y - H * .74], [X + w * .066, Y]); ell(g, X, Y - H * .86, w * .032, h * .06, '#d8bf94');
      ell(g, X, Y - H * .92, w * .058, h * .018, '#241709'); ell(g, X, Y - H * .95, w * .034, h * .035, '#241709'); ell(g, X - w * .012, Y - H * .86, w * .006, w * .006, '#1a0f06'); ell(g, X + w * .012, Y - H * .86, w * .006, w * .006, '#1a0f06');
    });
    g.strokeStyle = '#e6d8b8'; g.lineWidth = w * .05; g.strokeRect(0, 0, w, h); K.grunge(g, w, h, .5);
  };
  P.plakat = (g, w, h, v) => {
    g.fillStyle = '#1d4a48'; g.fillRect(0, 0, w, h); ell(g, w * .5, h * .42, w * .42, w * .42, '#e27a2c');
    const mc = v ? '#10100f' : '#e9dcb8', ec = v ? '#ffe9b0' : '#142e2d';
    poly(g, mc, [w * .27, h * .2], [w * .38, h * .1, w * .62, h * .1, w * .73, h * .2], [w * .75, h * .5, w * .64, h * .66, w * .5, h * .7], [w * .36, h * .66, w * .25, h * .5, w * .27, h * .2]);
    for (const q of [-1, 1]) ell(g, w * (.5 + q * .11), h * .35, w * .075, w * .045, ec, q * (v ? .55 : .25));
    if (v) { g.strokeStyle = ec; g.lineWidth = w * .035; g.beginPath(); g.moveTo(w * .35, h * .5); g.quadraticCurveTo(w * .5, h * .67, w * .65, h * .5); g.stroke(); } else { g.fillStyle = ec; g.fillRect(w * .42, h * .55, w * .16, h * .018); }
    poly(g, v ? '#2b2a27' : '#b9a67c', [w * .5, h * .32], [w * .55, h * .48], [w * .5, h * .49]);
    g.fillStyle = '#e9dcb8'; g.textAlign = 'center'; g.font = `700 ${w * .16}px "Barlow Semi Condensed", sans-serif`; g.fillText('MASKEN', w / 2, h * .85); g.font = `500 ${w * .07}px "Barlow Semi Condensed", sans-serif`; g.fillText('Sonderausstellung', w / 2, h * .93); K.grunge(g, w, h, .3);
  };
  P.studie = (g, w, h, v) => {
    g.fillStyle = '#c9bfa6'; g.fillRect(0, 0, w, h); const r = K.rng(12), s = (pts, lw = 5, a = .8) => { for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(28,22,20,${a})`; g.lineWidth = lw * (.5 + r() * .6); g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => { const x = p[0] * w + (r() - .5) * 5, y = p[1] * h + (r() - .5) * 5; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); } };
    ell(g, w * .55, h * .5, w * .26, h * .34, 'rgba(60,50,45,.2)');
    if (v === 2) { for (let i = 0; i < 5; i++) s([[.28 + i * .11, .93], [.32 + i * .11, .9]], 4, .5); K.grunge(g, w, h, .35); return; }
    const arm = v ? [[.4, .33], [.2, .24], [.24, .06]] : [[.4, .33], [.3, .47], [.36, .6]];
    ell(g, w * .5, h * .2, w * .075, h * .075, 'rgba(40,32,28,.3)'); s([[.43, .2], [.45, .13], [.5, .12], [.56, .13], [.575, .2], [.56, .26], [.5, .285], [.445, .26], [.43, .2]]); s([[.47, .28], [.46, .31], [.4, .33], [.42, .5], [.44, .58], [.4, .72], [.42, .92]]); s([[.54, .28], [.545, .31], [.61, .33], [.585, .5], [.57, .58], [.61, .72], [.58, .92]]); s([[.5, .6], [.5, .92]]); s(arm, v ? 21 : 8); s(v ? [[.61, .33], [.81, .24], [.77, .06]] : [[.61, .33], [.7, .47], [.63, .6]], v ? 21 : 8); s([[.44, .42], [.5, .45], [.57, .42]], 3, .5); s([[.5, .45], [.5, .56]], 3, .4);
    for (let i = 0; i < 26; i++) s([[.52 + r() * .06, .35 + i * .02], [.58 + r() * .02, .33 + i * .02]], 2, .25); K.grunge(g, w, h, .35);
  };
  P.karte = (g, w, h, v) => {
    g.fillStyle = '#b8a478'; g.fillRect(0, 0, w, h); const c = '#5c4a28';
    for (const [a, b, rx, ry, q] of [[.22, .34, .13, .2, .3], [.3, .68, .08, .19, -.2], [.55, .32, .1, .13, 0], [.55, .58, .1, .2, .1], [.74, .32, .18, .17, -.1], [.83, .7, .08, .08, 0]]) ell(g, w * a, h * b, w * rx, h * ry, '#8a7444', q);
    g.strokeStyle = 'rgba(60,45,20,.45)'; g.lineWidth = 1.5; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(w * i / 8, 0); g.lineTo(w * i / 8, h); g.moveTo(0, h * i / 8); g.lineTo(w, h * i / 8); g.stroke(); }
    g.lineWidth = 5; g.strokeStyle = c; g.setLineDash([12, 9]); g.beginPath(); g.moveTo(w * .56, h * .24); g.quadraticCurveTo(w * .4, h * .55, w * .3, h * .66); g.stroke(); g.setLineDash([]);
    if (v) { const e = (x, y, s) => { ell(g, x, y, w * .13 * s, h * .11 * s, '#efe2bd'); ell(g, x, y, w * .055 * s, w * .055 * s, '#120a05'); }; e(w * .28, h * .4, 1.1); e(w * .72, h * .4, 1.1); g.strokeStyle = '#120a05'; g.lineWidth = 9; g.beginPath(); g.moveTo(w * .25, h * .74); g.quadraticCurveTo(w * .5, h * .95, w * .75, h * .74); g.stroke(); }
    K.grunge(g, w, h, .5);
  };

  /* Gerahmtes Bild als Objekt, Rückseite bei z = 0. Liefert { obj, set(v) } */
  P.frame = (name, w, h, o = {}) => {
    const m = K.std(), px = 380, cw = Math.round(w >= h ? px * 1.25 : px), ch = Math.round(cw * h / w);
    const make = v => K.tex(cw, ch, (g, a, b) => P[name](g, a, b, v));
    const maps = [make(0), ...(o.variants || [1]).map(make)];
    const canvas = K.mesh(new THREE.PlaneGeometry(w, h), K.mat(0xffffff, { map: maps[0], roughness: .72, emissive: 0xffffff, emissiveMap: maps[0], emissiveIntensity: o.glow ?? .05 }), 0, 0, .035); canvas.castShadow = false;
    const g = K.group(canvas), f = o.frame || m.gold, t = o.t ?? .11;
    if (t) {
      const b = (W, H, x, y, d, mat) => { const q = K.box(W, H, d, mat, x, y - H / 2, d / 2); return q; };
      g.add(K.bake(K.group(b(w + t * 2, t, 0, h / 2 + t / 2, .08, f), b(w + t * 2, t, 0, -h / 2 - t / 2, .08, f), b(t, h, -w / 2 - t / 2, 0, .08, f), b(t, h, w / 2 + t / 2, 0, .08, f),
        b(w + t * .7, t * .3, 0, h / 2 + t * .2, .115, f), b(w + t * .7, t * .3, 0, -h / 2 - t * .2, .115, f), b(t * .3, h, -w / 2 - t * .2, 0, .115, f), b(t * .3, h, w / 2 + t * .2, 0, .115, f))));
    }
    return { obj: g, n: maps.length - 1, set(v) { canvas.material.map = canvas.material.emissiveMap = maps[v]; canvas.material.needsUpdate = true; } };
  };
})();
