/* Geisterschicht: Raumgerüst für alle Orte und die sechs Räume des Museums.
   Die Nummern der Veränderungen stehen im Sammelbuch der Spieler: neue nur am Ende eines Raums anhängen. */
(() => {
  'use strict';
  const T = THREE, K = GS.kit, F = GS.fig, P = GS.art;
  const { box, cyl, ball, lathe, limb, path, cone, ring, group, at, bake, blob, halo } = K;
  const PI = Math.PI;

  /* ---------- Grundgerüst eines Raums ---------- */
  const start = (id, name, o) => {
    const scene = new T.Scene(); scene.background = new T.Color(0x020303);
    scene.fog = new T.FogExp2(o.fog || 0x070b0c, o.haze || .035);
    const R = { id, name, scene, o, changes: [], steps: [], lights: [], clean: [] };
    const s = o.side === 'L' ? -1 : 1;
    R.cam = { pos: new T.Vector3(...(o.eye || [s * (o.W / 2 - .55), o.H - .75, o.D / 2 - .55])), look: new T.Vector3(...o.look), fov: o.fov || 58, tint: o.tint, sat: o.sat ?? .62, gain: (o.gain || 1) * 1.45 };
    scene.add(new T.HemisphereLight(o.sky || 0x6f8d96, o.ground || 0x14100c, (o.ambient || .35) * 2.2));
    /* Infrarotstrahler der Kamera: schwaches Licht von vorn, damit Formen lesbar bleiben */
    const ir = new T.PointLight(o.ir || 0xc4d2d2, o.irPower || 7, 22, 1); ir.position.copy(R.cam.pos); scene.add(ir); R.ir = ir; R.irBase = ir.intensity;
    /* Weg des wandernden Geistes durch den Raum */
    R.weg = (o.weg || [[-s * o.W * .3, -o.D * .02], [-s * o.W * .06, -o.D * .16], [s * o.W * .16, -o.D * .3]]).map(p => new T.Vector3(p[0], 0, p[1]));
    R.add = (...c) => { scene.add(...c); return c[0]; };
    R.fix = (...c) => { const g = bake(group(...c)); scene.add(g); return g; };
    R.point = (x, y, z, color, i, dist = 9) => { const l = new T.PointLight(color, i, dist, 1.7); l.position.set(x, y, z); scene.add(l); R.lights.push(l); return l; };
    R.spot = (from, to, angle, color, i, map, pen = .5) => {
      const l = new T.SpotLight(color, i, 0, angle, pen, 1.6); l.position.set(...from); l.target.position.set(...to); if (map) l.map = map;
      l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = 1; l.shadow.camera.far = 24; l.shadow.bias = -.0006; l.shadow.normalBias = .025; l.shadow.radius = 3;
      scene.add(l, l.target); R.lights.push(l); return l;
    };
    /* Leises Flackern einer Lampe */
    R.flicker = (l, h, amt = .25, speed = 1) => { const b = l.intensity, op = h && h.material.opacity; R.steps.push(t => { const f = 1 - amt * (.5 + .5 * Math.sin(t * 7.3 * speed) * Math.sin(t * 2.1 * speed + 1)) - (Math.sin(t * .61) > .985 ? .5 : 0); l.intensity = b * f; if (h) h.material.opacity = op * f; }); };
    const dust = K.dust(o.W, o.H, o.D, 140, o.dust); scene.add(dust); R.steps.push(dust.userData.step);

    /* ---------- Veränderungen ---------- */
    const push = (typ, key, text, on, off, target, pad) => {
      const c = { id: (o.ort || '') + id + '-' + R.changes.length, room: id, typ, key, text, on, off, target, pad: pad || 1 };
      R.changes.push(c); return c;
    };
    R.turn = (obj, ang, text, key) => { const b = obj.rotation.y; push('dreh', key || obj, text, () => { obj.rotation.y = b + ang; }, () => { obj.rotation.y = b; }, obj); };
    R.gone = (obj, text, key) => push('weg', key || obj, text, () => { obj.visible = false; }, () => { obj.visible = true; }, obj);
    R.pic = (pic, text) => { for (let v = 1; v <= pic.n; v++) push('bild', pic, Array.isArray(text) ? text[v - 1] : text, () => pic.set(v), () => pic.set(0), pic.obj); };
    R.ghost = (kind, x, y, z, ry, text, scale = 1) => {
      const g = at(F.gestalt(kind), x, y, z, ry, scale); g.visible = false; scene.add(g);
      const inner = g.children[0], ph = x * 3 + z;
      R.steps.push(t => { if (g.visible) { inner.rotation.z = Math.sin(t * .7 + ph) * .018; inner.rotation.y = Math.sin(t * .31 + ph) * .05; } });
      push('gestalt', g, text, () => { g.visible = true; }, () => { g.visible = false; }, g);
      return g;
    };
    return R;
  };

  /* Wand mit Öffnungen: holes = [x, y, breite, höhe, bogen] */
  const wall = (W, H, mat, holes = []) => {
    const s = new T.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.closePath();
    for (const [x, y, w, h, arch] of holes) {
      const p = new T.Path(); p.moveTo(x - w / 2, y); p.lineTo(x + w / 2, y);
      if (arch) { p.lineTo(x + w / 2, y + h - w / 2); p.absarc(x, y + h - w / 2, w / 2, 0, PI, false); } else { p.lineTo(x + w / 2, y + h); p.lineTo(x - w / 2, y + h); }
      p.closePath(); s.holes.push(p);
    }
    const g = new T.ShapeGeometry(s, 16), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / W + .5, u.getY(i) / H);
    const m = K.mesh(g, mat); m.castShadow = false; return m;
  };
  const shell = (R, floorMat, wallMat, o = {}) => {
    const { W, D, H, side } = R.o;
    const f = K.mesh(new T.PlaneGeometry(W, D), floorMat); f.rotation.x = -PI / 2; f.castShadow = false;
    const c = K.mesh(new T.PlaneGeometry(W, D), o.ceil || K.mat(0x1b1d1c)); c.rotation.x = PI / 2; c.position.y = H; c.castShadow = false;
    const b = wall(W, H, wallMat, o.back); b.position.z = -D / 2;
    const s = wall(D, H, o.sideMat || wallMat, o.side); s.rotation.y = side === 'L' ? -PI / 2 : PI / 2; s.position.x = side === 'L' ? W / 2 : -W / 2;
    if (o.both) { const q = wall(D, H, o.sideMat || wallMat, o.other); q.rotation.y = side === 'L' ? PI / 2 : -PI / 2; q.position.x = side === 'L' ? -W / 2 : W / 2; R.add(q); }
    /* Schattenfugen an den Kanten */
    R.add(f, c, b, s, blob(0, -D / 2, W * .62, .75, .01, 1.1), blob(side === 'L' ? W / 2 : -W / 2, 0, 1.1, .75, .011, D * .62));
  };
  /* Gang hinter einer Öffnung */
  const passage = (R, x, y, z, w, h, d, color, ry = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color, roughness: 1, side: T.BackSide })); const g = group(m); m.position.set(0, h / 2, -d / 2 - .01); m.receiveShadow = true; g.position.set(x, y, z); g.rotation.y = ry; R.add(g); return g; };
  const archTrim = (w, h, m, t = .16) => { const g = group(box(t, h - w / 2, .2, m, -w / 2 - t / 2, 0, .06), box(t, h - w / 2, .2, m, w / 2 + t / 2, 0, .06), ring(w / 2 + t / 2, t / 2, m, 0, h - w / 2, .06, PI), box(t * 1.5, t * 1.8, .28, m, 0, h + t * .1, .06)); return g; };

  /* ---------- Kleinteile ---------- */
  const vase = (m, s = 1, k = 0) => { const p = [[[0, 0], [.16, 0], [.14, .05], [.24, .3], [.3, .55], [.26, .78], [.13, .95], [.12, 1.05], [.18, 1.12]], [[0, 0], [.12, 0], [.1, .04], [.2, .25], [.22, .45], [.1, .72], [.08, .9], [.15, 1.0]], [[0, 0], [.1, 0], [.07, .1], [.2, .3], [.24, .5], [.18, .62], [.2, .66]]][k]; const l = lathe(p, m); l.scale.setScalar(s); return group(l); };
  const bench = (w, seat, leg) => bake(group(box(w, .1, .52, seat, 0, .4, 0), box(w - .1, .06, .42, leg, 0, .34, 0), box(.07, .34, .4, leg, -w / 2 + .15, 0, 0), box(.07, .34, .4, leg, w / 2 - .15, 0, 0)));
  const post = () => { const m = K.std().brass; return bake(group(cyl(.15, .17, .03, m), cyl(.022, .022, .9, m, 0, .03, 0, 10), ball(.045, m, 0, .96, 0))); };
  const rope = (a, b) => { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([K.lerp(a[0], b[0], t), .86 - Math.sin(t * PI) * .22, K.lerp(a[1], b[1], t)]); } return path(pts, .022, K.std().velvet); };
  const longcase = () => { const m = K.std(), g = group(box(.56, .3, .36, m.woodDark), box(.4, 1.15, .28, m.wood, 0, .3, 0), box(.56, .56, .36, m.woodDark, 0, 1.45, 0), box(.64, .07, .42, m.woodDark, 0, 2.0, 0), cone(.05, .16, m.brass, 0, 2.07, 0), box(.22, .8, .02, m.black, 0, .48, .145), cyl(.075, .075, .015, m.brass, 0, .62, .16)); const f = cyl(.2, .2, .02, K.mat(0xd9ceb0), 0, 0, 0); f.rotation.x = PI / 2; f.position.set(0, 1.73, .19); g.add(f, limb([0, 1.73, .205], [.07, 1.83, .205], .01, .006, m.black), limb([0, 1.73, .205], [-.05, 1.6, .205], .01, .006, m.black)); return bake(g); };
  const palm = () => { const m = K.std(), g = group(vase(K.mat(0x7a4a2c, { roughness: .8 }), .55, 0)), r = K.rng(5); for (let i = 0; i < 13; i++) { const a = i * 2.4, l = .7 + r() * .5, b = .5 + r() * .8, pts = []; for (let k = 0; k <= 5; k++) { const t = k / 5; pts.push([Math.sin(a) * l * t * .8, .6 + b * Math.sin(t * 2.2) * .9, Math.cos(a) * l * t * .8]); } g.add(path(pts, .011, m.leaf)); for (let k = 1; k <= 5; k++) for (const s of [-1, 1]) { const q = pts[k], f = ball(.12, m.leaf, q[0] + Math.cos(a) * s * .08, q[1] - .03, q[2] - Math.sin(a) * s * .08, .28, .1, 1.25); f.rotation.set(.3, a + s * .8, 0); g.add(f); } } return bake(g); };
  const deskLamp = shade => { const m = K.std(); return bake(group(cyl(.1, .12, .03, m.brass), cyl(.013, .013, .32, m.brass, 0, .03, 0, 8), lathe([[.05, 0], [.17, -.13], [.165, -.135], [.045, -.01]], K.mat(shade, { side: T.DoubleSide, emissive: shade, emissiveIntensity: .5 }), 0, .44, 0))); };
  const windowPane = (w, h, cols, rows, color, frame) => { const g = group(), p = K.mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: K.tex(64, 128, (q, a, b) => { const l = q.createLinearGradient(0, 0, 0, b); l.addColorStop(0, color[0]); l.addColorStop(1, color[1]); q.fillStyle = l; q.fillRect(0, 0, a, b); }) }), 0, h / 2, .01); p.castShadow = false; g.add(p); for (let i = 0; i <= cols; i++) g.add(box(i % cols ? .05 : .12, h, .1, frame, -w / 2 + w * i / cols, 0, .04)); for (let i = 0; i <= rows; i++) g.add(box(w + .12, i % rows ? .05 : .12, .1, frame, 0, h * i / rows - .03, .04)); return bake(g); };
  const vitrine = (w, h, d, wood = K.std().woodDark) => bake(group(box(w, .75, d, wood), box(w + .06, .05, d + .06, wood, 0, .75, 0), box(w, h, d, K.std().glass, 0, .8, 0), box(w + .02, .025, .025, K.std().brass, 0, .8 + h, d / 2), box(w + .02, .025, .025, K.std().brass, 0, .8 + h, -d / 2), box(.025, .025, d, K.std().brass, -w / 2, .8 + h, 0), box(.025, .025, d, K.std().brass, w / 2, .8 + h, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => box(.022, h, .022, K.std().brass, a * w / 2, .8, b * d / 2))));
  const sheet = (w, h, d, bumps) => { /* Tuch über Möbeln */ const n = 26, G = new T.PlaneGeometry(1, 1, n, n), p = G.attributes.position, r = K.noise(64, 4, 5); for (let i = 0; i < p.count; i++) { let u = p.getX(i) * 2, v = p.getY(i) * 2; const e = Math.max(Math.abs(u), Math.abs(v)), k = Math.max(0, (e - .62) / .38), nz = r[((u * 28 + 32 | 0) & 63) + ((v * 28 + 32 | 0) & 63) * 64]; const top = h * (bumps ? bumps(u, v) : 1); const y = top * (1 - k ** 1.4) + (k > 0 ? .02 : (nz - .5) * .1); const fl = 1 + (k > 0 ? Math.sin((u - v) * 14 + (u + v) * 9) * .05 * k : 0); p.setXYZ(i, u * w / 2 * fl * (.72 + .28 * Math.min(1, e + k)), Math.max(.01, y), -v * d / 2 * fl * (.72 + .28 * Math.min(1, e + k))); } G.computeVertexNormals(); return K.mesh(G, K.std().cloth); };
  const wallAt = (R, o, along, y) => { const { W, D, side } = R.o; o.position.set(side === 'L' ? W / 2 - .02 : -W / 2 + .02, y, along); o.rotation.y = side === 'L' ? -PI / 2 : PI / 2; return R.add(o); };
  const picLamp = (R, x, y, z, ry, color = 0xffc27a) => { const m = K.std(); const g = at(group(limb([0, 0, 0], [0, .1, .26], .012, .012, m.brass), limb([-.2, .1, .26], [.2, .1, .26], .03, .03, m.brass), box(.36, .012, .03, K.glow(color, 1.1), 0, .065, .26)), x, y, z, ry); R.add(g, halo(x + Math.sin(ry) * .3, y, z + Math.cos(ry) * .3, 1.1, color, .22)); };

  /* Abschluss: Blickpunkte für Vergleichsbilder, Zurücksetzen, Takt */
  const finish = rooms => {
    for (const R of rooms) {
      R.scene.updateMatrixWorld(true);
      for (const c of R.changes) {
        const hid = !c.target.visible; if (hid) c.target.visible = true;
        const b = new T.Box3().setFromObject(c.target); c.center = b.getCenter(new T.Vector3()); c.size = b.getSize(new T.Vector3()).length(); if (hid) c.target.visible = false;
      }
      R.reset = () => R.changes.forEach(c => c.off());
      R.step = t => { for (const f of R.steps) f(t); };
    }
    return rooms;
  };
  GS.bau = { start, wall, shell, passage, archTrim, vase, bench, post, rope, longcase, palm, deskLamp, windowPane, vitrine, sheet, wallAt, picLamp, finish };
  GS.places = {};

  GS.places.museum = () => {
    const S = K.std(), rooms = [];

    /* ================= 1  Eingangshalle ================= */
    {
      const R = start(1, 'Eingangshalle', { W: 12, D: 10, H: 5.8, side: 'L', eye: [-5.3, 4.35, 4.35], look: [-.1, 1.45, -2.6], fov: 59, sky: 0x7fa2a8, ambient: .5, tint: [.92, 1.02, 1.04], sat: .7 });
      const tw = K.wallTex(12, 5.8, { base: '#5d6a62', panel: '#3a2617', panelH: 1.35, panelW: 1.1 });
      const tiles = K.checker('#c9c0aa', '#23272a'); tiles.repeat.set(4.8, 4);
      shell(R, K.mat(0xffffff, { map: tiles, roughness: .28, envMap: K.env, envMapIntensity: .35 }), K.mat(0xffffff, { map: tw }), { back: [[0, 1.6, 2.3, 2.9, true]], side: [[.4, 0, 2.3, 2.9]] });
      /* Treppe mit Podest und Gang */
      const st = []; for (let i = 0; i < 8; i++) { st.push(box(3.7, .2 * (i + 1), .34, S.marble, 0, 0, -1.55 - i * .32)); st.push(box(1.9, .02, .35, S.velvet, 0, .2 * (i + 1), -1.545 - i * .32)); st.push(box(1.9, .19, .02, S.velvet, 0, .2 * i + .005, -1.375 - i * .32)); }
      st.push(box(3.7, 1.6, 1.0, S.marble, 0, 0, -4.5), box(1.9, .02, 1.0, S.velvet, 0, 1.6, -4.5), box(1.9, .015, 2.1, S.velvet, 0, .001, -.35));
      for (const s of [-1, 1]) {
        st.push(box(.34, 1.25, .34, S.woodDark, s * 1.88, 0, -1.4), box(.42, .07, .42, S.woodDark, s * 1.88, 1.25, -1.4), limb([s * 1.88, 1.12, -1.4], [s * 1.88, 2.72, -4.05], .055, .055, S.woodDark), limb([s * 1.88, 2.72, -4.05], [s * 1.88, 2.72, -4.95], .055, .055, S.woodDark));
        for (let i = 0; i < 10; i++) { const z = -1.72 - i * .32, f = Math.min(8, i + 1) * .2; st.push(cyl(.028, .04, 1.02, S.woodDark, s * 1.88, f, z, 8)); }
        st.push(at(archTrim(2.3, 2.9, S.marble), 0, 1.6, -4.98));
        R.add(ball(.13, K.mat(0xffe2b0, { emissive: 0xffb765, emissiveIntensity: 1.1 }), s * 1.88, 1.47, -1.4), halo(s * 1.88, 1.47, -1.4, 1.5, 0xffa95a, .34));
      }
      R.fix(...st);
      passage(R, 0, 1.6, -5, 2.6, 3.2, 3, 0x4a5a5c); R.add(at(windowPane(.7, 1.5, 2, 3, ['#6f98a4', '#35525c'], S.woodDark), 0, 2.4, -7.98));
      R.point(0, 3.6, -6.6, 0x7fb4c4, 3.2, 5);
      /* Portal in der Seitenwand */
      const door = group(box(1.1, 2.75, .1, S.woodDark, -.56, 0, 0), box(1.1, 2.75, .1, S.woodDark, .56, 0, 0), ...[-.56, .56].flatMap(x => [box(.78, .95, .05, S.wood, x, .25, .05), box(.78, 1.1, .05, S.wood, x, 1.4, .05)]), ball(.05, S.brass, -.1, 1.15, .1), ball(.05, S.brass, .1, 1.15, .1), box(.2, 3.05, .24, S.marble, -1.26, 0, .04), box(.2, 3.05, .24, S.marble, 1.26, 0, .04), box(2.9, .2, .3, S.marble, 0, 2.9, .04));
      const dw = at(bake(door), 0, 0, 0); wallAt(R, dw, .4, 0);
      const fan = at(windowPane(2.1, 1.35, 4, 2, ['#a5c9d2', '#6f97a3'], S.woodDark), 0, 0, 0); wallAt(R, fan, .4, 3.25);
      R.spot([12.5, 8.6, 1.5], [.9, .2, -.9], .3, 0xa9d2e2, 420, K.gobo(4, 3));
      R.add(K.beam([5.9, 4.6, -.7], [5.9, 4.6, 1.4], [.2, .05, -2.0], [.2, .05, .6], 0x9fc9d8, .11), K.beam([5.9, 4.5, .4], [5.9, 3.3, .4], [-.4, .3, -.6], [2.2, 0, -.6], 0x9fc9d8, .07));
      /* Empfang */
      const desk = bake(group(box(2.5, .98, .7, S.wood), box(2.66, .07, .84, S.woodDark, 0, .98, 0), ...[-.8, 0, .8].map(x => box(.66, .68, .03, S.woodDark, x, .16, .36)), box(.42, .035, .3, S.leather, -.2, 1.05, .08), box(.38, .02, .27, S.cloth, -.2, 1.085, .08), box(.2, .28, .05, S.brass, .95, 1.05, .1)));
      R.add(at(desk, 3.5, 0, .9, -.5), blob(3.5, .9, 1.9, .7, .014, 1.3));
      const lamp = R.add(at(deskLamp(0x2f7a55), 4.25, 1.05, 1.15, 0, 1.15)); const lh = R.add(halo(4.25, 1.4, 1.15, 1.7, 0xffb46a, .42)); const ll = R.point(4.25, 1.55, 1.15, 0xffa65a, 5.5, 6); R.flicker(ll, lh, .12);
      const bell = R.add(at(bake(group(cyl(.09, .1, .02, S.black), ball(.085, S.brass, 0, .03, 0, 1, .75, 1), ball(.018, S.brass, 0, .105, 0))), 2.85, 1.05, .72, 0, 1.25));
      /* Rüstungen, Bilder, Uhr, Vase */
      const k1 = R.add(at(bake(F.knight(S.steel, { plume: S.velvet })), -2.95, .16, -3.95, .25, 1.12)), k2 = R.add(at(bake(F.knight(S.steel, { plume: S.velvet })), 3.35, .45, -3.75, -.35, 1.12));
      R.fix(box(1.0, .16, .9, S.marbleDark, -2.9, 0, -3.9), box(1.0, .45, .9, S.marbleDark, 3.4, 0, -3.7)); R.add(blob(-2.9, -3.8, .95), blob(3.4, -3.65, .95));
      const gr = P.frame('gruender', 1.25, 1.55, { variants: [1, 2], glow: .1 }); R.add(at(gr.obj, -4.35, 3.0, -4.99)); picLamp(R, -4.35, 4.0, -4.98, 0); R.point(-4.35, 3.7, -4.2, 0xffbd75, 2.4, 4);
      const pl = P.frame('plakat', 1.3, 1.85, { frame: S.black, t: .06, glow: .12 }); R.add(at(pl.obj, 4.85, 3.1, -4.99));
      const clockFace = K.tex(256, 256, g => { g.fillStyle = '#d8ceb2'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.fillStyle = '#1b1512'; g.font = '700 32px "Grenze Gotisch", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i * PI / 6; g.fillText(n, Math.sin(a) * 92, -Math.cos(a) * 92); }); });
      const face = K.mesh(new T.CircleGeometry(.36, 40), K.mat(0xffffff, { map: clockFace, emissive: 0xffffff, emissiveMap: clockFace, emissiveIntensity: .16 }), 0, 0, .06); face.castShadow = false;
      const hh = group(box(.03, .2, .012, S.black, 0, -.02, .08)), mh = group(box(.02, .3, .012, S.black, 0, -.03, .095)); const rim = ring(.38, .045, S.brass, 0, 0, .05);
      const wc = R.add(at(group(face, rim, hh, mh), 0, 5.05, -4.97)); wc.scale.setScalar(.95);
      R.clock = min => { hh.rotation.z = -min / 720 * 2 * PI; mh.rotation.z = -(min % 60) / 60 * 2 * PI; };
      const vs = R.add(at(vase(K.mat(0xffffff, { map: K.marble(0x274a63, 0xc8d4d6, 14), roughness: .2, envMap: K.env, envMapIntensity: .5 }), 1.2), -1.35, 0, 1.75)); R.add(blob(-1.35, 1.75, .7));
      const pm = R.add(at(palm(), -5.15, 0, -2.6, 0, 1.25)); R.add(blob(-5.1, -2.6, .75));
      const umb = R.add(at(bake(group(cyl(.17, .14, .6, S.brass), path([[.05, .1, 0], [.1, .95, .02], [.16, 1.0, .02], [.17, .92, .02]], .014, S.woodDark), path([[-.05, .1, .04], [-.1, .9, .06], [-.16, .97, .06], [-.19, .9, .06]], .014, S.woodDark), limb([.02, .3, -.05], [.05, .86, -.1], .035, .012, S.black))), 3.35, 0, -1.35, 0, 1.35)); R.add(blob(3.35, -1.35, .5));
      R.add(at(bench(1.7, S.velvet, S.woodDark), -4.1, 0, -.6, PI / 2 + .1), blob(-4.1, -.6, .7, .6, .013, 1.2));

      R.turn(k1, 1.75, 'Die linke Rüstung hat sich weggedreht.'); R.turn(k2, -1.9, 'Die rechte Rüstung starrt zur Wand.');
      R.pic(gr, ['Der Museumsgründer blickt auf seinem Porträt in die andere Richtung.', 'Der Museumsgründer ist aus seinem Porträt verschwunden.']); R.pic(pl, 'Die Maske auf dem Plakat ist schwarz geworden und lacht.');
      R.gone(vs, 'Die blaue Bodenvase ist verschwunden.'); R.gone(umb, 'Der Schirmständer neben der Treppe ist verschwunden.'); R.gone(wc, 'Die Wanduhr über der Treppe ist verschwunden.'); R.gone(pm, 'Die Palme ist verschwunden.');
      R.ghost('lang', .35, 1.62, -5.5, .0, 'Am oberen Ende der Treppe stand jemand.', 1.02); R.ghost('hut', 2.35, 0, -.35, -.75, 'Neben dem Empfang stand ein Mann mit Hut.', 1.02); R.ghost('dame', -3.0, 0, -2.0, .8, 'Neben der Treppe stand eine blasse Dame.');
      rooms.push(R);
    }

    /* ================= 2  Skulpturensaal ================= */
    {
      const R = start(2, 'Skulpturensaal', { W: 12, D: 11, H: 6, side: 'R', eye: [5.4, 4.6, 4.9], look: [-.45, 1.3, -1.9], fov: 55, sky: 0x8c95b8, ambient: .42, tint: [.95, .97, 1.08], sat: .55, dust: 0xd5dbee });
      const tw = K.wallTex(12, 6, { base: '#4a4d5e', panel: '#2d2e3a', panelH: .9, panelW: 1.6 });
      const slab = K.checker('#8b8a92', '#74737c'); slab.repeat.set(3, 2.75);
      shell(R, K.mat(0xffffff, { map: slab, roughness: .35, envMap: K.env, envMapIntensity: .25 }), K.mat(0xffffff, { map: tw }), { back: [[2.35, 0, 1.7, 3.3, true]] });
      passage(R, 2.35, 0, -5.5, 2.2, 3.6, 3, 0x3c4152); R.point(3.0, 2.6, -7.4, 0x9aa8dc, 6, 5); R.fix(at(archTrim(1.7, 3.3, S.marble), 2.35, 0, -5.48));
      R.spot([1.2, 11.5, .4], [-.9, 0, -1.5], .4, 0xbcc9f0, 330, K.gobo(3, 3), .4);
      R.add(K.beam([-2.4, 6, -2.9], [1.4, 6, -2.9], [-3.6, 0, -3.2], [1.6, 0, -3.2], 0xb4c2ee, .1), K.beam([-1.9, 6, -1.2], [1.9, 6, -1.2], [-3.2, 0, -1.0], [2.0, 0, -1.0], 0xb4c2ee, .085));
      const cols = []; for (const x of [-4.5, -1.15, .95, 3.8]) { const f = lathe([[0, 0], [.46, 0], [.46, .12], [.36, .2], [.33, .3], [.29, 4.9], [.36, 5.05], [.46, 5.2], [.46, 5.4]], S.plaster, x, 0, -4.35); cols.push(f, box(1.0, .6, 1.0, S.plaster, x, 5.4, -4.35)); R.add(blob(x, -4.35, .8, .7)); } cols.push(box(12, .5, .9, S.plaster, 0, 5.75, -4.35)); R.fix(...cols);
      /* Statuen */
      const ped = (x, z, h, w, m = S.marbleDark) => { R.add(at(F.pedestal(h, w, m), x, 0, z), blob(x, z, w * 1.25, .75)); return h; };
      const s1 = R.add(at(bake(F.robed(S.marble, { sash: true, armR: [[.22, 1.4, 0], [.42, 1.62, .06], [.46, 1.98, .16]], armL: [[-.22, 1.4, 0], [-.34, 1.14, .1], [-.16, 1.02, .28]], head: { hair: 'bun', laurel: true, pitch: -.12 } })), -.5, ped(-.5, -1.2, .85, .85), -1.2, .35, 1.18));
      const torch = bake(group(limb([.46, 1.85, .16], [.47, 2.2, .2], .02, .03, S.marble), lathe([[.02, 0], [.08, .08], [.09, .12]], S.marble, .47, 2.18, .2))); torch.scale.setScalar(1); s1.add(torch);
      const s2 = R.add(at(bake(F.angel(S.marble)), -4.35, ped(-4.35, -1.7, .7, 1.0), -1.7, .75, 1.12));
      const s3 = R.add(at(bake(F.athlete(S.bronze)), 3.95, ped(3.95, -1.6, .6, .95), -1.6, -.2, 1.05));
      const s4 = R.add(at(bake(F.lion(S.marble)), -2.6, ped(-2.6, 1.55, .4, 1.0, S.marbleDark), 1.55, .9, 1.0)); s4.position.y = .4;
      R.fix(at(box(1.05, .4, 2.1, S.marbleDark), -2.6, 0, 1.4, .9));
      const b1 = at(bake(F.bust(S.marble, { head: { hair: 'curls', beard: true, laurel: true }, base: S.marbleDark })), -1.0, ped(-1.0, 2.95, .95, .46, S.plaster), 2.95, .95, 1.25), b2 = at(bake(F.bust(S.marble, { head: { hair: 'bun' }, base: S.marbleDark })), .1, ped(.1, -3.25, 1.2, .48, S.plaster), -3.25, .45, 1.3), b3 = at(bake(F.bust(S.bronze, { head: { hair: 'short' }, base: S.marbleDark })), 3.35, ped(3.35, 1.15, 1.0, .46, S.plaster), 1.15, .5, 1.25);
      R.add(b1, b2, b3);
      const am = R.add(at(vase(K.mat(0xffffff, { map: K.rough(0x9a5230, .3, 91), roughness: .7 }), 1.05, 1), .95, .5, .75)); R.fix(at(cyl(.36, .4, .5, S.marbleDark), .95, 0, .75)); R.add(blob(.95, .75, .65));
      const bn = R.add(at(bench(1.8, S.marbleDark, S.granite), 1.75, 0, -1.55, .1)); R.add(blob(1.75, -1.55, 1.2, .55, .013, .55));
      const sd = P.frame('studie', 1.55, 2.05, { variants: [1, 2], frame: S.woodDark, t: .08, glow: .08 }); wallAt(R, sd.obj, .05, 2.7);
      R.point(-5.2, 3.6, -1.2, 0xffb87a, 3, 5);
      R.fix(at(F.pedestal(.42, .8, S.marbleDark), -4.75, 0, .35)); R.add(blob(-4.75, .35, .9));

      R.turn(s1, 2.2, 'Die Fackelträgerin hat sich umgedreht.'); R.turn(s2, -1.5, 'Der Engel hat sich abgewendet.'); R.turn(s3, 2.0, 'Der Diskuswerfer steht andersherum.'); R.turn(s4, 1.9, 'Der Marmorlöwe hat sich gedreht.'); R.turn(b2, 2.6, 'Die Frauenbüste blickt zur Wand.');
      R.pic(sd, ['Die Figur auf der Kohlestudie hebt plötzlich die Arme.', 'Die Figur ist aus der Kohlestudie verschwunden.']);
      R.gone(am, 'Die Amphore ist von ihrem Sockel verschwunden.'); R.gone(b3, 'Die Bronzebüste im Vordergrund fehlt.'); R.gone(bn, 'Die Steinbank ist verschwunden.'); R.gone(b1, 'Die Büste des Dichters fehlt.');
      R.ghost('lang', 2.45, 0, -6.1, -.1, 'Im Durchgang stand eine viel zu große Gestalt.', 1.05); R.ghost('dame', -4.75, .42, .35, .9, 'Auf dem leeren Sockel stand jemand.'); R.ghost('hut', 1.55, 0, -3.7, .35, 'Neben der Säule stand ein Mann mit Hut.', 1.04);
      rooms.push(R);
    }

    /* ================= 3  Gemäldegalerie ================= */
    {
      const R = start(3, 'Gemäldegalerie', { W: 12, D: 8.6, H: 4.9, side: 'L', eye: [-5.2, 3.5, 3.75], look: [.45, 1.55, -2.2], fov: 63, sky: 0xa08078, ground: 0x1a0d08, ambient: .4, tint: [1.05, .97, .94], sat: .74, fog: 0x0a0605, dust: 0xffe2c0 });
      const damask = (g, w, h, s) => { const r = .5 * s; for (let y = -1; y * r * 1.4 < h; y++) for (let x = -1; x * r < w; x++) { g.save(); g.translate((x + (y & 1) * .5) * r, y * r * 1.4); g.fillStyle = 'rgba(255,150,120,.1)'; g.beginPath(); g.ellipse(0, 0, r * .17, r * .34, 0, 0, 7); g.fill(); for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * r * .26, r * .06, r * .1, r * .26, q * .6, 0, 7); g.fill(); } g.beginPath(); g.arc(0, -r * .48, r * .07, 0, 7); g.fill(); g.restore(); } };
      const tw = K.wallTex(12, 4.9, { base: '#64202a', panel: '#2a160f', panelH: .95, panelW: 1.2, pattern: damask });
      const ft = K.wood('#6d4526', '#22100a', 6, 17); ft.repeat.set(5, 3.5);
      shell(R, K.mat(0xffffff, { map: ft, roughness: .38, envMap: K.env, envMapIntensity: .2 }), K.mat(0xffffff, { map: tw }), { side: [[-2.85, 0, 1.4, 2.9, true]] });
      passage(R, 6, 0, -2.85, 1.9, 3.2, 3, 0x5a4640, -PI / 2); R.point(8.2, 2.7, -2.6, 0x9fc0c8, 18, 5); wallAt(R, bake(archTrim(1.4, 2.9, S.woodDark)), -2.85, 0);
      const zb = -4.29, da = P.frame('dame', 1.35, 1.75, { glow: .07 }), la = P.frame('landschaft', 2.7, 1.7, { glow: .07, t: .15 }), ka = P.frame('kaufmann', 1.65, 2.05, { glow: .14 }), se = P.frame('seestueck', 2.1, 1.4, { glow: .2 }), ma = P.frame('maedchen', 1.2, 1.55, { glow: .16 }), stl = P.frame('stillleben', 1.85, 1.4, { glow: .14 });
      R.add(at(da.obj, -3.7, 2.55, zb), at(la.obj, -.95, 2.6, zb), at(ka.obj, 1.85, 2.55, zb), at(stl.obj, 4.5, 2.5, zb)); wallAt(R, se.obj, -.55, 2.6); wallAt(R, ma.obj, 1.4, 2.55);
      picLamp(R, -.95, 3.72, zb, 0); picLamp(R, -3.7, 3.7, zb, 0); picLamp(R, 1.85, 3.85, zb, 0); picLamp(R, 5.99, 3.6, -.55, -PI / 2);
      const p1 = R.point(-1.05, 3.5, -3.3, 0xffbb78, 6, 5.5), p2 = R.point(5.0, 3.4, -.2, 0xffbb78, 5, 6), p3 = R.point(2.7, 3.4, -3.3, 0xffbb78, 4.5, 5); R.flicker(p3, null, .18, 1.3);
      R.spot([-1.5, 8.5, 5.5], [2.2, 0, -1.4], .5, 0xffc89a, 95, null, .9);
      R.add(K.beam([-1.9, 3.65, -4.0], [-.2, 3.65, -4.0], [-2.7, 1.5, -3.9], [.6, 1.5, -3.9], 0xffbf80, .12));
      const sofa = R.add(at(bake(group(box(2.3, .16, .85, S.velvet, 0, .34, 0), box(2.36, .08, .9, S.woodDark, 0, .27, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cyl(.04, .025, .27, S.woodDark, a * 1.05, 0, b * .36)), ...[-.75, 0, .75].flatMap(x => [-.2, .2].map(z => ball(.02, S.black, x, .5, z))))), .1, 0, -.35, .08)); R.add(blob(.1, -.35, 1.5, .6, .013, .8));
      const ps = [[-2.35, -3.0], [-.75, -2.85], [.85, -3.0]], po = ps.map(([x, z]) => R.add(at(post(), x, 0, z))); R.add(...ps.map(([x, z]) => blob(x, z, .26, .6)));
      const rp = R.fix(rope(ps[0], ps[1]), rope(ps[1], ps[2]));
      const db = K.metal(0x9a8350, .45), dn = R.add(at(bake(F.robed(db, { armR: [[.22, 1.4, 0], [.36, 1.66, .05], [.12, 1.98, .08]], armL: [[-.22, 1.4, 0], [-.44, 1.36, .12], [-.66, 1.5, .2]], head: { hair: 'bun', roll: .15 } })), 3.1, .6, -2.65, -.7, .8)); R.add(at(F.pedestal(.6, .6, S.marbleDark), 3.1, 0, -2.65), blob(3.1, -2.65, .75));
      const rb = R.add(at(bake(F.bust(S.marble, { head: { hair: 'short', beard: true }, base: S.marbleDark })), -1.55, .85, 1.85, -.6, 1.2)); R.add(at(F.pedestal(.85, .46, S.marbleDark), -1.55, 0, 1.85), blob(-1.55, 1.85, .65));
      const cand = R.add(at(bake(group(cyl(.15, .2, .06, S.brass), cyl(.03, .03, 1.35, S.brass, 0, .06, 0, 10), ball(.055, S.brass, 0, .75, 0), ...[-1, 0, 1].flatMap(s => [path([[0, 1.3, 0], [s * .16, 1.24, 0], [s * .24, 1.42, 0]], .016, S.brass), cyl(.05, .03, .04, S.brass, s * .24, 1.42 + (s ? 0 : .1), 0), cyl(.022, .022, .22, S.cloth, s * .24, 1.46 + (s ? 0 : .1), 0, 10)]))), .74, 0, -3.92, .1, 1.15)); R.add(blob(.74, -3.92, .4));
      const chair = R.add(at(bake(group(box(.5, .07, .48, S.velvet, 0, .44, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cyl(.028, .025, .44, S.woodLight, a * .21, 0, b * .2, 8)), box(.06, .62, .04, S.woodLight, -.22, .5, -.22), box(.06, .62, .04, S.woodLight, .22, .5, -.22), box(.5, .12, .04, S.woodLight, 0, 1.06, -.22), box(.36, .34, .03, S.velvet, 0, .62, -.22))), 5.3, 0, -.75, -PI / 2, 1.15)); R.add(blob(5.3, -.75, .6));

      R.turn(dn, 2.5, 'Die bronzene Tänzerin hat sich umgedreht.'); R.turn(rb, 2.2, 'Die Marmorbüste hat sich weggedreht.');
      R.pic(da, 'Die Dame mit der Halskrause blickt in die andere Richtung.'); R.pic(la, 'Im gemalten Haus brennt Licht, und auf dem Weg steht jemand.'); R.pic(ka, 'Der Kaufmann ist bleich geworden und starrt dich mit leeren Augen an.'); R.pic(se, 'Das Schiff auf dem Seestück ist gesunken.'); R.pic(ma, 'Das Mädchen ist aus seinem Bild verschwunden.'); R.pic(stl, 'Auf dem Stillleben brennt die Kerze, statt Obst liegt dort ein Schädel.');
      R.gone(sofa, 'Die Sitzbank ist verschwunden.'); R.gone(cand, 'Der Kerzenständer an der Wand fehlt.'); R.gone(chair, 'Der Stuhl unter dem Seestück ist verschwunden.');
      R.ghost('lang', 6.5, 0, -2.8, -1.35, 'Im Durchgang stand eine viel zu große Gestalt.', 1.12); R.ghost('sitz', -.45, .0, -.3, .1 + PI, 'Auf der Sitzbank saß jemand und betrachtete die Bilder.', 1.05); R.ghost('dame', -2.75, 0, -3.65, -.2, 'Zwischen zwei Gemälden stand eine blasse Dame.');
      rooms.push(R);
    }

    /* ================= 4  Ägyptische Kammer ================= */
    {
      const R = start(4, 'Ägyptische Kammer', { W: 10, D: 9, H: 4.8, side: 'R', eye: [4.4, 3.75, 3.9], look: [-.45, 1.2, -1.9], fov: 57, sky: 0xa89468, ground: 0x1c1208, ambient: .36, tint: [1.06, 1.0, .88], sat: .72, fog: 0x0b0804, dust: 0xffe0a8 });
      const glyphs = (g, w, h, s) => {
        const r = K.rng(31), bh = .6 * s; for (let y = 0; y * bh < h; y++) for (let x = -1; x * bh * 2 < w; x++) { g.fillStyle = `rgba(${r() > .5 ? '255,220,160' : '40,20,0'},${r() * .13})`; g.fillRect((x + (y & 1) * .5) * bh * 2, y * bh, bh * 2, bh); g.strokeStyle = 'rgba(30,15,0,.5)'; g.lineWidth = 2; g.strokeRect((x + (y & 1) * .5) * bh * 2, y * bh, bh * 2, bh); }
        const y0 = h * .15, H = .5 * s; g.fillStyle = 'rgba(30,70,72,.5)'; g.fillRect(0, y0 - 6, w, 5); g.fillRect(0, y0 + H + 2, w, 5); g.fillStyle = g.strokeStyle = 'rgba(45,24,6,.8)'; g.lineWidth = 3;
        for (let x = 10; x < w; x += H * .62) { const k = r() * 7 | 0, c = y0 + H / 2; g.beginPath(); if (k === 0) { g.ellipse(x + 12, c, 13, 7, 0, 0, 7); g.moveTo(x + 15, c); g.arc(x + 12, c, 4, 0, 7); } else if (k === 1) { g.arc(x + 12, c - 10, 7, 0, 7); g.moveTo(x + 12, c - 3); g.lineTo(x + 12, c + 18); g.moveTo(x + 2, c + 3); g.lineTo(x + 22, c + 3); } else if (k === 2) { g.moveTo(x, c + 14); g.lineTo(x + 12, c - 14); g.lineTo(x + 24, c + 14); g.closePath(); } else if (k === 3) { for (let i = 0; i < 3; i++) { g.moveTo(x, c - 10 + i * 10); for (let q = 1; q < 6; q++) g.lineTo(x + q * 5, c - 10 + i * 10 + (q % 2 ? -4 : 0)); } } else if (k === 4) { g.moveTo(x + 4, c + 16); g.lineTo(x + 4, c - 14); g.lineTo(x + 18, c - 8); g.lineTo(x + 4, c - 2); } else if (k === 5) { g.arc(x + 12, c, 11, 0, 7); g.moveTo(x + 12, c - 11); g.lineTo(x + 12, c + 11); } else { g.rect(x + 2, c - 12, 9, 24); g.rect(x + 14, c - 5, 8, 17); } g.stroke(); }
      };
      const tw = K.wallTex(10, 4.8, { base: '#94713f', pattern: glyphs, crown: 'rgba(255,225,170,.12)' });
      const ft = K.rough(0x7d6038, .35, 81); ft.repeat.set(4, 4);
      shell(R, K.mat(0xffffff, { map: ft, roughness: .95 }), K.mat(0xffffff, { map: tw, roughness: .95 }), { back: [[-.25, .3, 1.7, 2.9]] });
      passage(R, -.25, .3, -4.5, 2.0, 3.0, 2.2, 0x5a4424); const ng = R.point(-.25, 2.5, -5.6, 0x3f9a92, 2.4, 4); R.flicker(ng, null, .3, .5);
      R.fix(box(.36, 3.3, .3, S.sand, -1.3, 0, -4.4), box(.36, 3.3, .3, S.sand, .8, 0, -4.4), box(2.9, .42, .42, S.sand, -.25, 3.2, -4.36), box(3.1, .12, .55, S.sand, -.25, 3.62, -4.34), box(3.2, .15, 1.0, S.sand, -.25, 0, -4.2), box(2.6, .3, .6, S.sand, -.25, 0, -4.4), ball(.14, S.gold, -.25, 3.42, -4.13, 1, 1, .3), ball(.3, K.mat(0x1f5a5e), -.55, 3.42, -4.14, 1, .22, .08), ball(.3, K.mat(0x1f5a5e), .05, 3.42, -4.14, 1, .22, .08));
      R.spot([3.6, 9.5, 5.5], [-.9, 0, -1.6], .42, 0xffd9a0, 150, null, .85);
      /* Wächter */
      const plinth = (x, z, w, h) => { R.add(at(box(w, h, w, S.sand), x, 0, z), blob(x, z, w * 1.1, .75)); };
      plinth(-2.35, -3.5, .85, .4); plinth(1.95, -3.5, .85, .4);
      const a1 = R.add(at(bake(F.anubis(S.black, S.gold)), -2.35, .4, -3.5, .3, 1.16)), a2 = R.add(at(bake(F.anubis(S.black, S.gold)), 1.95, .4, -3.5, .15, 1.16));
      /* Feuerschalen, elektrisch */
      const bowl = (x, z) => { const g = at(bake(group(path([[.18, 0, 0], [0, .55, 0]], .016, S.iron), path([[-.1, 0, .16], [0, .55, 0]], .016, S.iron), path([[-.1, 0, -.16], [0, .55, 0]], .016, S.iron), lathe([[0, .52], [.1, .54], [.22, .66], [.23, .7], [.2, .69], [0, .6]], S.bronze), ball(.15, K.glow(0xff8a3a, 1.2), 0, .66, 0, 1, .35, 1))), x, 0, z, 0, 1.15); R.add(g, blob(x, z, .45)); const h = R.add(halo(x, .88, z, 1.9, 0xff8f45, .45)), l = R.point(x, 1.15, z, 0xff9a50, 6, 6.5); R.flicker(l, h, .3, 1.2 + x * .05); return g; };
      bowl(-3.85, -3.55); bowl(3.75, -2.7);
      /* Steinsarkophag mit verschobenem Deckel */
      const sar = group(box(1.25, .22, 2.7, S.sand), box(1.02, .75, 2.4, S.granite, 0, .22, 0), box(.8, .02, 2.15, S.shade, 0, .965, 0)); R.add(at(bake(sar), -.35, 0, -1.0, .32), blob(-.35, -1.0, 1.25, .8, .013, 1.7));
      const lid = R.add(at(bake(group(box(1.1, .14, 2.5, S.granite, 0, 0, 0), ball(.4, S.granite, 0, .1, -.15, .95, .5, 2.4), ball(.2, S.gold, 0, .16, .88, 1, .8, 1.1), ball(.028, S.shade, -.07, .3, .95), ball(.028, S.shade, .07, .3, .95), limb([-.3, .26, .1], [.12, .33, .42], .05, .05, S.gold), limb([.3, .26, .1], [-.12, .33, .42], .05, .05, S.gold))), -.27, .98, -.98, .32));
      /* aufrechter Mumiensarg */
      const mum = lathe([[0, 0], [.24, 0], [.27, .1], [.24, .45], [.33, 1.1], [.36, 1.4], [.2, 1.62], [.23, 1.78], [.17, 1.98], [0, 2.05]], S.gold, 0, 0, 0, { sz: .62 });
      const mg = group(mum, ...[.3, .55, .8].map(y => ring(.27 + y * .035, .022, K.mat(0x1f5a5e), 0, y, 0)), limb([-.24, 1.3, .16], [.08, 1.14, .24], .045, .04, S.bone), limb([.24, 1.3, .16], [-.08, 1.14, .24], .045, .04, S.bone), ball(.125, S.bone, 0, 1.77, .07, .9, 1.1, .8), ball(.02, S.shade, -.045, 1.79, .165, 1.5, .8, .6), ball(.02, S.shade, .045, 1.79, .165, 1.5, .8, .6), limb([0, 1.68, .15], [0, 1.52, .2], .022, .014, K.mat(0x1f5a5e)), box(.8, .1, .6, S.sand, 0, -.1, 0)); mg.children.slice(1, 4).forEach(q => { q.rotation.x = PI / 2; q.scale.y = .66; });
      const mm = R.add(at(bake(mg), -4.25, .1, -1.6, PI / 2 - .25, 1.08)); R.add(blob(-4.25, -1.6, .7));
      /* Katze, Kanopen, Obelisk, Krug */
      const cp = at(F.pedestal(.85, .5, S.sand), 2.35, 0, -.8), ct = R.add(at(bake(F.cat(S.black, S.gold)), 2.35, .85, -.8, -.2, 1.25)); R.add(cp, blob(2.35, -.8, .7));
      R.add(at(box(2.2, .8, .5, S.sand), 3.35, 0, -4.15)); const heads = ['mensch', 'pavian', 'schakal', 'falke'], jars = heads.map((k, i) => { const g = group(lathe([[0, 0], [.11, 0], [.15, .2], [.16, .32], [.1, .42]], S.bone), ball(.09, S.bone, 0, .48, 0, 1, 1.05, 1), box(.12, .1, .01, K.mat(0x1f5a5e), 0, .18, .148)); if (i === 1) g.add(ball(.05, S.bone, 0, .46, .08)); if (i === 2) g.add(limb([0, .48, .05], [0, .45, .16], .035, .02, S.bone), cone(.025, .1, S.bone, -.045, .53, 0, 6), cone(.025, .1, S.bone, .045, .53, 0, 6)); if (i === 3) { const q = cone(.03, .08, S.gold, 0, .43, .1, 6); q.rotation.x = 1.9; g.add(q); } return R.add(at(bake(g), 2.62 + i * .48, .8, -4.12, -.1, 1.18)); });
      const ob = R.add(at(bake(group(box(.62, .16, .62, S.granite), (() => { const q = K.mesh(new T.CylinderGeometry(.17, .28, 1.9, 4), S.granite, 0, 1.11, 0); q.rotation.y = PI / 4; return q; })(), (() => { const q = K.mesh(new T.ConeGeometry(.17, .24, 4), S.gold, 0, 2.18, 0); q.rotation.y = PI / 4; return q; })())), -2.35, 0, 1.35, .3, 1.0)); R.add(blob(-2.35, 1.35, .7));
      const kr = R.add(at(vase(K.mat(0xffffff, { map: K.rough(0xa8683a, .3, 95), roughness: .85 }), .95, 1), 1.2, 0, .95)); R.add(blob(1.2, .95, .45));
      const pa = P.frame('papyrus', 2.7, 1.35, { frame: S.woodDark, t: .07, glow: .09 }); wallAt(R, pa.obj, .6, 2.5);
      const au = P.frame('auge', 1.5, 1.2, { frame: S.sand, t: .1, glow: .08 }); R.add(at(au.obj, 3.3, 3.0, -4.49));

      R.turn(a1, -1.9, 'Der linke Anubis hat sich gedreht.'); R.turn(a2, 1.8, 'Der rechte Anubis hat sich gedreht.'); R.turn(ct, 2.4, 'Die schwarze Katze blickt woandershin.'); R.turn(mm, 2.7, 'Der stehende Mumiensarg hat sich zur Wand gedreht.');
      R.pic(pa, 'Zwei Figuren auf dem Papyrus haben sich umgedreht.'); R.pic(au, 'Das Horusauge an der Wand hat sich geschlossen.');
      R.gone(jars[2], 'Eine der vier Kanopen ist verschwunden.', 'kanopen'); R.gone(jars[0], 'Die vorderste Kanope ist verschwunden.', 'kanopen'); R.gone(ob, 'Der kleine Obelisk ist verschwunden.'); R.gone(kr, 'Der Tonkrug ist verschwunden.'); R.gone(lid, 'Der Deckel des Sarkophags ist verschwunden.');
      R.ghost('lang', -.2, .3, -5.2, .15, 'In der Grabnische stand eine Gestalt.', 1.05); R.ghost('dame', -1.7, 0, -1.6, .5, 'Hinter dem Sarkophag stand eine blasse Dame.'); R.ghost('hut', -4.35, 0, -.35, .9, 'An der Wand stand ein Mann mit Hut.');
      rooms.push(R);
    }

    /* ================= 5  Naturkundesaal ================= */
    {
      const R = start(5, 'Naturkundesaal', { W: 13, D: 10, H: 6, side: 'L', eye: [-5.8, 4.5, 4.35], look: [.45, 1.65, -1.9], fov: 57, sky: 0x86a48c, ground: 0x12150c, ambient: .42, tint: [.94, 1.05, .95], sat: .62, fog: 0x060a07 });
      const tw = K.wallTex(13, 6, { base: '#33493a', panel: '#2e1d10', panelH: 1.5, panelW: 1.2 }), ft = K.wood('#5b4128', '#1b0f08', 7, 23); ft.repeat.set(5, 4);
      shell(R, K.mat(0xffffff, { map: ft, roughness: .45, envMap: K.env, envMapIntensity: .18 }), K.mat(0xffffff, { map: tw }));
      for (const z of [-2.7, .5]) { const w = windowPane(1.5, 3.1, 3, 5, ['#b4d2c4', '#5f8579'], S.woodDark); wallAt(R, w, z, 1.75); }
      R.spot([13, 9, 1.8], [-.4, .3, -1.6], .31, 0xb6dccb, 420, K.gobo(3, 5)); R.add(K.beam([6.4, 4.7, -3.3], [6.4, 4.7, -2.0], [.5, 0, -4.3], [.5, 0, -2.2], 0xaed4c2, .1), K.beam([6.4, 4.7, -.2], [6.4, 4.7, 1.2], [.6, 0, -1.6], [.6, 0, .6], 0xaed4c2, .11));
      /* Skelett */
      const pl = lathe([[0, 0], [1.0, 0], [1.0, .28], [.94, .34], [0, .34]], S.woodDark); pl.scale.set(1.55, 1, 2.9); R.add(at(group(pl), .3, 0, -1.7, .85), blob(.3, -1.7, 3.1, .7, .013, 2.8)); 
      const top = lathe([[0, 0], [.93, 0], [.93, .03], [0, .05]], S.sand); top.scale.set(1.55, 1, 2.9); R.add(at(group(top), .3, .34, -1.7, .85));
      const D = F.dino(S.bone), dg = at(group(bake(D.body)), .3, .36, -1.7, .85, .98), sk = group(bake(D.skull)); const sp = D.skull.position.clone(); D.skull.position.set(0, 0, 0); sk.position.copy(sp); dg.add(sk); R.add(dg);
      R.fix(cyl(.02, .02, 2.2, S.iron, .1, .36, -1.95, 8), cyl(.02, .02, 2.55, S.iron, 1.15, .36, -1.0, 8));
      const up = R.point(-.6, .75, -.2, 0xffd09a, 4.5, 6.5); R.add(halo(-.6, .5, -.2, .8, 0xffd09a, .3)); R.flicker(up, null, .1);
      /* Hirsch, Eule, Vitrinen */
      R.fix(at(box(1.0, .22, 2.0, S.woodDark), -4.1, 0, -2.3, .55), at(box(.9, .04, 1.9, K.mat(0x3a4a26, { roughness: 1 })), -4.1, .22, -2.3, .55)); R.add(blob(-4.1, -2.3, 1.3, .7));
      const hd = R.add(at(bake(F.deer(K.mat(0xffffff, { map: K.rough(0x7a5534, .3, 101), roughness: .95 }), S.bone)), -4.1, .26, -2.3, .55, .98));
      const vt = R.add(at(vitrine(2.2, .75, .7), 0, 0, 0)); const vg = group(vt, blob(0, 0, 1.6, .7, .013, .8)); R.add(at(vg, 2.5, 0, 2.0, -.95)); const eggs = [-.75, -.25, .25, .75].map((x, i) => { const e = at(group(ball(.13, i % 2 ? S.bone : S.plaster, 0, .19, 0, .82, 1.15, .82), cyl(.09, .11, .05, S.woodDark)), x, .8, 0, 0, 1.35); vg.add(e); return e; });
      R.point(2.2, 1.95, 2.3, 0xffe0b0, 2.4, 3); R.point(-.5, 1.35, -4.3, 0x9fc8b4, 5, 5);
      const pc = R.add(at(bake(group(cyl(.3, .36, .12, S.woodDark), path([[0, .1, 0], [.03, .7, 0], [-.04, 1.25, .03]], [.075, .06, .05], S.woodLight), path([[-.02, 1.1, 0], [.25, 1.32, .05], [.42, 1.35, .02]], [.04, .03, .016], S.woodLight), path([[-.3, 1.25, 0], [.2, 1.27, 0]], [.03, .035], S.woodLight))), 4.7, 0, -.55, 0, 1.12)); R.add(blob(4.7, -.55, .55));
      const ow = R.add(at(bake(F.owl(K.mat(0xffffff, { map: K.rough(0x8a7050, .45, 111, 20), roughness: 1 }))), 4.67, 1.4, -.55, -1.0, 1.85)); R.point(3.6, 2.6, .3, 0xffd9a0, 2.2, 3.2);
      const gl = R.add(at(group(), -3.3, 0, 1.1));
      const gt = K.tex(256, 128, (g, w, h) => { g.fillStyle = '#3f6a70'; g.fillRect(0, 0, w, h); const n = K.noise(256, 4, 66), im = g.getImageData(0, 0, w, h); for (let i = 0; i < w * h; i++) { const v = n[(i / w | 0) * 2 % 256 * 256 + i % w]; if (v > .54) { im.data[i * 4] = 175; im.data[i * 4 + 1] = 145; im.data[i * 4 + 2] = 85; } } g.putImageData(im, 0, 0); });
      { const eq = ring(.45, .028, S.brass, 0, .92, 0); eq.rotation.x = PI / 2; gl.add(bake(group(cyl(.3, .34, .06, S.woodDark), ...[0, 2.1, 4.2].map(a => path([[Math.sin(a) * .28, .05, Math.cos(a) * .28], [Math.sin(a) * .12, .42, Math.cos(a) * .12], [Math.sin(a) * .42, .86, Math.cos(a) * .42]], .026, S.woodDark)), eq, ball(.4, K.mat(0xffffff, { map: gt, roughness: .45 }), 0, .94, 0)))); } R.add(blob(-3.3, 1.1, .65));
      const am = R.add(at(bake((() => { const g = group(box(.5, .08, .24, S.woodDark)), pts = []; for (let i = 0; i <= 46; i++) { const a = i * .36, r = .05 + i * .0072; pts.push([Math.cos(a) * r, .5 + Math.sin(a) * r, 0]); } const rr = pts.map((_, i) => .018 + i * .0017); g.add(path(pts, rr, S.granite)); return g; })()), -2.0, .82, -4.4, -.25, 1.25)); R.add(at(box(.8, .82, .5, S.woodDark), -2.0, 0, -4.4), blob(-2.0, -4.4, .7));
      const ld = R.add(at(bake(group(...[-1, 1].map(s => limb([s * .24, 0, .35], [s * .2, 2.7, -.35], .028, .025, S.woodLight)), ...[...Array(8)].map((_, i) => limb([-.23, .32 + i * .31, .27 - i * .08], [.23, .32 + i * .31, .27 - i * .08], .018, .018, S.woodLight)))), -3.55, 0, -4.55, .1, .95));
      const bf = P.frame('falter', 1.7, 1.25, { frame: S.woodDark, t: .1, glow: .11 }), ex = P.frame('expedition', 1.9, 1.3, { frame: S.black, t: .07, glow: .24 }), ck = P.frame('karte', 2.0, 1.35, { frame: S.woodDark, t: .07, glow: .1 }); R.add(at(bf.obj, 2.75, 3.75, -4.99), at(ex.obj, -3.2, 3.55, -4.99), at(ck.obj, .15, 3.75, -4.99));

      R.turn(sk, -1.15, 'Der Saurierschädel hat sich zur Kamera gedreht.'); R.turn(hd, -2.0, 'Der Hirsch hat sich umgedreht.'); R.turn(ow, 2.6, 'Die Eule blickt nach hinten.');
      R.pic(bf, 'Statt der Schmetterlinge hängt dort ein einziger riesiger Falter mit Augen.'); R.pic(ex, 'Auf dem Expeditionsfoto fehlt der mittlere Forscher.'); R.pic(ck, 'Die Weltkarte hat ein Gesicht bekommen.');
      R.gone(eggs[2], 'Eines der vier Eier in der Vitrine fehlt.'); R.gone(gl, 'Der Globus ist verschwunden.'); R.gone(am, 'Der große Ammonit ist verschwunden.'); R.gone(ld, 'Die Leiter ist verschwunden.');
      R.ghost('lang', -.75, 0, -3.7, -.3, 'An der Wand hinter dem Skelett stand eine viel zu große Gestalt.', 1.15); R.ghost('hut', 3.75, 0, .35, -1.1, 'Im Mondlicht stand ein Mann mit Hut.', 1.03); R.ghost('dame', -2.75, 0, -3.5, -.2, 'Hinter dem Hirsch stand eine blasse Dame.');
      rooms.push(R);
    }

    /* ================= 6  Depot ================= */
    {
      const R = start(6, 'Depot', { W: 9.6, D: 8.4, H: 4, side: 'R', eye: [4.25, 3.1, 3.7], look: [-.4, 1.05, -1.7], fov: 60, sky: 0x8a8576, ground: 0x15110c, ambient: .4, tint: [1.02, 1.0, .92], sat: .55, fog: 0x080706, haze: .045, dust: 0xffe8c0 });
      const bricks = (g, w, h, s) => { const r = K.rng(77), bh = .13 * s, bw = .32 * s; for (let y = 0; y * bh < h; y++) for (let x = -1; x * bw < w; x++) { const q = r(); g.fillStyle = `rgb(${88 + q * 34},${78 + q * 26},${68 + q * 22})`; g.fillRect((x + (y & 1) * .5) * bw + 1, y * bh + 1, bw - 2, bh - 2); } };
      const tw = K.wallTex(9.6, 4, { base: '#3a342e', pattern: bricks, crown: false }), ft = K.rough(0x5d5a54, .4, 121, 5); ft.repeat.set(3, 3);
      shell(R, K.mat(0xffffff, { map: ft, roughness: .8 }), K.mat(0xffffff, { map: tw, roughness: 1 }), { side: [[-1.4, 0, 1.2, 2.4]] });
      passage(R, -4.8, 0, 1.4, 1.7, 2.7, 2.4, 0x5b5a56, PI / 2); R.point(-6.6, 2.1, 1.9, 0x8fc0b6, 7, 4.5); wallAt(R, bake(group(box(.12, 2.5, .2, S.iron, -.66, 0, 0), box(.12, 2.5, .2, S.iron, .66, 0, 0), box(1.44, .14, .2, S.iron, 0, 2.4, 0))), 1.4, 0);
      R.fix(limb([-4.8, 3.6, -3.7], [4.8, 3.6, -3.7], .07, .07, S.iron), limb([-4.8, 3.35, -3.85], [4.8, 3.35, -3.85], .04, .04, S.iron), limb([-3.9, 3.6, -3.7], [-3.9, 0, -3.9], .06, .06, S.iron));
      /* Glühbirne */
      const cord = group(cyl(.008, .008, 1.05, S.black, 0, -1.05, 0, 6), cyl(.035, .03, .1, S.black, 0, -1.15, 0), ball(.065, K.glow(0xffcf8a, 1.6), 0, -1.22, 0, 1, 1.2, 1), lathe([[.05, 0], [.26, -.14], [.255, -.145], [.045, -.01]], K.mat(0x26382f, { side: T.DoubleSide, roughness: .4 }), 0, -1.06, 0)); cord.position.set(-.4, 4, -.9); R.add(cord); cord.children.forEach(c => { c.castShadow = false; });
      const bl = R.spot([-.4, 2.85, -.9], [-.4, 0, -.95], 1.28, 0xffc88a, 26, null, .5); bl.shadow.camera.near = .25; const bh = R.add(halo(-.4, 2.77, -.9, 1.9, 0xffc27a, .55)), bp = R.point(-.4, 2.6, -.9, 0xffc88a, 4.5, 8); R.flicker(bp, bh, .2, 1.7); R.steps.push(t => { cord.rotation.z = Math.sin(t * .9) * .02; });
      /* Regal */
      const sh = []; for (const x of [-3.2, -.95, 1.3, 3.55]) sh.push(box(.07, 2.85, .07, S.iron, x, 0, -3.95), box(.07, 2.85, .07, S.iron, x, 0, -3.3)); for (const y of [.25, 1.12, 1.98, 2.8]) sh.push(box(6.85, .05, .72, S.woodDark, .18, y, -3.62)); R.fix(...sh); R.add(blob(.18, -3.6, 4.1, .8, .013, .9));
      const crate = (w, h, d) => bake(group(box(w, h, d, S.woodLight), ...[-1, 1].flatMap(s => [box(.05, h, .02, S.wood, s * (w / 2 - .03), 0, d / 2 + .01), box(w, .05, .02, S.wood, 0, s > 0 ? h - .05 : 0, d / 2 + .012)])));
      R.add(at(crate(.7, .5, .5), -2.7, .3, -3.6, .04), at(crate(.55, .4, .5), -1.75, .3, -3.6, -.05), at(crate(.8, .55, .5), .1, 1.17, -3.62), at(crate(.6, .42, .5), 2.95, 2.03, -3.6, .06), at(crate(.75, .5, .5), 2.0, .3, -3.6), at(vase(S.plaster, .55, 0), 3.05, .3, -3.6), at(vase(S.bone, .5, 1), -1.6, 2.03, -3.6), at(vase(S.granite, .5, 2), -1.15 + .5, 2.03, -3.6), at(crate(.5, .35, .45), .85, 2.03, -3.6));
      const mask = (c, y) => bake(group(ball(.2, K.mat(c, { roughness: .6 }), 0, .25, 0, .85, 1.25, .45), ball(.038, S.shade, -.07, .29, .08, 1.4, .7, .6), ball(.038, S.shade, .07, .29, .08, 1.4, .7, .6), limb([0, .28, .09], [0, .18, .115], .015, .024, K.mat(c)), ball(.04, S.shade, 0, .1, .07, 1.3, y, .6), box(.12, .04, .12, S.black, 0, 0, 0)));
      const ms = R.add(at(mask(0xa8482c, .9), -2.75, 1.17, -3.42, .1, 1.6)), ms2 = R.add(at(mask(0xc9b88a, .5), -2.05, 1.17, -3.42, .1, 1.6)), kopf = R.add(at(bake(F.bust(S.plaster, { head: { hair: 'curls' } })), 1.75, 1.17, -3.5, .2, .95)); const uh = at(longcase(), 0, 0, 0);
      const tk = R.add(at(bake(group(box(.36, .42, .2, S.wood), ball(.18, S.wood, 0, .42, 0, 1, .55, .55), (() => { const q = cyl(.13, .13, .02, K.mat(0xd9ceb0)); q.rotation.x = PI / 2; q.position.set(0, .3, .1); return q; })(), limb([0, .3, .115], [.05, .37, .115], .008, .005, S.black), limb([0, .3, .115], [-.06, .27, .115], .008, .005, S.black))), 2.65, 1.17, -3.5, .1, 1.2)), tr = R.add(at(vase(S.gold, .42, 2), -2.55, 2.03, -3.55, 0, 1.2));
      R.add(at(uh, -3.85, 0, -3.35, .55, 1.12)); R.add(blob(-3.85, -3.35, .6)); R.point(-3.3, 2.3, -2.3, 0xffc88a, 2.2, 3.2);
      /* Figuren am Boden */
      const ho = R.add(at(bake(F.horse(K.mat(0xffffff, { map: K.rough(0xb9b2a0, .2, 131), roughness: .6 }), K.mat(0x3a2418), K.mat(0x7a2a1c))), 1.6, 0, -.6, -.7, 1.15)); R.add(blob(1.6, -.6, .9));
      const seat = bake(group(box(.5, .06, .48, S.woodLight, 0, .46, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cyl(.022, .022, .46, S.woodLight, a * .2, 0, b * .19, 8)), box(.04, .6, .04, S.woodLight, -.21, .5, -.21), box(.04, .6, .04, S.woodLight, .21, .5, -.21), box(.46, .1, .03, S.woodLight, 0, 1.0, -.21), box(.46, .08, .03, S.woodLight, 0, .76, -.21))); R.add(at(seat, -1.35, 0, -1.55, .6), blob(-1.35, -1.55, .55));
      const dl = R.add(at(bake(F.doll({ dress: K.mat(0x8fa0a8, { roughness: .9 }) })), -1.35, .52, -1.53, .6, 1.12));
      const mq = R.add(at(bake(F.mannequin(K.mat(0xffffff, { map: K.rough(0xa58f6c, .2, 141), roughness: .95 }), S.woodDark)), .15, 0, -2.35, .5, 1.02)); R.add(blob(.15, -2.35, .5));
      /* Tücher */
      R.add(at(sheet(2.0, 1.15, 1.3, (u, v) => (u < -.2 ? 1 : .62)), 3.35, 0, -1.9, -.3), blob(3.35, -1.9, 1.4, .7, .013, 1.0)); const tu = R.add(at(sheet(1.0, 1.0, .9, (u, v) => 1 - (u * u + v * v) * .25), -4.0, 0, .2, .4)); R.add(blob(-4.0, .2, .75));
      /* Staffelei, Clown, Leiter, Kiste */
      const sb = P.frame('selbst', .95, 1.2, { frame: S.woodLight, t: .03, glow: .16 }); const ea = at(group(bake(group(limb([-.42, 0, .22], [-.06, 2.0, -.08], .022, .02, S.woodLight), limb([.42, 0, .22], [.06, 2.0, -.08], .022, .02, S.woodLight), limb([0, 0, -.6], [0, 1.9, -.1], .022, .02, S.woodLight), box(1.05, .05, .1, S.woodLight, 0, .72, .16)))), -1.75, 0, 1.75, .75); sb.obj.position.set(0, 1.39, .1); sb.obj.rotation.x = -.13; ea.add(sb.obj); R.add(ea, blob(-1.75, 1.75, .65));
      const pi = P.frame('pierrot', 1.25, 1.6, { glow: .1 }); pi.obj.rotation.set(-.2, PI / 2 - .12, 0, 'YXZ'); pi.obj.position.set(-4.45, .98, -1.35); R.add(pi.obj);
      const ld = R.add(at(bake(group(...[-1, 1].map(s => limb([s * .24, 0, .4], [s * .2, 2.6, -.3], .028, .025, S.woodLight)), ...[...Array(8)].map((_, i) => limb([-.23, .3 + i * .3, .32 - i * .08], [.23, .3 + i * .3, .32 - i * .08], .018, .018, S.woodLight)))), 4.15, 0, -2.95, -.15));
      const ki = R.add(at(crate(.8, .6, .6), .95, 0, 1.0, .35)); R.add(blob(.95, 1.0, .75));

      R.turn(dl, -2.2, 'Die Puppe auf dem Stuhl hat sich weggedreht.', 'puppe'); R.turn(ho, 2.3, 'Das Schaukelpferd steht andersherum.'); R.turn(mq, 2.7, 'Die Schneiderpuppe hat sich umgedreht.');
      R.pic(sb, 'Auf dem Selbstbildnis ist das Gesicht verwischt.'); R.pic(pi, 'Der Pierrot trägt plötzlich Schwarz und lacht.');
      R.gone(ms, 'Die rote Maske im Regal fehlt.'); R.gone(tk, 'Die Tischuhr im Regal fehlt.'); R.gone(ki, 'Die Holzkiste ist verschwunden.'); R.gone(dl, 'Die Puppe sitzt nicht mehr auf ihrem Stuhl.', 'puppe'); R.gone(uh, 'Die Standuhr ist verschwunden.');
      R.ghost('lang', -5.35, 0, 1.45, 1.35, 'In der Tür zum Kellergang stand eine Gestalt.', 1.0); R.ghost('hut', 1.35, 0, -2.75, .2, 'Vor dem Regal stand ein Mann mit Hut.', .98); R.ghost('dame', -2.95, 0, -2.45, .7, 'Neben der Standuhr stand eine blasse Dame.');
      rooms.push(R);
    }

    return finish(rooms);
  };
})();
