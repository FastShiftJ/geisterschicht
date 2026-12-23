/* Geisterschicht: alle Geräusche entstehen im Browser, keine Tondateien. */
(() => {
  'use strict';
  const A = GS.audio = {};
  let ctx, out, wet, noiseBuf, hiss, hissF, drone, tense, amb = [], vol = .7, room = 0, next = 0, on = false;
  const R = (a, b) => a + Math.random() * (b - a), now = () => ctx.currentTime;

  const env = (g, t, peak, a, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const chain = (src, nodes, pan = 0, send = .5) => {
    let n = src; for (const x of nodes) { n.connect(x); n = x; }
    const p = ctx.createStereoPanner(); p.pan.value = pan; n.connect(p); p.connect(out); const s = ctx.createGain(); s.gain.value = send; p.connect(s); s.connect(wet);
  };
  const filt = (type, f, q = 1) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const noise = () => { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.loopStart = Math.random() * 2; return s; };
  const burst = (t, f, q, peak, a, d, pan, send, type = 'bandpass', f2) => { const s = noise(), b = filt(type, f, q), g = ctx.createGain(); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(g, t, peak, a, d); chain(s, [b, g], pan, send); s.start(t); s.stop(t + a + d + .05); };
  const tone = (t, f, peak, a, d, o = {}) => { const s = ctx.createOscillator(), g = ctx.createGain(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + a + d); env(g, t, peak, a, d); chain(s, o.lp ? [filt('lowpass', o.lp), g] : [g], o.pan || 0, o.send ?? .5); s.start(t); s.stop(t + a + d + .05); };

  /* ---------- leise Einzelgeräusche des Hauses ---------- */
  const S = {
    creak: (p, v = 1) => { const t = now(), n = 5 + Math.random() * 9 | 0; let x = t; for (let i = 0; i < n; i++) { x += R(.03, .1); burst(x, R(300, 620), 14, .1 * v, .004, R(.03, .09), p, .9); } },
    knock: (p, v = 1) => { let t = now(); const n = 2 + (Math.random() * 2 | 0); for (let i = 0; i < n; i++) { tone(t, 105, .17 * v, .003, .13, { to: 60, pan: p, send: 1 }); burst(t, 420, 3, .05 * v, .002, .04, p, 1); t += .32; } },
    steps: (p, v = 1) => { let t = now(); const n = 4 + (Math.random() * 4 | 0); for (let i = 0; i < n; i++) { const k = 1 - i / n * .6; burst(t, 170, 1.2, .16 * v * k, .006, .1, p + (i / n) * .5 * (p > 0 ? -1 : 1), 1, 'lowpass'); burst(t + .05, 1500, 2, .012 * v * k, .003, .05, p, 1); t += R(.58, .68); } },
    drip: (p, v = 1) => { const t = now(), f = R(900, 1500); tone(t, f, .05 * v, .002, .09, { to: f * 1.7, pan: p, send: 1.4 }); },
    door: (p, v = 1) => { const t = now(); burst(t, 260, 9, .06 * v, .3, .7, p, 1, 'bandpass', 420); tone(t + 1.1, 72, .22 * v, .004, .4, { to: 45, pan: p, send: 1.2 }); burst(t + 1.1, 240, 1, .12 * v, .003, .15, p, 1.2, 'lowpass'); },
    scrape: (p, v = 1) => { const t = now(); burst(t, 520, 2.4, .1 * v, .15, .75, p, .8, 'bandpass', 260); burst(t + .1, 130, 1.5, .13 * v, .1, .7, p, .8, 'lowpass'); },
    rustle: (p, v = 1) => { const t = now(); for (let i = 0; i < 3; i++) burst(t + i * .16, R(2200, 3600), 1.4, .028 * v, .05, .14, p, .6); },
    tick: (p, v = 1) => { const t = now(); burst(t, 2600, 6, .05 * v, .001, .03, p, .9); burst(t + .09, 1900, 6, .03 * v, .001, .03, p, .9); },
    breath: (p, v = 1) => { const t = now(); burst(t, 700, 1.6, .05 * v, .55, .7, p, .9, 'bandpass', 420); burst(t + 1.5, 520, 1.6, .035 * v, .5, .9, p, .9, 'bandpass', 300); },
    whisper: (p, v = 1) => { let t = now(); for (let i = 0; i < 7; i++) { burst(t, R(1500, 3200), 5, .022 * v, .03, R(.05, .14), p, 1.1); t += R(.09, .2); } },
    bones: (p, v = 1) => { let t = now(); for (let i = 0; i < 5; i++) { tone(t, R(700, 1300), .025 * v, .001, .05, { type: 'triangle', pan: p, send: .9 }); t += R(.05, .14); } },
    mouse: (p, v = 1) => { let t = now(); for (let i = 0; i < 12; i++) { burst(t, R(2800, 4200), 5, .016 * v, .001, .02, p + i * .04, .4); t += R(.04, .09); } },
    lift: (p, v = 1) => { const t = now(); tone(t, 988, .04 * v, .004, 1.1, { pan: p, send: 1 }); burst(t + .5, 200, 3, .06 * v, .2, 1.1, p, .8, 'bandpass', 150); },
    glass: (p, v = 1) => { const t = now(); for (const [d, f] of [[0, 2300], [.05, 3150], [.21, 2650]]) tone(t + d, f * R(.96, 1.04), .016 * v, .001, .28, { pan: p, send: 1 }); },
    steam: (p, v = 1) => { burst(now(), 3200, .7, .045 * v, .12, .9, p, .7, 'bandpass', 1800); },
    bubbles: (p, v = 1) => { let t = now(); for (let i = 0; i < 9; i++) { const f = R(280, 720); tone(t, f, .028 * v, .006, .06, { to: f * 1.8, pan: p, send: .7 }); t += R(.03, .13); } },
    song: (p, v = 1) => { const t = now(), f = R(120, 170); tone(t, f, .06 * v, .5, 1.5, { to: f * 1.6, pan: p, send: 1.6 }); tone(t + 1.6, f * 1.5, .04 * v, .4, 1.6, { to: f * .8, pan: p, send: 1.6 }); },
    chime: (p, v = 1) => { const t = now(); for (const [f, k] of [[392, 1], [784, .4], [1177, .22]]) tone(t, f, .05 * k * v, .004, 2.4 / (f / 392), { pan: p, send: 1.2 }); },
  };
  A.sounds = S;
  /* Raumklang: Rauschfilter [Frequenz, Güte, Pegel], Brummen [Frequenz, Pegel], Einzelgeräusche, Pause */
  const ORTE = {
   museum: [
    { n: [240, .7, .05], h: [55, .012], ev: ['creak', 'steps', 'door', 'tick'], gap: [7, 15], clock: true },
    { n: [420, .9, .055], h: [61, .008], ev: ['drip', 'drip', 'whisper', 'steps'], gap: [5, 13] },
    { n: [180, .8, .035], h: [100, .017], ev: ['creak', 'creak', 'steps', 'rustle'], gap: [6, 14] },
    { n: [300, 2.4, .1], h: [48, .02], ev: ['whisper', 'scrape', 'breath'], gap: [8, 17] },
    { n: [350, .8, .06], h: [52, .01], ev: ['bones', 'creak', 'knock'], gap: [6, 14] },
    { n: [150, .7, .05], h: [100, .026], ev: ['mouse', 'knock', 'drip', 'creak'], gap: [5, 12] },
   ],
   hotel: [
    { n: [230, .7, .05], h: [55, .012], ev: ['lift', 'steps', 'creak', 'chime'], gap: [7, 15], clock: true },
    { n: [160, .8, .04], h: [100, .012], ev: ['steps', 'door', 'creak', 'knock'], gap: [5, 12] },
    { n: [900, .4, .022], h: [50, .014], ev: ['creak', 'rustle', 'breath', 'tick'], gap: [6, 14] },
    { n: [260, .8, .045], h: [58, .01], ev: ['glass', 'creak', 'glass', 'steps'], gap: [5, 13] },
    { n: [190, .8, .035], h: [100, .028], ev: ['drip', 'glass', 'mouse', 'knock'], gap: [5, 12] },
    { n: [120, 1.2, .1], h: [50, .034], ev: ['drip', 'knock', 'scrape', 'steam'], gap: [5, 12] },
   ],
   aquarium: [
    { n: [320, .7, .05], h: [60, .014], ev: ['bubbles', 'steps', 'drip', 'door'], gap: [6, 14] },
    { n: [140, .9, .11], h: [44, .022], ev: ['bubbles', 'bubbles', 'song', 'drip'], gap: [5, 11] },
    { n: [420, 1.6, .06], h: [73, .012], ev: ['bubbles', 'whisper', 'song'], gap: [6, 14] },
    { n: [520, .5, .06], h: [52, .01], ev: ['drip', 'bubbles', 'bones', 'steps'], gap: [5, 12] },
    { n: [1600, .4, .05], h: [66, .008], ev: ['drip', 'rustle', 'drip', 'creak'], gap: [4, 10] },
    { n: [110, 1.4, .13], h: [50, .045], ev: ['steam', 'knock', 'scrape', 'bubbles'], gap: [4, 11] },
   ],
  };
  let ROOMS = ORTE.museum, quellen = [];

  A.start = () => {
    if (ctx) { ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ctx = new C(); const sr = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, sr * 4, sr); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    out = ctx.createGain(); out.gain.value = 0; const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; out.connect(comp); comp.connect(ctx.destination);
    const ir = ctx.createBuffer(2, sr * 2.8, sr); for (let c = 0; c < 2; c++) { const b = ir.getChannelData(c); for (let i = 0; i < b.length; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / b.length, 3.2); }
    const cv = ctx.createConvolver(); cv.buffer = ir; wet = ctx.createGain(); wet.gain.value = .55; wet.connect(cv); cv.connect(out);
    drone = ctx.createGain(); drone.gain.value = .5; drone.connect(out);
    for (const [f, g] of [[41.2, .11], [55.4, .05], [82.6, .02]]) { const o = ctx.createOscillator(), q = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); o.frequency.value = f; q.gain.value = g; l.frequency.value = R(.04, .11); lg.gain.value = g * .5; l.connect(lg); lg.connect(q.gain); o.connect(q); q.connect(drone); o.start(); l.start(); }
    tense = ctx.createGain(); tense.gain.value = 0; tense.connect(out); for (const f of [207.6, 219.8, 311.4]) { const o = ctx.createOscillator(), q = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; q.gain.value = .022; o.connect(q); q.connect(tense); o.start(); }
    const h = noise(); hissF = filt('highpass', 2600, .5); hiss = ctx.createGain(); hiss.gain.value = .006; h.connect(hissF); hissF.connect(hiss); hiss.connect(out); h.start();
    raumklang(); on = true; A.volume(vol); A.room(room); next = now() + 4;
  };
  const raumklang = () => {
    amb.forEach(g => { g.gain.setTargetAtTime(0, now(), .1); setTimeout(() => g.disconnect(), 700); }); quellen.forEach(s => s.stop(now() + .6)); quellen = [];
    amb = ROOMS.map(r => { const g = ctx.createGain(); g.gain.value = 0; g.connect(out); const s = noise(), b = filt('bandpass', r.n[0], r.n[1]), q = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); q.gain.value = r.n[2]; l.frequency.value = R(.05, .13); lg.gain.value = r.n[0] * .4; l.connect(lg); lg.connect(b.frequency); s.connect(b); b.connect(q); q.connect(g); const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = r.h[0]; og.gain.value = r.h[1]; const lp = filt('lowpass', 320); o.connect(lp); lp.connect(og); og.connect(g); s.start(); o.start(); l.start(); quellen.push(s, o, l); return g; });
  };
  A.place = ort => { if (ROOMS === ORTE[ort]) return; ROOMS = ORTE[ort]; if (on) { raumklang(); A.room(room); } };
  A.volume = v => { vol = v; if (on) out.gain.setTargetAtTime(v * v * 1.5, now(), .08); };
  A.room = i => { room = i; if (on) amb.forEach((g, k) => g.gain.setTargetAtTime(k === i ? 1 : 0, now(), .18)); };
  /* Störungen, Strom, Licht, Wanderer */
  let tot = false, summ;
  A.leer = q => { if (on && q !== tot) { tot = q; hiss.gain.setTargetAtTime(q ? .05 : .006, now(), .06); } };
  A.strom = an => { if (!on) return; const t = now(); if (an) { tone(t, 48, .16, .3, 1.2, { to: 100, send: .5 }); A.click(); drone.gain.setTargetAtTime(.5, t, .5); } else { tone(t, 100, .2, .01, 1.6, { type: 'sawtooth', to: 26, lp: 500, send: .6 }); burst(t, 900, .8, .18, .002, .12, 0, .6); drone.gain.setTargetAtTime(.15, t, .3); } };
  A.schalter = () => { if (!on) return; const t = now(); burst(t, 700, 2, .22, .001, .05, 0, .3); tone(t, 140, .12, .002, .09, { to: 80, send: .3 }); };
  A.licht = an => { if (!on) return; burst(now(), an ? 2600 : 1700, 3, .1, .001, .03, 0, .1); if (an && !summ) { const o = ctx.createOscillator(), g = ctx.createGain(), l = filt('lowpass', 900); o.type = 'sawtooth'; o.frequency.value = 120; g.gain.value = 0; g.gain.setTargetAtTime(.022, now(), .1); o.connect(l); l.connect(g); g.connect(out); o.start(); summ = { o, g }; } else if (!an && summ) { summ.g.gain.setTargetAtTime(0, now(), .05); summ.o.stop(now() + .4); summ = null; } };
  A.geist = nah => { if (!on) return; const t = now(), v = nah ? 1 : .35, p = R(-.6, .6); for (const f of [233, 247, 370]) tone(t, f, .03 * v, .8, 1.8, { to: f * .94, pan: p, send: 1.6 }); if (nah) S.breath(p, .9); else S.steps(p, .5); };
  A.vertrieben = () => { if (!on) return; const t = now(); for (const f of [740, 932, 1108]) tone(t, f, .04, .02, 1.4, { to: f * .4, send: 1.4 }); burst(t, 2400, .8, .09, .05, 1.1, 0, 1, 'bandpass', 300); };
  A.hush = q => { if (!ctx) return; if (q) ctx.suspend(); else ctx.resume(); };
  A.tension = k => { if (on) { tense.gain.setTargetAtTime([0, .06, .22, .6, .8][Math.min(4, k)], now(), 1.6); drone.gain.setTargetAtTime(.5 + k * .14, now(), 1.6); } };

  let lastSec = -1;
  A.step = () => {
    if (!on || ctx.state !== 'running') return; const r = ROOMS[room], t = now();
    if (r.clock && (t | 0) !== lastSec) { lastSec = t | 0; burst(t, lastSec % 2 ? 1750 : 2150, 7, .022, .001, .03, -.1, .9); }
    if (t > next) { next = t + R(...r.gap); S[r.ev[Math.random() * r.ev.length | 0]](R(-.8, .8), R(.5, .95)); }
  };
  /* Leiser Hinweis auf eine Veränderung irgendwo im Haus */
  A.hint = (typ, near) => { if (on) S[{ dreh: 'scrape', bild: 'rustle', weg: 'tick', gestalt: 'breath' }[typ]](R(-.9, .9), near ? .9 : .6); };
  A.click = () => { if (!on) return; const t = now(); burst(t, 1900, 2, .1, .001, .02, 0, .05); burst(t + .02, 3400, .6, .05, .01, .2, 0, .05, 'highpass'); };
  A.tap = () => { if (on) burst(now(), 2400, 4, .06, .001, .02, 0, .05); };
  A.send = () => { if (!on) return; const t = now(); tone(t, 1180, .035, .004, .07, { type: 'square', lp: 2400, send: .1 }); tone(t + .11, 1480, .03, .004, .07, { type: 'square', lp: 2400, send: .1 }); burst(t + .2, 1700, 1, .03, .02, .5, 0, .1); };
  A.ok = () => { if (!on) return; const t = now(); burst(t, 1700, 1, .03, .01, .15, 0, .1); tone(t + .05, 587, .05, .006, .28, { send: .5 }); tone(t + .19, 880, .05, .006, .5, { send: .5 }); };
  A.nope = () => { if (!on) return; const t = now(); burst(t, 1700, 1, .03, .01, .15, 0, .1); tone(t + .05, 196, .08, .008, .22, { type: 'triangle', send: .3 }); tone(t + .29, 165, .08, .008, .4, { type: 'triangle', send: .3 }); };
  A.warn = () => { if (!on) return; const t = now(); for (let i = 0; i < 2; i++) for (let k = 0; k < 7; k++) tone(t + i * .95 + k * .062, k % 2 ? 1320 : 1050, .035, .003, .05, { type: 'triangle', send: .4 }); };
  A.hour = n => { if (!on) return; const t = now(); for (let i = 0; i < n; i++) for (const [f, k] of [[196, 1], [392, .5], [587, .22], [830, .1]]) tone(t + i * 1.5, f, .055 * k, .005, 2.6, { pan: -.3, send: 1.4 }); };
  A.win = () => { if (!on) return; const t = now(); A.tension(0); [220, 277.2, 329.6, 440, 554.4].forEach((f, i) => tone(t + i * .22, f, .045, .5, 3.6, { send: 1 })); for (let i = 0; i < 14; i++) { const x = t + 1.4 + R(0, 4.5), f = R(2400, 3900); tone(x, f, .018, .01, .09, { to: f * R(.8, 1.3), pan: R(-.8, .8), send: .7 }); tone(x + .12, f * 1.1, .014, .01, .07, { to: f, pan: R(-.8, .8), send: .7 }); } };
  A.lose = hard => { if (!on) return; const t = now(); tone(t, 110, .13, .05, 3, { to: 32, send: 1 }); burst(t, 900, .7, hard ? .16 : .05, .05, 2.4, 0, .8, 'lowpass', 90); };
  A.scare = () => { if (!on) return; const t = now(); for (const f of [466, 494, 659, 698, 1245]) tone(t, f, .085, .004, .75, { type: 'sawtooth', to: f * .82, lp: 3600, send: .9 }); burst(t, 1500, .6, .3, .003, .55, 0, .8); tone(t, 62, .4, .004, .7, { to: 34, send: .5 }); };
})();
