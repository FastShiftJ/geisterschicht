/* Geisterschicht: Ablauf einer Nacht, Meldungen, Anzeige und Bedienung. */
{
  'use strict';
  const $ = id => document.getElementById(id), C = GS.cam, A = GS.audio, B = document.body;
  const NIGHT = 360;          /* Sekunden: eine Spielminute je Sekunde, 0 bis 6 Uhr */
  const LIMIT = 4;            /* so viele offene Veränderungen beenden die Nacht */
  const CHECK = 3, BLOCKED = 8;
  const REBOOT = 5, FUSES = 4, POWER = 3;      /* Kamera neu starten, Sicherungen, Hochfahren */
  const LAMP = 7, CHARGE = 22, BANISH = 2.2, STARE = 7; /* Licht: Dauer, Ladezeit, Zeit zum Vertreiben; so lange darf man den Wanderer ohne Licht ansehen */
  const LEVELS = { /* Felder wie in story.js */
    ruhig: { name: 'Ruhig', erste: 34, von: 35, bis: 24, frist: 28, archiv: 5, text: 'Nur Veränderungen, keine Störungen.' },
    normal: { name: 'Normal', erste: 28, von: 29, bis: 19, frist: 22, archiv: 4, kam: [80, 120], strom: [130, 180], geist: [80, 19, 55], text: 'Mit Störungen, Stromausfall und Wanderer.' },
    unruhig: { name: 'Unruhig', erste: 20, von: 21, bis: 13, frist: 15, archiv: 2, kam: [55, 85], strom: [90, 130], geist: [45, 14, 38], text: 'Alles auf einmal, und schnell.' },
  };
  const ENDLESS = { erste: 26, von: 28, bis: 28, frist: 14, archiv: 4, kam: [70, 110], strom: [150, 210], geist: [130, 17, 45] };
  const O = GS.orte, N = GS.naechte, TOTAL = Object.values(O).reduce((a, o) => a + o.zahl, 0);
  const cfg = q => q.modus === 'story' ? N[q.nacht - 1].cfg : q.modus === 'endlos' ? ENDLESS : LEVELS[q.stufe];
  const TYPES = [
    { id: 'dreh', name: 'Figur gedreht', key: 'd', svg: '<circle cx="12" cy="6" r="2.6"/><path d="M8.5 16c0-4 1-6 3.500-6s3.500 2 3.500 6M4 16c-1.600 2.600 2.600 5 8 5s9.600-2.400 8-5M20 16l1.200 2.900M20 16l-3 .9"/>' },
    { id: 'bild', name: 'Bild verändert', key: 'b', svg: '<path d="M4 4h16v16H4zM7.500 12c2-3.200 7-3.200 9 0-2 3.200-7 3.200-9 0z"/><circle cx="12" cy="12" r="1.200"/>' },
    { id: 'weg', name: 'Gegenstand fehlt', key: 'f', svg: '<path stroke-dasharray="3 2.600" d="M9 4h6l-1 4c4 3 4 9 1 12H9c-3-3-3-9 1-12z"/>' },
    { id: 'gestalt', name: 'Gestalt erschienen', key: 'g', svg: '<ellipse cx="12" cy="6.200" rx="2.900" ry="3.700" fill="currentColor"/><path fill="currentColor" d="M6 21.500c-.4-6.500 1.600-9.800 6-9.800s6.400 3.300 6 9.800z"/>' },
  ];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Einstellungen (nur in diesem Browser) ---------- */
  const store = { v: { laut: 70, schreck: !calm, stufe: 'normal', best: {}, modus: 'story', ort: 'museum', offen: 1, buch: {}, endlos: {}, vertrieben: 0 }, load() { try { Object.assign(this.v, JSON.parse(localStorage.getItem('geisterschicht') || '{}')); } catch (e) { /* ohne Speicher spielbar */ } }, save() { try { localStorage.setItem('geisterschicht', JSON.stringify(this.v)); } catch (e) { /* egal */ } } };
  store.load(); if (!LEVELS[store.v.stufe]) store.v.stufe = 'normal'; for (const k of ['best', 'buch', 'endlos']) if (!store.v[k] || typeof store.v[k] !== 'object') store.v[k] = {};
  for (const k of Object.keys(LEVELS)) if (store.v.best[k]) { store.v.best['museum-' + k] = store.v.best['museum-' + k] || store.v.best[k]; delete store.v.best[k]; } /* Bestwerte der ersten Fassung */
  if (!O[store.v.ort]) store.v.ort = 'museum'; if (!['story', 'frei', 'endlos'].includes(store.v.modus)) store.v.modus = 'story'; store.v.offen = Math.min(6, Math.max(1, store.v.offen | 0));

  let phase = 'laden', cam = 0, n = null, clock = 0, titleNext = 0, titleChange = null, pickRoom = 0, pickType = null, dawnTo = 0, endTimer = 0, funkUntil = 0, mute = false;
  let ort = 'museum', NAMES = O.museum.raeume, bereit = false, nachtWahl = Math.min(5, store.v.offen), kapitelNr = 1;
  const changes = () => GS.rooms.flatMap(r => r.changes), byId = id => changes().find(c => c.id === id);
  const time = t => { const m = Math.floor(t % NIGHT / NIGHT * 360); return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const setPhase = p => { phase = p; B.dataset.phase = p; $('pult').inert = p !== 'nacht'; requestAnimationFrame(() => C.resize()); };
  const say = (text, big = false, sec = 7) => { $('funk').textContent = text; $('funk').classList.toggle('wichtig', big); funkUntil = clock + sec; };

  /* ---------- Aufbau der Bedienung ---------- */
  $('plan').innerHTML = NAMES.map((_, i) => `<button type="button" id="cam${i + 1}"><b>${i + 1}</b><span lang="de"></span></button>`).join('');
  $('zRaeume').innerHTML = NAMES.map((_, i) => `<button type="button" id="raum${i + 1}" aria-pressed="false">${i + 1}</button>`).join('');
  $('sicherungen').innerHTML = Array.from({ length: FUSES }, (_, i) => `<button type="button" id="sich${i + 1}" aria-label="Sicherung ${i + 1}" aria-pressed="false"></button>`).join('');
  const labels = () => NAMES.forEach((name, i) => { const b = $('cam' + (i + 1)); b.style.gridColumn = 'span ' + O[ort].spalten[i]; b.lastChild.textContent = name; $('raum' + (i + 1)).setAttribute('aria-label', name); });
  const icon = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${TYPES.find(t => t.id === id).svg}</svg>`;

  /* ---------- Orte laden: immer nur einer liegt im Speicher ---------- */
  let ziel = null, laeuft = null;
  const progress = (k, text) => { for (const [b, i, t] of [['los', 'losBalken', 'losText'], ['kapLos', 'kapBalken', 'kapLosText']]) { $(b).disabled = k < 1; $(i).style.transform = `scaleX(${k < 1 ? k : 0})`; if (k < 1) $(t).textContent = 'Kameras werden verbunden'; } $('ladeBalken').style.transform = `scaleX(${k})`; if (text) startLabel(); };
  const ensure = q => {
    ziel = q; if (bereit && ort === q) return Promise.resolve(); if (laeuft) return laeuft;
    return laeuft = (async () => {
      do { const z = ziel; bereit = false; titleChange = null; progress(0); await new Promise(f => setTimeout(f, 30)); await C.load(z, (i, k) => progress(Math.min(.99, i / k))); ort = z; NAMES = O[z].raeume; bereit = ziel === z; } while (!bereit);
      labels(); A.place(ort); titleNext = 0; laeuft = null; progress(1, true);
    })().catch(e => { laeuft = null; throw e; });
  };
  $('zArten').innerHTML = TYPES.map(t => `<button type="button" id="art-${t.id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${t.svg}</svg><span>${t.name}</span></button>`).join('');
  $('modi').innerHTML = [['story', 'Geschichte'], ['frei', 'Freie Nacht'], ['endlos', 'Endlos']].map(([k, t]) => `<button type="button" id="modus-${k}" aria-pressed="false">${t}</button>`).join('');
  $('wNaechte').innerHTML = N.map((q, i) => `<button type="button" id="nacht${i + 1}" aria-label="Nacht ${i + 1}: ${q.titel}" aria-pressed="false">${i + 1}</button>`).join('');
  $('wOrte').innerHTML = Object.entries(O).map(([k, o]) => `<button type="button" id="ort-${k}" aria-pressed="false">${o.name}</button>`).join('');
  $('wStufen').innerHTML = Object.entries(LEVELS).map(([k, l]) => `<button type="button" id="stufe-${k}" aria-pressed="false">${l.name}</button>`).join('');
  $('buchOrte').innerHTML = Object.entries(O).map(([k, o]) => `<button type="button" id="buch-${k}" aria-pressed="false">${o.name} <b></b></button>`).join('');

  const press = (pre, keys, on) => keys.forEach(k => $(pre + k).setAttribute('aria-pressed', k === on));
  const dauer = t => `${t / 60 | 0}:${String(Math.floor(t % 60)).padStart(2, '0')} Minuten`;
  const startLabel = () => { $('losText').textContent = store.v.modus === 'story' ? `Nacht ${nachtWahl} beginnen` : store.v.modus === 'endlos' ? 'Endlos wachen' : 'Schicht beginnen'; $('kapLosText').textContent = kapitelNr > N.length ? 'Zum Startbildschirm' : 'Schicht beginnen'; };
  const found = o => Object.keys(store.v.buch).filter(id => o === 'museum' ? /^\d/.test(id) : id[0] === o[0]).length;
  const menu = () => { /* Auswahl auf dem Startbildschirm */
    const v = store.v, m = v.modus; press('modus-', ['story', 'frei', 'endlos'], m); $('wNaechte').hidden = m !== 'story'; $('wOrte').hidden = m === 'story'; $('wStufen').hidden = m !== 'frei';
    press('nacht', [1, 2, 3, 4, 5], nachtWahl); N.forEach((_, i) => { $('nacht' + (i + 1)).disabled = i + 1 > v.offen; }); press('ort-', Object.keys(O), v.ort); press('stufe-', Object.keys(LEVELS), v.stufe);
    const b = v.best[v.ort + '-' + v.stufe], e = v.endlos[v.ort];
    $('hinweis').textContent = m === 'story' ? `${O[N[nachtWahl - 1].ort].ganz}: ${N[nachtWahl - 1].titel}.${v.offen > 5 ? ' Die Geschichte ist erzählt, jede Nacht bleibt offen.' : ''}` : m === 'frei' ? `${LEVELS[v.stufe].text}${b ? ` Beste Schicht: ${b.treffer} von ${b.gesamt} gemeldet, Fehlmeldungen: ${b.falsch}.` : ''}` : `Es wird nie sechs. Es kommt immer schneller.${e ? ` Rekord: ${dauer(e.zeit)}, ${e.treffer} gemeldet.` : ' Noch kein Rekord.'}`;
    $('buchZahl').textContent = `${Object.keys(v.buch).length} von ${TOTAL}`; startLabel(); if (phase === 'titel') ensure(m === 'story' ? N[nachtWahl - 1].ort : v.ort).catch(ladefehler);
  };
  const ladefehler = e => { console.error(e); $('fehler').textContent = 'Die Kameras konnten nicht verbunden werden. Bitte lade die Seite neu.'; $('fehler').hidden = false; $('start').hidden = true; if (phase !== 'laden') setPhase('titel'); };

  const setRoom = i => { pickRoom = i; $('zRaum').textContent = NAMES[i]; NAMES.forEach((_, k) => $('raum' + (k + 1)).setAttribute('aria-pressed', k === i)); };
  const setType = id => { pickType = id; TYPES.forEach(t => $('art-' + t.id).setAttribute('aria-pressed', t.id === id)); };
  const setVolume = v => { store.v.laut = v; $('laut').value = v; A.volume(mute ? 0 : v / 100); $('ton').classList.toggle('stumm', mute || v == 0); $('ton').setAttribute('aria-label', mute ? 'Ton an' : 'Ton aus'); };
  const showCam = (i, quiet) => {
    cam = i; C.show(i); C.glitch = calm ? .45 : 1; C.archive = 0; $('osdArch').hidden = true; if (n) n.archivBis = 0;
    $('osdNr').textContent = 'CAM ' + (i + 1); $('osdRaum').textContent = NAMES[i]; $('bild').setAttribute('aria-label', 'Kamerabild: ' + NAMES[i]); $('crt').classList.remove('nah');
    NAMES.forEach((_, k) => $('cam' + (k + 1)).setAttribute('aria-current', k === i)); setRoom(i); A.room(i); lamp(false); if (n) { if (n.geist) n.geist.blick = 0; refreshFault(); } if (!quiet) A.click();
  };
  const switchCam = i => {
    if (phase !== 'nacht' || !n || n.aus) return; i = (i + 6) % 6; if (i === cam) return;
    n.gesehen[cam] = n.t; showCam(i);
    if (store.v.schreck && !n.strom && !broken(i) && n.t > 75 && n.schrecks < 3 && n.t - n.letzterSchreck > 65 && Math.random() < .09) { n.schrecks++; n.letzterSchreck = n.t; C.scare = 1; n.schreckBis = clock + .55; A.scare(); }
  };

  /* ---------- Nacht ---------- */
  const span = ([a, b]) => a + Math.random() * (b - a);
  const fresh = wahl => { const c = cfg(wahl); return { ...wahl, naechste: c.erste * (.9 + Math.random() * .2), archiv: c.archiv, kamWann: c.kam ? span(c.kam) * .7 : 1e9, stromWann: c.strom ? span(c.strom) * .8 : 1e9, geist: c.geist ? { da: false, wann: c.geist[0] * (.9 + Math.random() * .2), raum: 0, seit: 0, dauer: 0, hit: 0, blick: 0, ton: 0 } : null, defekt: [], strom: null, akku: 1, vertrieben: 0, neu: 0, t: 0, offen: [], log: [], benutzt: [], falsch: 0, archivBis: 0, gesehen: [0, 0, 0, 0, 0, 0], schrecks: 0, letzterSchreck: 0, schreckBis: 0, meldung: null, sperre: 0, stunde: 0, gewarnt: false, aus: null }; };
  const open = () => n.offen.filter(o => !o.gemeldet);

  const begin = wahl => {
    if (!bereit || ort !== wahl.ort) { ensure(wahl.ort).then(() => begin(wahl)).catch(ladefehler); return; }
    A.start(); GS.rooms.forEach(r => r.reset()); titleChange = null; n = fresh(wahl); store.save();
    C.dawn = dawnTo = 0; C.fade = C.tot = C.licht = 0; C.scare = 0; C.geist(-1); setType(null); $('licht').hidden = !n.geist; setPhase('nacht'); showCam(0); refreshButton(); refreshArchive(); A.tension(0); delete B.dataset.warn;
    say('Zentrale: Schichtbeginn. Schau dir alle sechs Räume gut an.', false, 12);
  };
  const wahl = () => ({ modus: store.v.modus, ort: store.v.ort, stufe: store.v.stufe, nacht: 0 });

  /* ---------- Störungen ---------- */
  const broken = i => n && n.defekt.find(d => d.raum === i);
  const refreshFault = () => { /* Einblendung im Bild und Streifen auf den Kameratasten */
    const d = broken(cam), z = n.strom; NAMES.forEach((_, i) => $('cam' + (i + 1)).classList.toggle('tot', !!z || !!broken(i)));
    $('ausfall').hidden = !d && !z; $('sicherungen').hidden = !z || z.rest != null; $('neustart').hidden = !!z && z.rest == null; A.leer(!!d && !z);
    $('archiv').hidden = !!d || !!z; $('licht').hidden = !n.geist || !!d || !!z; C.tot = d && !z ? 1 : 0; C.fade = z ? 1 : 0; if (!d && !z) return;
    $('ausTitel').textContent = z ? (z.rest == null ? 'Stromausfall' : 'Strom kommt wieder') : 'Kein Signal';
    if (z) z.an.forEach((an, i) => $('sich' + (i + 1)).setAttribute('aria-pressed', an));
    const rest = z ? z.rest : d.rest, ganz = z ? POWER : REBOOT; $('neustart').disabled = rest != null; $('neuText').textContent = rest == null ? 'Kamera neu starten' : z ? 'Kameras fahren hoch' : `Neustart, noch ${Math.ceil(rest)} s`; $('neuBalken').style.transform = `scaleX(${rest == null ? 0 : 1 - rest / ganz})`;
  };
  const breakCam = i => { if (broken(i)) return; n.defekt.push({ raum: i, rest: null }); if (i === cam) { lamp(false); if (n.archivBis) archiveEnd(); C.unzoom(); $('crt').classList.remove('nah'); } if (clock > funkUntil || !$('funk').classList.contains('wichtig')) say(`Zentrale: Kamera ${i + 1} liefert kein Bild. Starte sie neu.`, true, 7); A.click(); refreshFault(); };
  const reboot = () => { const d = n && !n.aus && !n.strom && broken(cam); if (d && d.rest == null) { d.rest = REBOOT; A.schalter(); refreshFault(); } };
  const blackout = () => { if (n.archivBis) archiveEnd(); lamp(false); C.unzoom(); $('crt').classList.remove('nah'); n.strom = { an: Array(FUSES).fill(false), rest: null }; A.strom(false); say('Zentrale: Stromausfall im ganzen Haus. Schalt die Sicherungen ein.', true, 9); refreshFault(); };
  const fuse = i => { const z = n && !n.aus && n.strom; if (!z || z.rest != null || z.an[i]) return; z.an[i] = true; A.schalter(); if (z.an.every(Boolean)) { z.rest = POWER; A.strom(true); } refreshFault(); };
  const faults = dt => {
    const c = cfg(n); let neu = false;
    for (const d of n.defekt.slice()) if (d.rest != null && !n.strom) { neu = true; if ((d.rest -= dt) <= 0) { n.defekt = n.defekt.filter(q => q !== d); if (d.raum === cam) C.glitch = calm ? .5 : 1; A.tap(); } }
    if (n.strom && n.strom.rest != null) { neu = true; if ((n.strom.rest -= dt) <= 0) { n.strom = null; C.glitch = calm ? .5 : 1; C.dirty(); say('Zentrale: Der Strom ist wieder da. Sieh nach den Räumen.', false, 7); } }
    const ende = n.modus !== 'endlos' && n.t > NIGHT - 14;
    if (n.t > n.kamWann && !ende) { if (!n.strom && n.defekt.length < 2) { const frei = NAMES.map((_, i) => i).filter(i => !broken(i)); breakCam(frei[Math.random() * frei.length | 0]); } n.kamWann = n.t + span(c.kam); }
    if (n.t > n.stromWann && !ende) { if (!n.strom && open().length < LIMIT - 1) { blackout(); n.stromWann = n.t + span(c.strom); } else n.stromWann = n.t + 8; }
    if (neu) refreshFault();
  };

  /* ---------- Licht und Wanderer ---------- */
  const lamp = an => { if (!n || !n.geist) return; if (an && (n.akku < .12 || n.strom || broken(cam) || n.archivBis)) { A.tap(); return; } if (!!n.licht === an) return; n.licht = an; $('licht').setAttribute('aria-pressed', an); A.licht(an); };
  const walk = dt => {
    const g = n.geist, c = cfg(n).geist; if (!g) return;
    n.akku = Math.min(1, Math.max(0, n.akku + (n.licht ? -dt / LAMP : dt / CHARGE))); if (n.licht && n.akku <= 0) lamp(false);
    C.licht += ((n.licht ? 1 : 0) - C.licht) * Math.min(1, dt * 12); $('akku').style.transform = `scaleX(${n.akku})`; $('licht').classList.toggle('leer', !n.licht && n.akku < .12);
    if (n.strom) { C.geist(-1); g.seit += g.da ? dt : 0; return; }
    if (!g.da) { C.geist(-1); if (n.t > g.wann) { const frei = [0, 1, 2, 3, 4, 5].filter(i => i !== cam); Object.assign(g, { da: true, raum: frei[Math.random() * 5 | 0], seit: n.t, dauer: c[1] * (.85 + Math.random() * .3), hit: 0, blick: 0 }); A.geist(false); say('Zentrale: Da geht jemand durch die Räume. Nimm das Licht.', true, 8); } return; }
    const hier = g.raum === cam && !broken(cam) && !n.archivBis, p = (n.t - g.seit) / g.dauer;
    if (hier) {
      if (!g.gesehen) { g.gesehen = true; A.geist(true); }
      if (n.licht) { g.hit += dt; g.seit += dt; if (g.hit >= BANISH) { g.da = g.gesehen = false; g.wann = n.t + c[2] * (.85 + Math.random() * .3); n.vertrieben++; store.v.vertrieben++; store.save(); C.geist(-1); C.glitch = calm ? .4 : .8; A.vertrieben(); say('Zentrale: Niemand mehr zu sehen. Für den Moment.', false, 7); return; } }
      else { g.hit = Math.max(0, g.hit - dt * .3); g.blick += dt; g.seit += dt * .6;
        if (g.blick > STARE) { const r = g.raum; if (store.v.schreck) { C.scare = 1; n.schreckBis = clock + .55; n.letzterSchreck = n.t; A.scare(); } weiter(g, c); breakCam(r); return; } }
    }
    const nah = Math.min(1, Math.max(0, (g.blick - 1.5) / (STARE - 1.5)));
    C.geist(hier ? g.raum : -1, p, Math.min(1, p * 8, (1 - p) * 8 + .25) * (1 - g.hit / BANISH * .75) * (n.licht ? .8 + Math.random() * .2 : 1), nah * nah * (3 - 2 * nah), clock);
    if (p >= 1) { const r = g.raum; if (r !== cam && open().length < LIMIT - 1 && (n.modus === 'endlos' || n.t < NIGHT - 16) && Math.random() < .7 && spawn(r)) alarm(); weiter(g, c); }
  };
  const weiter = (g, c) => { const i = g.raum, nb = [i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i < 3 ? i + 3 : i - 3].filter(q => q >= 0); Object.assign(g, { raum: nb[Math.random() * nb.length | 0], seit: n.t, dauer: c[1] * (.85 + Math.random() * .3), hit: 0, blick: 0, gesehen: false }); if (Math.random() < .5) A.geist(false); };

  const spawn = nur => {
    const act = n.offen.map(o => byId(o.id)), last = n.log.slice(-3).map(l => byId(l.id).typ);
    let list = changes().filter(c => (nur == null || c.room - 1 === nur) && (c.room - 1 !== cam || n.strom || broken(cam)) && !n.benutzt.includes(c.id) && !act.some(a => a.key === c.key || (a.room === c.room && a.typ === c.typ)) && act.filter(a => a.room === c.room).length < 2);
    if (!list.length) return false;
    const w = list.map(c => (last.includes(c.typ) ? .35 : 1) * (act.some(a => a.room === c.room) ? .4 : 1) * (n.t - n.gesehen[c.room - 1] < 4 ? .15 : 1) / list.filter(q => q.typ === c.typ).length);
    let r = Math.random() * w.reduce((a, b) => a + b, 0), k = 0; while (k < w.length - 1 && (r -= w[k]) > 0) k++;
    const c = list[k]; if (!n.archivBis || c.room - 1 !== cam) c.on(); n.benutzt.push(c.id); if (n.modus === 'endlos' && n.benutzt.length > 45) n.benutzt.shift(); n.offen.push({ id: c.id, seit: n.t, gemeldet: false }); n.log.push({ id: c.id, t: n.t, nach: null });
    if (Math.random() < .7) setTimeout(() => phase === 'nacht' && A.hint(c.typ, false), 300 + Math.random() * 2500);
    return true;
  };
  const plan = () => { const l = cfg(n), p = Math.min(1, n.t / NIGHT); let d = (n.modus === 'endlos' ? Math.max(9.5, 28 - n.t / 60 * 1.7) : l.von + (l.bis - l.von) * p) * (.8 + Math.random() * .4); if (open().length >= LIMIT - 1) d = Math.max(d, n.modus === 'endlos' ? Math.max(8.5, 20 - n.t / 60) : l.frist); n.naechste = n.t + d; };
  const alarm = () => {
    const k = open().length; A.tension(k);
    if (k >= LIMIT - 1 && !n.gewarnt) { n.gewarnt = true; B.dataset.warn = ''; A.warn(); say('Zentrale: Mehrere Räume stimmen nicht mehr. Melde dich!', true, 14); }
    if (k < LIMIT - 1) { n.gewarnt = false; delete B.dataset.warn; }
    if (k >= LIMIT) finish('verloren');
  };

  const refreshButton = () => {
    const b = $('melden'), t = $('meldenText'), bar = $('balken'); if (!n) return;
    b.classList.toggle('belegt', n.sperre > 0);
    if (n.meldung) { b.disabled = true; t.textContent = 'Meldung wird geprüft'; bar.style.transform = `scaleX(${1 - n.meldung.rest / CHECK})`; }
    else if (n.sperre > 0) { b.disabled = true; t.textContent = `Leitung belegt, noch ${Math.ceil(n.sperre)} s`; bar.style.transform = `scaleX(${n.sperre / BLOCKED})`; }
    else { b.disabled = false; t.textContent = pickType ? 'Melden' : 'Art wählen und melden'; bar.style.transform = 'scaleX(0)'; }
  };
  const refreshArchive = () => { $('archivN').textContent = n.archiv; $('archiv').disabled = !n.archiv || n.archivBis > 0; };

  const report = () => {
    if (phase !== 'nacht' || !n || n.aus || n.meldung || n.sperre > 0) return;
    if (!pickType) { say('Wähl zuerst, was sich verändert hat.', true, 4); A.tap(); return; }
    const hit = n.offen.find(o => { const c = byId(o.id); return !o.gemeldet && c.room - 1 === pickRoom && c.typ === pickType; });
    if (!hit && pickType === 'gestalt' && n.geist && n.geist.da && n.geist.raum === pickRoom) { say('Zentrale: Das ist der Wanderer. Melden hilft nicht, nimm das Licht.', true, 7); A.tap(); setType(null); refreshButton(); return; }
    if (hit) hit.gemeldet = true; /* zählt ab jetzt nicht mehr als ungemeldet */
    n.meldung = { room: pickRoom, typ: pickType, rest: CHECK, id: hit ? hit.id : null }; A.send(); setType(null); refreshButton();
    say(`Meldung aus Raum ${pickRoom + 1} läuft.`, false, 4);
  };
  const collect = id => { if (!store.v.buch[id]) { n.neu++; store.v.buch[id] = 1; store.save(); } };
  const resolve = () => {
    const m = n.meldung; n.meldung = null;
    if (m.id) {
      const c = byId(m.id), l = n.log.filter(q => q.id === m.id).pop(); c.off(); l.nach = n.t - l.t; collect(c.id); n.offen = n.offen.filter(o => o.id !== m.id);
      if (m.room === cam) { C.glitch = calm ? .5 : 1; C.dirty(); } A.ok(); say(`Zentrale: Bestätigt, ${NAMES[m.room]} ist wieder in Ordnung.`, false, 7); alarm();
    } else { n.falsch++; n.sperre = BLOCKED; A.nope(); say(`Zentrale: Fehlmeldung. ${NAMES[m.room]}, „${TYPES.find(t => t.id === m.typ).name}“ trifft nicht zu.`, true, 8); }
    refreshButton();
  };
  /* Archivbild: vier Sekunden lang der Raum im Originalzustand */
  const archive = () => {
    if (phase !== 'nacht' || !n || n.aus || !n.archiv || n.archivBis > 0 || n.strom || broken(cam)) return;
    lamp(false);
    n.archiv--; n.archivBis = clock + 4; GS.rooms[cam].changes.forEach(c => c.off()); C.dirty(); C.archive = 1; C.glitch = .5; $('osdArch').hidden = false; A.tap(); refreshArchive();
  };
  const archiveEnd = () => { n.archivBis = 0; C.archive = 0; $('osdArch').hidden = true; n.offen.forEach(o => byId(o.id).on()); C.dirty(); C.glitch = .5; refreshArchive(); };

  const finish = how => {
    if (n.aus) return; if (n.archivBis) archiveEnd(); n.aus = how;
    if (n.meldung && n.meldung.id) { const l = n.log.filter(q => q.id === n.meldung.id).pop(); l.nach = n.t - l.t; collect(l.id); byId(l.id).off(); n.offen = n.offen.filter(o => o.id !== l.id); } /* eine laufende, richtige Meldung zählt noch */
    n.meldung = null; delete B.dataset.warn; A.tension(0); lamp(false); C.licht = 0; C.geist(-1); n.strom = null; n.defekt = []; refreshFault();
    if (how === 'geschafft') { showCam(0, true); dawnTo = 1; A.win(); if (n.modus === 'story') store.v.offen = Math.max(store.v.offen, n.nacht + 1); store.save(); say('Zentrale: Sechs Uhr. Feierabend, die Frühschicht ist da.', true, 20); endTimer = clock + 4.2; }
    else if (how === 'verloren') { const hard = store.v.schreck; A.lose(hard); say('Zentrale: Verbindung verloren.', true, 20); if (hard) { C.scare = 1; n.schreckBis = clock + 1.1; A.scare(); } C.glitch = 1; endTimer = clock + (hard ? 1.8 : 2.4); }
  };

  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const pair = c => { const p = el('div', null, 'paar'), g = el('div'); p.append(el('p', `${NAMES[c.room - 1]}: ${c.text}`)); for (const [on, cap] of [[false, 'vorher'], [true, 'nachher']]) { const f = el('figure'); f.append(C.snapshot(c, on), el('figcaption', cap)); g.append(f); } p.append(g); return p; };
  let letzte = null;
  const protocol = () => {
    const ok = n.aus === 'geschafft', endlos = n.modus === 'endlos', hit = n.log.filter(l => l.nach != null), miss = n.log.filter(l => l.nach == null), alt = store.v.endlos[n.ort];
    const rekord = endlos && (!alt || n.t > alt.zeit); if (rekord) store.v.endlos[n.ort] = { zeit: Math.floor(n.t), treffer: hit.length };
    $('endOrt').textContent = O[n.ort].ganz; $('stempel').textContent = rekord ? 'Neuer Rekord' : endlos ? 'Schicht vorbei' : ok ? 'Schicht beendet' : 'Schicht verloren';
    $('urteil').textContent = endlos ? `Du hast ${dauer(n.t)} durchgehalten.${rekord ? (alt ? ` Dein alter Rekord war ${dauer(alt.zeit)}.` : ' Das ist dein erster Rekord an diesem Ort.') : ` Dein Rekord steht bei ${dauer(alt.zeit)}.`}` : !ok ? `Um ${time(n.t)} Uhr waren vier Veränderungen gleichzeitig offen. Danach meldete sich niemand mehr.` : miss.length === 0 && n.falsch === 0 ? 'Alles gemeldet, keine Fehlmeldung. Das Haus steht genau so da, wie du es übernommen hast.' : miss.length === 0 ? 'Alles gemeldet. Die Frühschicht merkt nichts.' : `Du hast bis sechs Uhr durchgehalten. ${miss.length === 1 ? 'Eine Veränderung ist' : miss.length + ' Veränderungen sind'} dir entgangen.`;
    const mean = hit.length ? Math.round(hit.reduce((a, l) => a + l.nach, 0) / hit.length) + ' s' : '–', z = [['gemeldet', `${hit.length} von ${n.log.length}`], ['Fehlmeldungen', n.falsch], ['bis zur Meldung', mean], ['neu im Sammelbuch', n.neu]]; if (n.geist) z.push(['Wanderer vertrieben', n.vertrieben]);
    $('zahlen').replaceChildren(...z.map(([a, b]) => { const d = el('div'); d.append(el('dt', a), el('dd', b)); return d; }));
    const v = $('vergleiche'); v.replaceChildren(); if (miss.length) v.append(el('h3', 'Das hast du übersehen'), ...miss.map(l => pair(byId(l.id))));
    $('listeTitel').hidden = !hit.length;
    $('liste').replaceChildren(...hit.slice(-40).map(l => { const c = byId(l.id), li = el('li'), d = el('div', c.text); d.append(el('small', NAMES[c.room - 1])); li.append(el('time', time(l.t)), d, el('em', `gemeldet nach ${Math.round(l.nach)} s`)); return li; }));
    if (ok && n.modus === 'frei') { const k = n.ort + '-' + n.stufe, o = store.v.best[k], q = { treffer: hit.length, gesamt: n.log.length, falsch: n.falsch }, s = x => x.treffer / Math.max(1, x.gesamt) - x.falsch * .02; if (!o || s(q) > s(o)) store.v.best[k] = q; }
    letzte = { modus: n.modus, ort: n.ort, stufe: n.stufe, nacht: n.nacht, weiter: ok && n.modus === 'story' }; $('nochmal').textContent = letzte.weiter ? 'Weiter im Dienstbuch' : n.modus === 'story' ? 'Nacht wiederholen' : 'Neue Schicht';
    store.save(); GS.rooms.forEach(r => r.reset()); C.show(cam); n = null; setPhase('ende'); $('ende').scrollTop = 0; $('nochmal').focus({ preventScroll: true });
  };
  const again = () => { if (letzte.weiter) kapitel(letzte.nacht + 1); else begin({ modus: letzte.modus, ort: letzte.ort, stufe: letzte.stufe, nacht: letzte.nacht }); };

  /* ---------- Dienstbuch: Geschichte vor jeder Nacht ---------- */
  const kapitel = i => {
    kapitelNr = i; const aus = i > N.length, q = aus ? GS.epilog : N[i - 1]; if (!aus) nachtWahl = i;
    $('kapOrt').textContent = aus ? 'Dienstbuch, letzte Seite' : `Dienstbuch, Nacht ${i} von ${N.length}, ${O[q.ort].ganz}`; $('kapTitel').textContent = q.titel; $('kapText').replaceChildren(...q.text.map(t => el('p', t))); $('kapNeu').hidden = aus; $('kapNeu').textContent = q.neu || ''; $('kapZurueck').hidden = aus;
    setPhase('kapitel'); $('kapitel').scrollTop = 0; startLabel(); if (!aus) ensure(q.ort).then(() => { if (phase === 'kapitel') $('kapLos').focus({ preventScroll: true }); }).catch(ladefehler); else $('kapLos').focus({ preventScroll: true });
  };

  /* ---------- Sammelbuch ---------- */
  let buchOrt = 'museum';
  const buch = async q => {
    buchOrt = q; if (phase !== 'buch') setPhase('buch'); const all = Object.keys(store.v.buch).length, g = store.v.vertrieben;
    $('buchStand').textContent = `${all} von ${TOTAL} Veränderungen entdeckt${g ? `, Wanderer ${g}-mal vertrieben` : ''}`; for (const k of Object.keys(O)) { const b = $('buch-' + k); b.setAttribute('aria-pressed', k === q); b.lastElementChild.textContent = `${found(k)} von ${O[k].zahl}`; }
    if (!bereit || ort !== q) $('buchSeiten').replaceChildren(el('p', 'Seiten werden aufgeschlagen', 'blaettern')); await ensure(q); if (phase !== 'buch' || buchOrt !== q) return;
    GS.rooms.forEach(r => r.reset()); titleChange = null;
    $('buchSeiten').replaceChildren(...GS.rooms.flatMap((R, i) => { const box = el('div', null, 'karten'); box.append(...R.changes.map(c => { const da = !!store.v.buch[c.id], e = el(da ? 'button' : 'p', null, 'eintrag'); e.innerHTML = icon(c.typ); e.append(el('span', da ? c.text : 'Noch nicht entdeckt')); if (da) { e.type = 'button'; e.setAttribute('aria-expanded', false); e.onclick = () => { const zu = e.getAttribute('aria-expanded') === 'true'; box.querySelectorAll('.paar').forEach(x => x.remove()); box.querySelectorAll('button').forEach(x => x.setAttribute('aria-expanded', false)); if (!zu) { e.after(pair(c)); e.setAttribute('aria-expanded', true); } A.tap(); }; } return e; })); return [el('h3', `${NAMES[i]}, ${R.changes.filter(c => store.v.buch[c.id]).length} von ${R.changes.length}`), box]; }));
  };

  const toTitle = () => { if (bereit) GS.rooms.forEach(r => r.reset()); lamp(false); n = null; C.dawn = dawnTo = C.archive = C.scare = C.fade = C.tot = C.licht = 0; C.geist(-1); A.leer(false); $('ausfall').hidden = true; titleChange = null; if (nachtWahl > store.v.offen) nachtWahl = Math.min(5, store.v.offen); $('osdArch').hidden = true; delete B.dataset.warn; $('platzTitel').append($('optionen')); setPhase('titel'); menu(); titleNext = 0; A.tension(0); };
  const pause = () => { if (phase !== 'nacht' || !n || n.aus) return; lamp(false); $('platzPause').append($('optionen')); setPhase('pause'); A.hush(true); $('fort').focus(); };
  const resume = () => { A.start(); A.hush(false); setVolume(store.v.laut); setPhase('nacht'); };

  /* ---------- Takt ---------- */
  let prev = 0;
  const step = dt => {
    clock += dt; C.dawn += (dawnTo - C.dawn) * Math.min(1, dt * .8);
    if (!bereit) return;
    if (phase === 'titel') { if (clock > titleNext) { titleNext = clock + 9; if (titleChange) titleChange.off(); const i = titleChange === null ? 1 : Math.random() * 6 | 0, L = GS.rooms[i].changes; titleChange = L[Math.random() * L.length | 0]; if (Math.random() < .5) titleChange.on(); C.show(i); C.glitch = calm ? .3 : .8; } return; }
    if (phase !== 'nacht' || !n) return;
    if (n.schreckBis) { if (clock > n.schreckBis) { n.schreckBis = 0; C.scare = 0; C.glitch = 1; } else C.scare = Math.max(.02, (n.schreckBis - clock) / (n.aus ? 1.1 : .55)); }
    if (n.aus) { if (n.aus === 'verloren') C.glitch = Math.max(C.glitch, calm ? .4 : .75); if (clock > endTimer) protocol(); return; }
    n.t += dt;
    if (n.archivBis && clock > n.archivBis) archiveEnd();
    if (n.meldung && (n.meldung.rest -= dt) <= 0) resolve();
    if (n.sperre > 0) n.sperre = Math.max(0, n.sperre - dt);
    if (n.meldung || n.sperre > 0 || $('melden').disabled) refreshButton();
    if (n.modus !== 'endlos' && n.t >= NIGHT) { finish('geschafft'); return; }
    faults(dt); walk(dt); if (n.aus) return;
    if (n.t >= n.naechste && (n.modus === 'endlos' || n.t < NIGHT - 16) && !n.archivBis) { if (spawn()) { plan(); alarm(); } else n.naechste = n.t + 4; }
    const h = n.t / 60 | 0; if (h > n.stunde) { n.stunde = h; A.hour(h % 6 || 6); if (clock > funkUntil || !$('funk').classList.contains('wichtig')) say('Zentrale: ' + (O[ort].funk[h % 6] || 'Es ist wieder Mitternacht. Die Uhr fängt von vorn an.'), false, 8); }
    if (clock > funkUntil && $('funk').textContent) { $('funk').textContent = ''; }
    const s = time(n.t); if ($('uhr').textContent !== s) { $('uhr').textContent = s; $('fortschritt').style.transform = `scaleX(${n.t % NIGHT / NIGHT})`; }
    $('osdZeit').textContent = s + ':' + String(Math.floor(n.t * 60) % 60).padStart(2, '0'); if (GS.rooms[0].clock) GS.rooms[0].clock(n.t % NIGHT);
    A.step();
  };
  let slow = 0;
  const frame = now => {
    const raw = (now - prev) / 1000 || 0, dt = Math.min(.1, raw); prev = now;
    /* zu langsame Geräte: Bildauflösung stufenweise senken */
    slow = raw > .045 && raw < 1 ? slow + 1 : Math.max(0, slow - 2); if (slow > 50) { slow = 0; C.slower(); }
    if (phase !== 'laden' && phase !== 'pause' && phase !== 'ende' && phase !== 'buch' && phase !== 'kapitel') { step(dt); if (bereit && phase !== 'ende') C.render(clock, dt); } requestAnimationFrame(frame); };

  /* ---------- Ereignisse ---------- */
  NAMES.forEach((_, i) => { $('cam' + (i + 1)).onclick = () => switchCam(i); $('raum' + (i + 1)).onclick = () => { setRoom(i); A.tap(); }; });
  TYPES.forEach(t => { $('art-' + t.id).onclick = () => { setType(pickType === t.id ? null : t.id); A.tap(); refreshButton(); }; });
  const pick = (id, f) => { $(id).onclick = () => { f(); store.save(); menu(); }; };
  Object.keys(LEVELS).forEach(k => pick('stufe-' + k, () => { store.v.stufe = k; })); Object.keys(O).forEach(k => { pick('ort-' + k, () => { store.v.ort = k; }); $('buch-' + k).onclick = () => buch(k).catch(ladefehler); }); ['story', 'frei', 'endlos'].forEach(k => pick('modus-' + k, () => { store.v.modus = k; })); N.forEach((_, i) => pick('nacht' + (i + 1), () => { nachtWahl = i + 1; }));
  $('buchAuf').onclick = () => buch(ort).catch(ladefehler); $('buchZu').onclick = toTitle; $('kapZurueck').onclick = toTitle; $('kapLos').onclick = () => { if (kapitelNr > N.length) toTitle(); else begin({ modus: 'story', nacht: kapitelNr, ort: N[kapitelNr - 1].ort, stufe: null }); };
  $('neustart').onclick = reboot; $('licht').onclick = () => lamp(!n.licht); for (let i = 0; i < FUSES; i++) $('sich' + (i + 1)).onclick = () => fuse(i);
  $('zettel').onsubmit = e => { e.preventDefault(); report(); };
  $('zurueck').onclick = () => switchCam(cam - 1); $('weiter').onclick = () => switchCam(cam + 1); $('archiv').onclick = archive;
  $('ton').onclick = () => { mute = !mute; if (!mute && store.v.laut == 0) store.v.laut = 60; setVolume(store.v.laut); };
  $('laut').oninput = e => { mute = false; setVolume(+e.target.value); store.save(); }; $('schreck').onchange = e => { store.v.schreck = e.target.checked; store.save(); };
  $('los').onclick = () => { A.start(); if (store.v.modus === 'story') kapitel(nachtWahl); else begin(wahl()); }; $('pause').onclick = pause; $('fort').onclick = resume; $('abbruch').onclick = () => { A.hush(false); toTitle(); }; $('nochmal').onclick = again; $('zumTitel').onclick = toTitle;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (phase === 'nacht') pause(); else A.hush(true); } else if (phase !== 'pause') A.hush(false); });
  let down = null; const pic = $('bild');
  pic.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, id: e.pointerId }; try { pic.setPointerCapture(e.pointerId); } catch (q) { /* egal */ } });
  pic.addEventListener('pointercancel', () => { down = null; });
  pic.addEventListener('pointerup', e => {
    if (!down || down.id !== e.pointerId || phase !== 'nacht' || !n || n.aus) { down = null; return; }
    const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { switchCam(cam + (dx < 0 ? 1 : -1)); return; }
    if (Math.hypot(dx, dy) < 14 && !n.strom && !broken(cam)) { const r = pic.getBoundingClientRect(); $('crt').classList.toggle('nah', C.tap((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)); }
  });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
    if (phase === 'buch' && k === 'escape') { toTitle(); return; }
    if (phase === 'pause') { if (k === 'escape' || k === 'p') { e.preventDefault(); resume(); } return; }
    if (phase !== 'nacht') return;
    if (k >= '1' && k <= '6') switchCam(+k - 1); else if (k === 'arrowleft') switchCam(cam - 1); else if (k === 'arrowright') switchCam(cam + 1);
    else if (k === 'escape' || k === 'p') pause(); else if (k === 'm') $('ton').click(); else if (k === 'a') archive(); else if (k === 'l') { if (n.geist) lamp(!n.licht); } else if (k === 'r') { if (n.strom) fuse(n.strom.an.indexOf(false)); else reboot(); }
    else if (k === 'enter') { if (e.target.closest && e.target.closest('button') && e.target.id !== 'melden' && e.target.matches(':focus-visible')) return; report(); }
    else { const t = TYPES.find(q => q.key === k); if (!t) return; setType(t.id); refreshButton(); A.tap(); }
    e.preventDefault();
  });
  new ResizeObserver(() => { if (phase !== 'laden') C.resize(); }).observe($('crt'));

  /* ---------- Start ---------- */
  const restore = s => { /* angefangene Nacht nach einem Neuladen der Seite fortsetzen */
    if (!s || !s.t || !Array.isArray(s.offen) || !s.offen.concat(s.log).every(o => byId(o.id))) return false;
    n = Object.assign(fresh(s), s, { licht: false, archivBis: 0, schreckBis: 0, meldung: null, aus: null }); n.offen.forEach(o => { o.gemeldet = false; byId(o.id).on(); }); $('licht').hidden = !n.geist; setPhase('nacht'); showCam(s.cam || 0, true); refreshButton(); refreshArchive(); alarm(); pause(); return true;
  };
  const boot = async saved => {
    const fail = text => { $('laden').hidden = true; $('fehler').textContent = text; $('fehler').hidden = false; };
    if (!window.THREE) return fail('Ein Teil des Spiels konnte nicht geladen werden. Bitte lade die Seite neu.');
    if (!C.init(pic)) return fail('Dieses Gerät oder dieser Browser stellt keine 3D-Grafik (WebGL) bereit. Bitte versuch es mit einem aktuellen Chrome, Safari, Firefox oder Edge.');
    C.calm = calm; await Promise.race([Promise.all([document.fonts.load('600 32px "Grenze Gotisch"'), document.fonts.load('700 32px "Barlow Semi Condensed"'), document.fonts.load('500 32px "Barlow Semi Condensed"')]).catch(() => 0), new Promise(r => setTimeout(r, 2500))]);
    await new Promise(r => setTimeout(r, 30));
    const s = saved && saved.nacht, gut = s && O[s.ort] && (s.modus === 'story' ? N[s.nacht - 1] : s.modus === 'endlos' || LEVELS[s.stufe]);
    try { await ensure(gut ? s.ort : store.v.modus === 'story' ? N[nachtWahl - 1].ort : store.v.ort); } catch (e) { console.error(e); return fail('Die Kameras konnten nicht verbunden werden. Bitte lade die Seite neu.'); }
    $('laden').hidden = true; $('start').hidden = false; $('schreck').checked = store.v.schreck; setVolume(store.v.laut); if (!restore(gut ? s : null)) toTitle();
    requestAnimationFrame(frame);
  };
  /* Zugriff für automatische Tests */
  GS.debug = { state: () => n, step, spawn: () => spawn(), phase: () => phase, store, begin, blackout, breakCam, kapitel, bereit: () => bereit, ort: () => ort };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ nacht: n && !n.aus ? { ...n, cam } : null }));
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
