/* Geisterschicht: Ablauf einer Nacht, Meldungen, Anzeige und Bedienung. */
{
  'use strict';
  const $ = id => document.getElementById(id), C = GS.cam, A = GS.audio, B = document.body;
  const NIGHT = 360;          /* Sekunden: eine Spielminute je Sekunde, 0 bis 6 Uhr */
  const LIMIT = 4;            /* so viele offene Veränderungen beenden die Nacht */
  const CHECK = 3, BLOCKED = 8;
  /* erste: Zeit bis zur ersten Veränderung, von/bis: Abstand zu Beginn und am Ende, frist: Mindestabstand vor der vierten offenen */
  const LEVELS = {
    ruhig: { name: 'Ruhig', erste: 34, von: 35, bis: 24, frist: 28, archiv: 5 },
    normal: { name: 'Normal', erste: 28, von: 28, bis: 17, frist: 21, archiv: 3 },
    unruhig: { name: 'Unruhig', erste: 20, von: 20, bis: 12, frist: 15, archiv: 1 },
  };
  const TYPES = [
    { id: 'dreh', name: 'Figur gedreht', key: 'd', svg: '<circle cx="12" cy="6" r="2.6"/><path d="M8.5 16c0-4 1-6 3.500-6s3.500 2 3.500 6M4 16c-1.600 2.600 2.600 5 8 5s9.600-2.400 8-5M20 16l1.200 2.900M20 16l-3 .9"/>' },
    { id: 'bild', name: 'Bild verändert', key: 'b', svg: '<path d="M4 4h16v16H4zM7.500 12c2-3.200 7-3.200 9 0-2 3.200-7 3.200-9 0z"/><circle cx="12" cy="12" r="1.200"/>' },
    { id: 'weg', name: 'Gegenstand fehlt', key: 'f', svg: '<path stroke-dasharray="3 2.600" d="M9 4h6l-1 4c4 3 4 9 1 12H9c-3-3-3-9 1-12z"/>' },
    { id: 'gestalt', name: 'Gestalt erschienen', key: 'g', svg: '<ellipse cx="12" cy="6.200" rx="2.900" ry="3.700" fill="currentColor"/><path fill="currentColor" d="M6 21.500c-.4-6.500 1.600-9.800 6-9.800s6.400 3.300 6 9.800z"/>' },
  ];
  const RADIO = { 1: 'Ein Uhr. Alle Türen sind verriegelt.', 2: 'Zwei Uhr. Außer dir ist niemand im Haus.', 3: 'Drei Uhr. Halt die Augen offen.', 4: 'Vier Uhr. Da war etwas auf Leitung zwei.', 5: 'Fünf Uhr. Nur noch eine Stunde.' };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Einstellungen (nur in diesem Browser) ---------- */
  const store = { v: { laut: 70, schreck: !calm, stufe: 'normal', best: {} }, load() { try { Object.assign(this.v, JSON.parse(localStorage.getItem('geisterschicht') || '{}')); } catch (e) { /* ohne Speicher spielbar */ } }, save() { try { localStorage.setItem('geisterschicht', JSON.stringify(this.v)); } catch (e) { /* egal */ } } };
  store.load(); if (!LEVELS[store.v.stufe]) store.v.stufe = 'normal'; store.v.best = store.v.best || {};

  let phase = 'laden', cam = 0, n = null, clock = 0, titleNext = 0, titleChange = null, pickRoom = 0, pickType = null, dawnTo = 0, endTimer = 0, funkUntil = 0, mute = false;
  const changes = () => GS.rooms.flatMap(r => r.changes), byId = id => changes().find(c => c.id === id);
  const time = t => { const m = Math.floor(t / NIGHT * 360); return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const setPhase = p => { phase = p; B.dataset.phase = p; $('pult').inert = p === 'pause' || p === 'ende' || p === 'titel' || p === 'laden'; requestAnimationFrame(() => C.resize()); };
  const say = (text, big = false, sec = 7) => { $('funk').textContent = text; $('funk').classList.toggle('wichtig', big); funkUntil = clock + sec; };

  /* ---------- Aufbau der Bedienung ---------- */
  const NAMES = ['Eingangshalle', 'Skulpturensaal', 'Gemäldegalerie', 'Ägyptische Kammer', 'Naturkundesaal', 'Depot'];
  const SPANS = [4, 4, 4, 4, 5, 3];
  $('plan').innerHTML = NAMES.map((name, i) => `<button type="button" id="cam${i + 1}" style="grid-column:span ${SPANS[i]}"><b>${i + 1}</b><span lang="de">${name}</span></button>`).join('');
  $('zRaeume').innerHTML = NAMES.map((name, i) => `<button type="button" id="raum${i + 1}" aria-label="${name}" aria-pressed="false">${i + 1}</button>`).join('');
  $('zArten').innerHTML = TYPES.map(t => `<button type="button" id="art-${t.id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${t.svg}</svg><span>${t.name}</span></button>`).join('');
  $('stufen').innerHTML = Object.entries(LEVELS).map(([k, l]) => `<button type="button" id="stufe-${k}" aria-pressed="false">${l.name}</button>`).join('');

  const setRoom = i => { pickRoom = i; $('zRaum').textContent = NAMES[i]; NAMES.forEach((_, k) => $('raum' + (k + 1)).setAttribute('aria-pressed', k === i)); };
  const setType = id => { pickType = id; TYPES.forEach(t => $('art-' + t.id).setAttribute('aria-pressed', t.id === id)); };
  const setLevel = k => { store.v.stufe = k; Object.keys(LEVELS).forEach(q => $('stufe-' + q).setAttribute('aria-pressed', q === k)); const b = store.v.best[k]; $('best').textContent = b ? `Beste Schicht bisher: ${b.treffer} von ${b.gesamt} gemeldet, Fehlmeldungen: ${b.falsch}` : ''; };
  const setVolume = v => { store.v.laut = v; $('laut').value = v; A.volume(mute ? 0 : v / 100); $('ton').classList.toggle('stumm', mute || v == 0); $('ton').setAttribute('aria-label', mute ? 'Ton an' : 'Ton aus'); };
  const showCam = (i, quiet) => {
    cam = i; C.show(i); C.glitch = calm ? .45 : 1; C.archive = 0; $('osdArch').hidden = true; if (n) n.archivBis = 0;
    $('osdNr').textContent = 'CAM ' + (i + 1); $('osdRaum').textContent = NAMES[i]; $('bild').setAttribute('aria-label', 'Kamerabild: ' + NAMES[i]); $('crt').classList.remove('nah');
    NAMES.forEach((_, k) => $('cam' + (k + 1)).setAttribute('aria-current', k === i)); setRoom(i); A.room(i); if (!quiet) A.click();
  };
  const switchCam = i => {
    if (phase !== 'nacht' || !n || n.aus) return; i = (i + 6) % 6; if (i === cam) return;
    n.gesehen[cam] = n.t; showCam(i);
    if (store.v.schreck && n.t > 75 && n.schrecks < 3 && n.t - n.letzterSchreck > 65 && Math.random() < .09) { n.schrecks++; n.letzterSchreck = n.t; C.scare = 1; n.schreckBis = clock + .55; A.scare(); }
  };

  /* ---------- Nacht ---------- */
  const fresh = stufe => ({ stufe, t: 0, offen: [], log: [], benutzt: [], naechste: LEVELS[stufe].erste * (.9 + Math.random() * .2), falsch: 0, archiv: LEVELS[stufe].archiv, archivBis: 0, gesehen: [0, 0, 0, 0, 0, 0], schrecks: 0, letzterSchreck: 0, schreckBis: 0, meldung: null, sperre: 0, stunde: 0, gewarnt: false, aus: null });
  const open = () => n.offen.filter(o => !o.gemeldet);

  const begin = () => {
    A.start(); GS.rooms.forEach(r => r.reset()); titleChange = null; n = fresh(store.v.stufe); store.save();
    C.dawn = dawnTo = 0; C.fade = 0; C.scare = 0; setType(null); setPhase('nacht'); showCam(0); refreshButton(); refreshArchive(); A.tension(0); delete B.dataset.warn;
    say('Zentrale: Schichtbeginn. Schau dir alle sechs Räume gut an.', false, 12);
  };

  const spawn = () => {
    const act = n.offen.map(o => byId(o.id)), last = n.log.slice(-3).map(l => byId(l.id).typ);
    let list = changes().filter(c => c.room - 1 !== cam && !n.benutzt.includes(c.id) && !act.some(a => a.key === c.key || (a.room === c.room && a.typ === c.typ)) && act.filter(a => a.room === c.room).length < 2);
    if (!list.length) return false;
    const w = list.map(c => (last.includes(c.typ) ? .35 : 1) * (act.some(a => a.room === c.room) ? .4 : 1) * (n.t - n.gesehen[c.room - 1] < 4 ? .15 : 1) / list.filter(q => q.typ === c.typ).length);
    let r = Math.random() * w.reduce((a, b) => a + b, 0), k = 0; while (k < w.length - 1 && (r -= w[k]) > 0) k++;
    const c = list[k]; c.on(); n.benutzt.push(c.id); n.offen.push({ id: c.id, seit: n.t, gemeldet: false }); n.log.push({ id: c.id, t: n.t, nach: null });
    if (Math.random() < .7) setTimeout(() => phase === 'nacht' && A.hint(c.typ, false), 300 + Math.random() * 2500);
    return true;
  };
  const plan = () => { const l = LEVELS[n.stufe], p = n.t / NIGHT; let d = (l.von + (l.bis - l.von) * p) * (.8 + Math.random() * .4); if (open().length >= LIMIT - 1) d = Math.max(d, l.frist); n.naechste = n.t + d; };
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
    if (hit) hit.gemeldet = true; /* zählt ab jetzt nicht mehr als ungemeldet */
    n.meldung = { room: pickRoom, typ: pickType, rest: CHECK, id: hit ? hit.id : null }; A.send(); setType(null); refreshButton();
    say(`Meldung aus Raum ${pickRoom + 1} läuft.`, false, 4);
  };
  const resolve = () => {
    const m = n.meldung; n.meldung = null;
    if (m.id) {
      const c = byId(m.id), l = n.log.find(q => q.id === m.id); c.off(); l.nach = n.t - l.t; n.offen = n.offen.filter(o => o.id !== m.id);
      if (m.room === cam) { C.glitch = calm ? .5 : 1; C.dirty(); } A.ok(); say(`Zentrale: Bestätigt, ${NAMES[m.room]} ist wieder in Ordnung.`, false, 7); alarm();
    } else { n.falsch++; n.sperre = BLOCKED; A.nope(); say(`Zentrale: Fehlmeldung. ${NAMES[m.room]}, „${TYPES.find(t => t.id === m.typ).name}“ trifft nicht zu.`, true, 8); }
    refreshButton();
  };
  /* Archivbild: vier Sekunden lang der Raum im Originalzustand */
  const archive = () => {
    if (phase !== 'nacht' || !n || n.aus || !n.archiv || n.archivBis > 0) return;
    n.archiv--; n.archivBis = clock + 4; GS.rooms[cam].changes.forEach(c => c.off()); C.dirty(); C.archive = 1; C.glitch = .5; $('osdArch').hidden = false; A.tap(); refreshArchive();
  };
  const archiveEnd = () => { n.archivBis = 0; C.archive = 0; $('osdArch').hidden = true; n.offen.forEach(o => byId(o.id).on()); C.dirty(); C.glitch = .5; refreshArchive(); };

  const finish = how => {
    if (n.aus) return; if (n.archivBis) archiveEnd(); n.aus = how;
    if (n.meldung && n.meldung.id) { const l = n.log.find(q => q.id === n.meldung.id); l.nach = n.t - l.t; byId(l.id).off(); n.offen = n.offen.filter(o => o.id !== l.id); } /* eine laufende, richtige Meldung zählt noch */
    n.meldung = null; delete B.dataset.warn; A.tension(0);
    if (how === 'geschafft') { showCam(0, true); dawnTo = 1; A.win(); say('Zentrale: Sechs Uhr. Feierabend, die Frühschicht ist da.', true, 20); endTimer = clock + 4.2; }
    else if (how === 'verloren') { const hard = store.v.schreck; A.lose(hard); say('Zentrale: Verbindung verloren.', true, 20); if (hard) { C.scare = 1; n.schreckBis = clock + 1.1; A.scare(); } C.glitch = 1; endTimer = clock + (hard ? 1.8 : 2.4); }
  };

  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const protocol = () => {
    const ok = n.aus === 'geschafft', hit = n.log.filter(l => l.nach != null), miss = n.log.filter(l => l.nach == null), L = LEVELS[n.stufe];
    $('stempel').textContent = ok ? 'Schicht beendet' : 'Schicht verloren';
    $('urteil').textContent = !ok ? `Um ${time(n.t)} Uhr waren vier Veränderungen gleichzeitig offen. Danach meldete sich niemand mehr aus dem Museum.` : miss.length === 0 && n.falsch === 0 ? 'Alles gemeldet, keine Fehlmeldung. Das Museum steht genau so da, wie du es übernommen hast.' : miss.length === 0 ? 'Alles gemeldet. Die Frühschicht merkt nichts.' : `Du hast bis sechs Uhr durchgehalten. ${miss.length === 1 ? 'Eine Veränderung ist' : miss.length + ' Veränderungen sind'} dir entgangen.`;
    const mean = hit.length ? Math.round(hit.reduce((a, l) => a + l.nach, 0) / hit.length) + ' s' : '–';
    $('zahlen').replaceChildren(...[['gemeldet', `${hit.length} von ${n.log.length}`], ['Fehlmeldungen', n.falsch], ['bis zur Meldung', mean], ['Nacht', L.name]].map(([a, b]) => { const d = el('div'); d.append(el('dt', a), el('dd', b)); return d; }));
    const v = $('vergleiche'); v.replaceChildren();
    if (miss.length) { v.append(el('h3', 'Das hast du übersehen')); for (const l of miss) { const c = byId(l.id), p = el('div', null, 'paar'), g = el('div'); p.append(el('p', `${NAMES[c.room - 1]}: ${c.text}`)); for (const [on, cap] of [[false, 'vorher'], [true, 'nachher']]) { const f = el('figure'); f.append(C.snapshot(c, on), el('figcaption', cap)); g.append(f); } p.append(g); v.append(p); } }
    $('listeTitel').hidden = !hit.length;
    $('liste').replaceChildren(...n.log.filter(l => l.nach != null).map(l => { const c = byId(l.id), li = el('li'), d = el('div', c.text); d.append(el('small', NAMES[c.room - 1])); li.append(el('time', time(l.t)), d, el('em', `gemeldet nach ${Math.round(l.nach)} s`)); return li; }));
    if (ok) { const o = store.v.best[n.stufe], q = { treffer: hit.length, gesamt: n.log.length, falsch: n.falsch }, s = x => x.treffer / x.gesamt - x.falsch * .02; if (!o || s(q) > s(o)) store.v.best[n.stufe] = q; store.save(); }
    GS.rooms.forEach(r => r.reset()); C.show(cam); n = null; C.fade = .0; setPhase('ende'); $('ende').scrollTop = 0; $('nochmal').focus({ preventScroll: true });
  };

  const toTitle = () => { GS.rooms.forEach(r => r.reset()); n = null; C.dawn = dawnTo = C.archive = C.scare = 0; $('osdArch').hidden = true; delete B.dataset.warn; $('platzTitel').append($('optionen')); setLevel(store.v.stufe); setPhase('titel'); titleNext = 0; A.tension(0); };
  const pause = () => { if (phase !== 'nacht' || !n || n.aus) return; $('platzPause').append($('optionen')); setPhase('pause'); A.hush(true); $('fort').focus(); };
  const resume = () => { A.start(); A.hush(false); setVolume(store.v.laut); setPhase('nacht'); };

  /* ---------- Takt ---------- */
  let prev = 0;
  const step = dt => {
    clock += dt; C.dawn += (dawnTo - C.dawn) * Math.min(1, dt * .8);
    if (phase === 'titel') { if (clock > titleNext) { titleNext = clock + 9; if (titleChange) titleChange.off(); const i = titleChange === null ? 1 : Math.random() * 6 | 0, L = GS.rooms[i].changes; titleChange = L[Math.random() * L.length | 0]; if (Math.random() < .5) titleChange.on(); C.show(i); C.glitch = calm ? .3 : .8; } return; }
    if (phase !== 'nacht' || !n) return;
    if (n.schreckBis) { if (clock > n.schreckBis) { n.schreckBis = 0; C.scare = 0; C.glitch = 1; } else C.scare = Math.max(.02, (n.schreckBis - clock) / (n.aus ? 1.1 : .55)); }
    if (n.aus) { if (n.aus === 'verloren') C.glitch = Math.max(C.glitch, calm ? .4 : .75); if (clock > endTimer) protocol(); return; }
    n.t += dt;
    if (n.archivBis && clock > n.archivBis) archiveEnd();
    if (n.meldung && (n.meldung.rest -= dt) <= 0) resolve();
    if (n.sperre > 0) n.sperre = Math.max(0, n.sperre - dt);
    if (n.meldung || n.sperre > 0 || $('melden').disabled) refreshButton();
    if (n.t >= NIGHT) { finish('geschafft'); return; }
    if (n.t >= n.naechste && n.t < NIGHT - 16 && !n.archivBis) { if (spawn()) { plan(); alarm(); } else n.naechste = n.t + 4; }
    const h = n.t / 60 | 0; if (h > n.stunde) { n.stunde = h; A.hour(h); if (clock > funkUntil || !$('funk').classList.contains('wichtig')) say('Zentrale: ' + RADIO[h], false, 8); }
    if (clock > funkUntil && $('funk').textContent) { $('funk').textContent = ''; }
    const s = time(n.t); if ($('uhr').textContent !== s) { $('uhr').textContent = s; $('fortschritt').style.transform = `scaleX(${n.t / NIGHT})`; }
    $('osdZeit').textContent = s + ':' + String(Math.floor(n.t * 60) % 60).padStart(2, '0'); GS.rooms[0].clock(n.t);
    A.step();
  };
  let slow = 0;
  const frame = now => {
    const raw = (now - prev) / 1000 || 0, dt = Math.min(.1, raw); prev = now;
    /* zu langsame Geräte: Bildauflösung stufenweise senken */
    slow = raw > .045 && raw < 1 ? slow + 1 : Math.max(0, slow - 2); if (slow > 50) { slow = 0; C.slower(); }
    if (phase !== 'laden' && phase !== 'pause' && phase !== 'ende') { step(dt); if (phase !== 'ende') C.render(clock, dt); } requestAnimationFrame(frame); };

  /* ---------- Ereignisse ---------- */
  NAMES.forEach((_, i) => { $('cam' + (i + 1)).onclick = () => switchCam(i); $('raum' + (i + 1)).onclick = () => { setRoom(i); A.tap(); }; });
  TYPES.forEach(t => { $('art-' + t.id).onclick = () => { setType(pickType === t.id ? null : t.id); A.tap(); refreshButton(); }; });
  Object.keys(LEVELS).forEach(k => { $('stufe-' + k).onclick = () => { setLevel(k); store.save(); }; });
  $('zettel').onsubmit = e => { e.preventDefault(); report(); };
  $('zurueck').onclick = () => switchCam(cam - 1); $('weiter').onclick = () => switchCam(cam + 1); $('archiv').onclick = archive;
  $('ton').onclick = () => { mute = !mute; if (!mute && store.v.laut == 0) store.v.laut = 60; setVolume(store.v.laut); };
  $('laut').oninput = e => { mute = false; setVolume(+e.target.value); store.save(); }; $('schreck').onchange = e => { store.v.schreck = e.target.checked; store.save(); };
  $('los').onclick = begin; $('pause').onclick = pause; $('fort').onclick = resume; $('abbruch').onclick = () => { A.hush(false); toTitle(); }; $('nochmal').onclick = begin; $('zumTitel').onclick = toTitle;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (phase === 'nacht') pause(); else A.hush(true); } else if (phase !== 'pause') A.hush(false); });
  let down = null; const pic = $('bild');
  pic.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, id: e.pointerId }; try { pic.setPointerCapture(e.pointerId); } catch (q) { /* egal */ } });
  pic.addEventListener('pointercancel', () => { down = null; });
  pic.addEventListener('pointerup', e => {
    if (!down || down.id !== e.pointerId || phase !== 'nacht' || !n || n.aus) { down = null; return; }
    const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { switchCam(cam + (dx < 0 ? 1 : -1)); return; }
    if (Math.hypot(dx, dy) < 14) { const r = pic.getBoundingClientRect(); $('crt').classList.toggle('nah', C.tap((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)); }
  });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
    if (phase === 'pause') { if (k === 'escape' || k === 'p') { e.preventDefault(); resume(); } return; }
    if (phase !== 'nacht') return;
    if (k >= '1' && k <= '6') switchCam(+k - 1); else if (k === 'arrowleft') switchCam(cam - 1); else if (k === 'arrowright') switchCam(cam + 1);
    else if (k === 'escape' || k === 'p') pause(); else if (k === 'm') $('ton').click(); else if (k === 'a') archive();
    else if (k === 'enter') { if (e.target.closest && e.target.closest('button') && e.target.id !== 'melden' && e.target.matches(':focus-visible')) return; report(); }
    else { const t = TYPES.find(q => q.key === k); if (!t) return; setType(t.id); refreshButton(); A.tap(); }
    e.preventDefault();
  });
  new ResizeObserver(() => { if (phase !== 'laden') C.resize(); }).observe($('crt'));

  /* ---------- Start ---------- */
  const restore = s => { /* angefangene Nacht nach einem Neuladen der Seite fortsetzen */
    if (!s || !s.t || !LEVELS[s.stufe] || !Array.isArray(s.offen) || !s.offen.concat(s.log).every(o => byId(o.id))) return false;
    n = Object.assign(fresh(s.stufe), s, { archivBis: 0, schreckBis: 0, meldung: null, aus: null }); n.offen.forEach(o => { o.gemeldet = false; byId(o.id).on(); }); setPhase('nacht'); showCam(s.cam || 0, true); refreshButton(); refreshArchive(); alarm(); pause(); return true;
  };
  const boot = async saved => {
    const fail = text => { $('laden').hidden = true; $('fehler').textContent = text; $('fehler').hidden = false; };
    if (!window.THREE) return fail('Ein Teil des Spiels konnte nicht geladen werden. Bitte lade die Seite neu.');
    if (!C.init(pic)) return fail('Dieses Gerät oder dieser Browser stellt keine 3D-Grafik (WebGL) bereit. Bitte versuch es mit einem aktuellen Chrome, Safari, Firefox oder Edge.');
    C.calm = calm; await Promise.race([Promise.all([document.fonts.load('600 32px "Grenze Gotisch"'), document.fonts.load('700 32px "Barlow Semi Condensed"'), document.fonts.load('500 32px "Barlow Semi Condensed"')]).catch(() => 0), new Promise(r => setTimeout(r, 2500))]);
    await new Promise(r => setTimeout(r, 30));
    try { await C.load((i, k) => { $('ladeBalken').style.transform = `scaleX(${i / k})`; }); } catch (e) { console.error(e); return fail('Die Kameras konnten nicht verbunden werden. Bitte lade die Seite neu.'); }
    $('laden').hidden = true; $('start').hidden = false; $('schreck').checked = store.v.schreck; setVolume(store.v.laut); if (!restore(saved && saved.nacht)) toTitle();
    requestAnimationFrame(frame);
  };
  /* Zugriff für automatische Tests */
  GS.debug = { state: () => n, step, spawn: () => spawn(), phase: () => phase };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ nacht: n && !n.aus ? { ...n, cam } : null }));
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
