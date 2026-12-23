/* Geisterschicht: Statuen, Tiere, Rüstungen und Gestalten. Alle blicken nach +z, Fußpunkt y = 0. */
(() => {
  'use strict';
  const T = THREE, K = GS.kit, F = GS.fig = {};
  const { group, ball, limb, lathe, box, cyl, cone, ring, path } = K;

  /* Kopf mit Nase, Brauen und Augenhöhlen: die Blickrichtung muss auch im Halbdunkel lesbar sein */
  F.head = (m, o = {}) => {
    const g = group(
      ball(.115, m, 0, 0, 0, .84, 1.14, .98), ball(.082, m, 0, -.065, .03, .9, .95, 1),
      limb([0, .035, .1], [0, -.022, .142], .012, .02, m), limb([-.055, .042, .09], [.055, .042, .09], .014, .014, m),
      ball(.02, m, 0, -.07, .105, 1.5, .6, .8), limb([0, -.2, -.01], [0, -.07, 0], .062, .052, m));
    const eye = o.eye || K.std().shade;
    g.add(ball(.017, eye, -.04, .016, .098, 1.3, .8, .6), ball(.017, eye, .04, .016, .098, 1.3, .8, .6));
    const h = o.hairMat || m;
    if (o.hair === 'bun') g.add(ball(.122, h, 0, .03, -.022, .92, 1.08, 1), ball(.06, h, 0, .07, -.135));
    if (o.hair === 'long') g.add(ball(.126, h, 0, .03, -.02, .95, 1.1, 1), lathe([[.1, -.42], [.12, -.3], [.115, -.05], [.09, .08]], h, 0, 0, -.045, { sz: .6 }));
    if (o.hair === 'short') g.add(ball(.121, h, 0, .035, -.018, .9, 1.05, .98));
    if (o.hair === 'curls') for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .02 + (i / 26) * .11, r = Math.sqrt(Math.max(0, 1 - (y / .15) ** 2)) * .105; const z = Math.cos(a) * r - .02; if (z < .075 || y > .07) g.add(ball(.032, h, Math.sin(a) * r * .9, y, z)); }
    if (o.beard) g.add(ball(.075, h, 0, -.115, .05, .95, 1.3, .8), ball(.05, h, 0, -.18, .06, .8, 1.3, .7));
    if (o.laurel) for (let i = 0; i < 14; i++) { const a = -2.6 + i * .4; g.add(ball(.026, m, Math.sin(a) * .108, .075, Math.cos(a) * .115 - .01, .6, 1, 1.4)); }
    g.rotation.set(o.pitch || 0, o.yaw || 0, o.roll || 0);
    return g;
  };

  /* Stehende Gewandfigur. armL/armR: drei Punkte Schulter, Ellbogen, Hand */
  F.robed = (m, o = {}) => {
    const g = group(
      lathe([[0, 0], [.36, 0], [.34, .05], [.27, .5], [.225, .88], [.205, 1.0], [.155, 1.15], [.185, 1.3], [.19, 1.4], [.12, 1.49], [.055, 1.54], [.05, 1.6]], m, 0, 0, 0, { folds: 9, depth: .2, sz: .8 }),
      ball(.105, m, -.17, 1.4, 0, 1.05, .9, .9), ball(.105, m, .17, 1.4, 0, 1.05, .9, .9),
      ball(.075, m, -.075, 1.28, .11), ball(.075, m, .075, 1.28, .11));
    const L = o.armL || [[-.22, 1.4, 0], [-.29, 1.13, .02], [-.24, .9, .12]], R = o.armR || [[.22, 1.4, 0], [.29, 1.13, .02], [.24, .9, .12]];
    g.add(path(L, [.062, .048, .036], m), path(R, [.062, .048, .036], m), ball(.045, m, ...L[2], .8, 1.2, .8), ball(.045, m, ...R[2], .8, 1.2, .8));
    if (o.sash) g.add(limb([-.18, 1.42, .1], [.17, .98, .16], .05, .07, m), limb([.17, .98, .16], [.2, .3, .24], .07, .05, m));
    const h = F.head(m, o.head || { hair: 'bun' }); h.position.set(0, 1.735, .015); g.add(h);
    return g;
  };

  F.athlete = m => {
    const h = F.head(m, { hair: 'curls', yaw: -.35 }); h.position.set(.02, 1.76, .05);
    return group(
      path([[-.1, .93, 0], [-.16, .5, .12], [-.14, .08, .02]], [.105, .072, .05], m), path([[.1, .93, 0], [.2, .5, -.02], [.26, .08, -.2]], [.105, .072, .05], m),
      ball(.065, m, -.14, .05, .08, .8, .6, 1.8), ball(.065, m, .26, .05, -.13, .8, .6, 1.8),
      ball(.165, m, 0, .97, 0, 1.05, .8, .8), ball(.15, m, 0, 1.14, .01, 1, 1.1, .75), ball(.185, m, .01, 1.36, .02, 1.15, .9, .78),
      ball(.085, m, -.22, 1.45, 0), ball(.085, m, .23, 1.45, .02),
      path([[-.24, 1.45, 0], [-.42, 1.22, .16], [-.34, 1.12, .42]], [.07, .055, .04], m), path([[.25, 1.45, .02], [.48, 1.6, -.12], [.6, 1.86, -.02]], [.07, .055, .04], m),
      (() => { const d = cyl(.17, .17, .035, m, 0, 0, 0); const w = group(d); w.position.set(.62, 1.93, 0); w.rotation.z = 1.2; return w; })(),
      lathe([[.21, 0], [.2, .1], [.17, .25]], m, 0, .78, 0, { folds: 7, depth: .3, foldTop: .3, sz: .85 }),
      cyl(.12, .16, .8, m, .28, 0, -.24, 9), h);
  };

  F.wing = (m, side) => {
    const g = group();
    for (let i = 0; i < 9; i++) {
      const a = .15 + i * .17, len = 1.05 - i * .07;
      const f = ball(.5, m, side * (.12 + Math.sin(a) * len * .42), 1.42 + Math.cos(a) * len * .42 - i * .035, -.2 - i * .008, .16, len, .045);
      f.rotation.z = -side * a; g.add(f);
    }
    g.add(limb([side * .06, 1.3, -.15], [side * .2, 1.62, -.2], .07, .05, m));
    return g;
  };
  F.angel = m => group(F.robed(m, {
    armL: [[-.22, 1.4, 0], [-.27, 1.18, .16], [-.05, 1.2, .3]], armR: [[.22, 1.4, 0], [.27, 1.18, .16], [.05, 1.2, .3]],
    head: { hair: 'long', pitch: .32 }
  }), F.wing(m, 1), F.wing(m, -1));

  F.bust = (m, o = {}) => {
    const h = F.head(m, o.head || { hair: 'short' }); h.position.set(0, .56, .015); h.scale.setScalar(1.12);
    return group(cyl(.11, .15, .1, o.base || m, 0, 0, 0), cyl(.075, .1, .07, o.base || m, 0, .1, 0),
      lathe([[.08, .16], [.15, .2], [.2, .29], [.205, .35], [.13, .41], [.06, .45]], m, 0, 0, 0, { sz: .72 }),
      ball(.095, m, -.15, .33, 0, 1, .85, .8), ball(.095, m, .15, .33, 0, 1, .85, .8), h);
  };

  F.pedestal = (h, w, m) => K.bake(group(box(w * 1.16, .1, w * 1.16, m), box(w * 1.06, .06, w * 1.06, m, 0, .1, 0), box(w, h - .3, w, m, 0, .14, 0), box(w * 1.08, .06, w * 1.08, m, 0, h - .16, 0), box(w * 1.18, .1, w * 1.18, m, 0, h - .1, 0)));

  F.lion = m => {
    const g = group(ball(.3, m, 0, .34, -.35, .85, .85, 1.9), ball(.26, m, 0, .4, .1, 1, 1.1, 1), ball(.2, m, -.16, .26, -.68, .8, 1.1, 1.2), ball(.2, m, .16, .26, -.68, .8, 1.1, 1.2),
      limb([-.17, .28, .1], [-.17, .08, .55], .1, .075, m), limb([.17, .28, .1], [.17, .08, .55], .1, .075, m), ball(.09, m, -.17, .07, .6, 1, .7, 1.3), ball(.09, m, .17, .07, .6, 1, .7, 1.3),
      path([[0, .3, -.95], [.25, .12, -1.05], [.42, .08, -.75]], [.045, .04, .05], m));
    const h = group(ball(.17, m, 0, 0, .1, .95, 1, 1), ball(.11, m, 0, -.06, .25, 1, .8, .9), ball(.03, K.std().shade, 0, -.01, .345, 1.3, .8, .6), ball(.022, K.std().shade, -.075, .06, .23), ball(.022, K.std().shade, .075, .06, .23));
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = i % 2 ? .24 : .2; h.add(ball(.09, m, Math.sin(a) * r, Math.cos(a) * r - .02, i % 2 ? -.03 : .04, 1, 1, .9)); }
    h.position.set(0, .72, .22); g.add(h, ball(.2, m, 0, .56, .1, 1, 1.1, .9));
    return g;
  };

  F.knight = (m, o = {}) => {
    const d = o.dark || K.std().iron, g = group();
    for (const s of [-1, 1]) g.add(path([[s * .11, .92, 0], [s * .14, .52, .03], [s * .14, .1, 0]], [.1, .075, .062], m), ball(.085, m, s * .14, .52, .05, 1, 1, .9), ball(.075, m, s * .14, .05, .08, .85, .65, 2),
      ball(.135, m, s * .27, 1.45, 0, 1, .85, 1), path([[s * .29, 1.42, 0], [s * .36, 1.14, .04], [s * .32, .98, .24]], [.07, .06, .05], m), ball(.07, m, s * .36, 1.14, .03), ball(.062, d, s * .32, .98, .26));
    g.add(lathe([[.2, .78], [.23, .84], [.17, 1.0], [.16, 1.08], [.22, 1.25], [.23, 1.38], [.15, 1.5], [.07, 1.54]], m, 0, 0, 0, { sz: .82 }), ball(.12, m, 0, 1.3, .1, 1.1, 1.3, .8),
      lathe([[.16, 1.5], [.1, 1.56], [.105, 1.62]], d));
    const h = group(ball(.145, m, 0, 0, 0, .9, 1.1, 1.05), cone(.115, .2, m, 0, -.1, 0, 4), box(.19, .016, .05, K.std().shade, 0, .022, .128), box(.02, .2, .05, d, 0, -.06, .14), limb([0, .12, .06], [0, .1, -.14], .018, .018, d));
    h.children[1].rotation.x = Math.PI / 2; h.children[1].position.set(0, -.03, .12);
    if (o.plume) h.add(path([[0, .15, 0], [0, .27, -.06], [0, .22, -.2], [0, .06, -.27]], [.03, .06, .06, .02], o.plume));
    h.position.set(0, 1.74, .01); g.add(h);
    const w = group(cyl(.018, .018, 2.35, K.std().woodDark, 0, 0, 0, 8), cone(.04, .32, m, 0, 2.35, 0, 4), box(.3, .26, .014, m, .15, 2.06, 0), cone(.05, .24, m, -.13, 2.1, 0, 4));
    w.children[3].rotation.z = Math.PI / 2; w.position.set(.34, 0, .28); g.add(w);
    return g;
  };

  F.anubis = (m, gold) => {
    const h = group(ball(.1, m, 0, 0, 0, .9, 1.05, 1.1), limb([0, -.01, .06], [0, -.05, .27], .06, .028, m), ball(.022, K.std().shade, 0, -.035, .3), ball(.014, gold, -.052, .035, .08), ball(.014, gold, .052, .035, .08),
      cone(.045, .25, m, -.055, .07, -.02, 6), cone(.045, .25, m, .055, .07, -.02, 6), lathe([[.15, -.34], [.14, -.2], [.1, 0], [.06, .06]], gold, 0, 0, -.04, { sz: .8 }));
    h.position.set(0, 1.76, .02);
    const g = group(ball(.18, m, 0, 1.33, 0, 1.12, .95, .72), ball(.14, m, 0, 1.12, 0, 1, 1.2, .75), lathe([[.23, .55], [.21, .75], [.17, 1.02]], gold, 0, 0, 0, { folds: 12, depth: .12, sz: .78 }), box(.1, .42, .03, gold, 0, .58, .16),
      lathe([[.21, 1.36], [.2, 1.42], [.09, 1.5]], gold, 0, 0, 0, { sz: .8 }), h);
    for (const s of [-1, 1]) g.add(path([[s * .1, .75, 0], [s * .1, .45, s * .04 + .02], [s * .1, .08, s * .06]], [.09, .068, .05], m), ball(.06, m, s * .1, .045, s * .06 + .08, .8, .6, 1.9), ball(.075, m, s * .23, 1.42, 0));
    g.add(path([[-.24, 1.42, 0], [-.29, 1.14, .02], [-.26, .9, .06]], [.06, .05, .04], m), path([[.24, 1.42, 0], [.31, 1.16, .1], [.28, 1.2, .36]], [.06, .05, .04], m));
    g.add(cyl(.016, .016, 2.0, gold, .28, 0, .39, 8), ball(.04, gold, .28, 2.03, .39, 1, 1.4, 1));
    return g;
  };

  F.cat = (m, gold) => group(
    lathe([[0, 0], [.17, 0], [.19, .06], [.17, .2], [.12, .38], [.085, .5], [.07, .56]], m, 0, 0, -.06, { sz: 1.15 }), limb([-.055, .4, .06], [-.055, .03, .14], .05, .032, m), limb([.055, .4, .06], [.055, .03, .14], .05, .032, m),
    ball(.04, m, -.055, .025, .17, 1, .7, 1.5), ball(.04, m, .055, .025, .17, 1, .7, 1.5), ball(.095, m, 0, .65, .02, 1, .95, 1), ball(.045, m, 0, .62, .1, 1, .8, .9), cone(.038, .11, m, -.055, .71, .01, 6), cone(.038, .11, m, .055, .71, .01, 6),
    ball(.015, gold, -.036, .668, .1), ball(.015, gold, .036, .668, .1), ring(.078, .014, gold, 0, .53, 0), path([[0, .06, -.24], [.2, .03, -.2], [.22, .03, .05]], [.03, .025, .015], m));

  F.deer = (m, antler) => {
    const g = group(ball(.24, m, 0, 1.06, -.05, .8, .9, 1.9), ball(.2, m, 0, 1.1, .3, .85, 1.1, 1), path([[0, 1.15, .36], [0, 1.45, .58], [0, 1.68, .64]], [.15, .095, .075], m), ball(.05, K.std().cloth, 0, 1.12, -.5, 1, 1.4, .8));
    for (const s of [-1, 1]) g.add(path([[s * .12, .95, .32], [s * .12, .5, .34], [s * .12, .04, .32]], [.075, .035, .028], m), path([[s * .13, .98, -.35], [s * .13, .55, -.46], [s * .13, .04, -.4]], [.11, .042, .028], m));
    const h = group(ball(.095, m, 0, 0, 0, .85, 1, 1.05), limb([0, -.02, .05], [0, -.08, .25], .07, .04, m), ball(.022, K.std().shade, 0, -.07, .29), ball(.016, K.std().black, -.07, .02, .06), ball(.016, K.std().black, .07, .02, .06), ball(.06, m, -.13, .06, -.03, 1.3, .5, .7), ball(.06, m, .13, .06, -.03, 1.3, .5, .7));
    for (const s of [-1, 1]) h.add(path([[s * .04, .08, 0], [s * .16, .3, -.08], [s * .32, .52, -.04], [s * .33, .78, .06]], [.022, .019, .016, .006], antler), limb([s * .1, .2, -.04], [s * .13, .3, .16], .015, .005, antler), limb([s * .22, .4, -.07], [s * .2, .6, .06], .015, .005, antler), limb([s * .32, .52, -.04], [s * .48, .66, -.02], .014, .005, antler));
    h.position.set(0, 1.72, .68); g.add(h);
    return g;
  };

  F.owl = (m, o = {}) => {
    const pale = o.face || K.std().cloth, g = group(ball(.16, m, 0, .28, 0, .9, 1.35, .85), ball(.13, pale, 0, .27, .045, .75, 1.2, .8), ball(.13, m, 0, .52, .01, 1.05, .9, .95));
    for (const s of [-1, 1]) g.add(ball(.075, pale, s * .055, .53, .085, 1, 1, .45), ball(.034, K.glow(0xd8a24a, .55), s * .05, .535, .112, 1, 1, .6), ball(.018, K.std().shade, s * .05, .535, .13), cone(.03, .09, m, s * .09, .6, 0, 5), ball(.12, m, s * .125, .27, -.03, .35, 1.4, .85), ball(.025, K.std().gold, s * .05, .07, .07, 1, .6, 1.5));
    g.add(cone(.018, .06, K.std().black, 0, .47, .13, 5)); g.children[g.children.length - 1].rotation.x = 2.4;
    return g;
  };

  /* Raubsaurier-Skelett. skull bleibt als eigenes Teil drehbar */
  F.dino = b => {
    const body = group(), sp = [];
    const C = new T.CatmullRomCurve3([[0, 1.5, -3.2], [0, 1.75, -2.2], [0, 2.0, -1.2], [0, 2.1, -.2], [0, 2.15, .6], [0, 2.45, 1.15], [0, 2.95, 1.45]].map(p => new T.Vector3(...p)));
    for (let i = 0; i <= 46; i++) {
      const t = i / 46, p = C.getPoint(t), r = .03 + .055 * Math.sin(Math.min(1, t * 1.5) * Math.PI / 2) * (t > .85 ? .75 : 1);
      sp.push(p); body.add(ball(r, b, p.x, p.y, p.z, 1, 1, .8));
      const s = limb([p.x, p.y, p.z], [p.x, p.y + r * 2.6, p.z - .05], r * .45, r * .22, b, false); body.add(s);
    }
    for (let i = 0; i < 10; i++) {
      const p = C.getPoint(.52 + i * .031), R = .3 + Math.sin(i / 9 * Math.PI) * .2;
      for (const s of [-1, 1]) body.add(path([[0, p.y, p.z], [s * R * .85, p.y - R * .5, p.z + .03], [s * R * .8, p.y - R * 1.35, p.z + .12], [s * R * .2, p.y - R * 1.85, p.z + .2]], [.03, .028, .024, .016], b));
    }
    body.add(ball(.2, b, 0, 1.95, -.35, 1, .8, 1.3), limb([0, 1.75, -.25], [0, 1.45, .1], .07, .04, b));
    for (const s of [-1, 1]) {
      const k = s > 0 ? .3 : -.35;
      body.add(path([[s * .22, 1.9, -.35], [s * .3, 1.2, .12 + k * .5], [s * .3, .55, -.35 + k], [s * .3, .1, -.05 + k]], [.1, .085, .06, .05], b));
      for (const t of [-.12, 0, .12]) body.add(path([[s * .3, .1, -.05 + k], [s * .3 + t, .06, .2 + k], [s * .3 + t * 1.5, .02, .36 + k]], [.045, .035, .012], b));
      body.add(path([[s * .24, 1.85, .72], [s * .34, 1.55, .72], [s * .3, 1.45, .98], [s * .28, 1.35, 1.05]], [.045, .032, .025, .01], b));
    }
    const sk = group(ball(.2, b, 0, .06, 0, .95, .85, 1), box(.26, .18, .62, b, 0, .02, .36), ball(.13, b, 0, .1, .66, 1, .75, 1), limb([-.13, .2, .12], [-.1, .16, .6], .04, .03, b), limb([.13, .2, .12], [.1, .16, .6], .04, .03, b),
      ball(.075, K.std().shade, -.125, .1, .2, .5, 1, 1.1), ball(.075, K.std().shade, .125, .1, .2, .5, 1, 1.1), ball(.05, K.std().shade, -.115, .1, .48, .5, .9, 1.3), ball(.05, K.std().shade, .115, .1, .48, .5, .9, 1.3));
    const jaw = group(limb([-.12, -.1, -.02], [-.07, -.12, .66], .04, .035, b), limb([.12, -.1, -.02], [.07, -.12, .66], .04, .035, b), ball(.085, b, 0, -.12, .67, 1, .5, .8));
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
      const z = .18 + i * .062, a = cone(.017, .09, b, s * .11, -.06, z, 5); a.rotation.x = Math.PI; a.position.y = -.0; sk.add(a);
      jaw.add(cone(.014, .07, b, s * (.105 - i * .004), -.1, z, 5));
    }
    jaw.rotation.x = .34; sk.add(jaw); sk.position.set(0, 3.0, 1.5);
    return { body, skull: sk };
  };

  F.horse = (m, mane, rocker) => {
    const g = group(ball(.2, m, 0, .72, 0, .8, .85, 1.75), path([[0, .8, .25], [0, 1.05, .4], [0, 1.16, .44]], [.13, .09, .08], m), limb([0, 1.18, .42], [0, 1.03, .68], .085, .05, m), ball(.014, K.std().black, -.065, 1.17, .5), ball(.014, K.std().black, .065, 1.17, .5),
      cone(.03, .1, m, -.04, 1.22, .4, 5), cone(.03, .1, m, .04, 1.22, .4, 5), path([[0, 1.24, .38], [0, 1.08, .28], [0, .88, .15]], [.035, .05, .03], mane), path([[0, .78, -.36], [0, .66, -.52], [0, .4, -.52]], [.04, .06, .02], mane), box(.26, .06, .26, K.std().velvet, 0, .86, -.02));
    for (const s of [-1, 1]) {
      g.add(path([[s * .1, .66, .24], [s * .13, .4, .4], [s * .15, .14, .46]], [.06, .035, .03], m), path([[s * .1, .66, -.24], [s * .13, .4, -.36], [s * .15, .14, -.46]], [.07, .035, .03], m));
      const pts = []; for (let i = 0; i <= 10; i++) { const a = -1 + i * .2; pts.push([s * .17, .03 + a * a * .2, a * .82]); } g.add(path(pts, .026, rocker));
    }
    g.add(limb([-.17, .08, .4], [.17, .08, .4], .02, .02, rocker), limb([-.17, .08, -.4], [.17, .08, -.4], .02, .02, rocker));
    return g;
  };

  F.doll = o => {
    const skin = K.mat(0xd8c7b2, { roughness: .35 }), dress = o.dress, hair = K.mat(0x1c120c, { roughness: .6 });
    const h = group(ball(.13, skin, 0, 0, 0, .95, 1, .92), ball(.135, hair, 0, .03, -.03, 1, 1.02, .95), ball(.022, K.std().shade, -.045, .005, .108), ball(.022, K.std().shade, .045, .005, .108), ball(.012, K.std().velvet, 0, -.05, .115, 1.5, .8, .6), ball(.014, skin, 0, -.02, .122),
      lathe([[.12, -.2], [.135, -.1], [.12, .02]], hair, 0, 0, -.045, { sz: .7 }), ball(.04, K.std().velvet, .1, .12, -.02, 1.3, .7, .5));
    h.position.set(0, .6, .02); h.rotation.z = .12;
    const g = group(lathe([[0, 0], [.24, .02], [.2, .12], [.11, .3], [.1, .42], [.05, .47]], dress, 0, 0, 0, { folds: 11, depth: .12, foldTop: .4, sz: 1.1 }), h);
    for (const s of [-1, 1]) g.add(path([[s * .1, .42, 0], [s * .17, .28, .08], [s * .13, .2, .2]], [.04, .032, .025], dress), ball(.03, skin, s * .13, .19, .22), path([[s * .07, .08, .15], [s * .08, .06, .36], [s * .08, -.18, .38]], [.045, .038, .032], skin), ball(.04, K.std().black, s * .08, -.21, .41, .8, .7, 1.4));
    return g;
  };

  F.mannequin = (m, base) => group(lathe([[.14, .84], [.19, .95], [.2, 1.05], [.145, 1.22], [.19, 1.42], [.195, 1.5], [.11, 1.59], [.055, 1.63], [.055, 1.74], [0, 1.75]], m, 0, 0, 0, { sz: .78 }), ball(.08, m, -.08, 1.42, .1), ball(.08, m, .08, 1.42, .1), ball(.07, m, -.19, 1.52, 0), ball(.07, m, .19, 1.52, 0),
    ball(.045, base, 0, 1.78, 0), cyl(.022, .022, .8, base, 0, .1, 0), path([[0, .16, 0], [.28, .02, .16]], .02, base), path([[0, .16, 0], [-.28, .02, .16]], .02, base), path([[0, .16, 0], [0, .02, -.32]], .02, base),
    limb([-.12, 1.36, .15], [.1, .98, .16], .02, .02, K.std().velvet), box(.16, .09, .015, K.std().cloth, .02, 1.28, .19));

  /* ---------- Gestalten ---------- */
  const mats = {};
  F.gestalt = kind => {
    const dark = mats.dark || (mats.dark = K.mat(0x040406, { roughness: 1 }));
    const face = mats.face || (mats.face = K.mat(0xa9a79c, { roughness: .8, emissive: 0x8a908a, emissiveIntensity: .3 }));
    const pale = mats.pale || (mats.pale = K.mat(0x9fb0b4, { roughness: 1, transparent: true, opacity: .62, emissive: 0x7f979c, emissiveIntensity: .13 }));
    let g;
    const visage = (y, z, s = 1) => { const f = group(ball(.098, face, 0, 0, 0, .8, 1.22, .75), ball(.022, dark, -.037, .02, .066, 1, 1.25, .5), ball(.022, dark, .037, .02, .066, 1, 1.25, .5), ball(.013, dark, 0, -.062, .066, 1.1, 1.6, .5)); f.position.set(0, y, z); f.scale.setScalar(s); return f; };
    if (kind === 'dame') {
      g = group(lathe([[0, 0], [.34, 0], [.3, .2], [.23, .8], [.16, 1.12], [.18, 1.32], [.16, 1.42], [.05, 1.52]], pale, 0, 0, 0, { folds: 8, depth: .2, sz: .8 }), path([[-.19, 1.38, 0], [-.25, 1.08, .04], [-.2, .8, .1]], [.055, .04, .025], pale), path([[.19, 1.38, 0], [.25, 1.08, .04], [.2, .8, .1]], [.055, .04, .025], pale),
        ball(.125, dark, 0, 1.68, -.02, .95, 1.12, 1), lathe([[.11, 0], [.15, .2], [.13, .5], [.1, .62]], dark, 0, 1.1, -.05, { sz: .65 }), visage(1.665, .055, .92));
    } else if (kind === 'hut') {
      g = group(lathe([[0, 0], [.2, 0], [.24, .3], [.23, .8], [.2, 1.1], [.24, 1.45], [.2, 1.56], [.07, 1.64]], dark, 0, 0, 0, { sz: .75 }), path([[-.24, 1.5, 0], [-.3, 1.15, .02], [-.28, .82, .06]], [.08, .06, .045], dark), path([[.24, 1.5, 0], [.3, 1.15, .02], [.28, .82, .06]], [.08, .06, .045], dark),
        ball(.12, dark, 0, 1.78, 0, .9, 1.15, .95), visage(1.765, .05, .86), cyl(.25, .25, .025, dark, 0, 1.86, 0), cyl(.13, .145, .2, dark, 0, 1.87, 0));
    } else if (kind === 'sitz') {
      g = group(lathe([[0, 0], [.2, 0], [.18, .3], [.21, .55], [.18, .66], [.06, .74]], dark, 0, .42, 0, { sz: .8 }), ball(.12, dark, 0, 1.27, .05, .9, 1.15, .95), visage(1.25, .1, .86), path([[-.1, .5, 0], [-.12, .5, .42], [-.12, .04, .46]], [.1, .075, .055], dark), path([[.1, .5, 0], [.12, .5, .42], [.12, .04, .46]], [.1, .075, .055], dark), path([[-.22, 1.02, 0], [-.26, .74, .14], [-.12, .58, .36]], [.065, .05, .04], dark), path([[.22, 1.02, 0], [.26, .74, .14], [.12, .58, .36]], [.065, .05, .04], dark));
    } else {
      /* schmaler, zu großer Schatten mit langen Armen */
      g = group(lathe([[0, 0], [.17, 0], [.16, .4], [.15, .9], [.12, 1.2], [.17, 1.55], [.15, 1.68], [.045, 1.78], [.045, 1.86]], dark, 0, 0, 0, { sz: .72 }), path([[-.17, 1.62, 0], [-.23, 1.18, .02], [-.2, .68, .08]], [.055, .038, .024], dark), path([[.17, 1.62, 0], [.23, 1.18, .02], [.2, .68, .08]], [.055, .038, .024], dark),
        ball(.115, dark, 0, 1.96, 0, .82, 1.2, .9), visage(1.95, .035, .84));
    }
    const w = group(K.bake(g)); w.userData.ghost = true;
    return w;
  };

  /* Gesicht für die Schreckmomente: bleich, augenlos, unblutig. Gemalt und über eine Wölbung gelegt. */
  F.fratze = () => {
    const tex = K.tex(512, 640, (g, w, h) => {
      const r = K.rng(66), spot = (x, y, rx, ry, a, c = '8,7,8') => { g.save(); g.translate(x * w, y * h); g.scale(rx * w, ry * h); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(.5, `rgba(${c},${a * .8})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
      g.fillStyle = '#b8b5a8'; g.fillRect(0, 0, w, h);
      spot(.5, .18, .3, .16, .5, '226,223,210'); spot(.5, .8, .2, .1, .35, '216,212,198');
      for (const s of [-1, 1]) { spot(.5 + s * .24, .62, .13, .24, .75); spot(.5 + s * .165, .41, .17, .125, .95); spot(.5 + s * .165, .415, .115, .085, 1, '0,0,0'); spot(.5 + s * .165, .42, .085, .06, 1, '0,0,0'); spot(.5 + s * .33, .33, .1, .22, .6); }
      spot(.462, .53, .035, .1, .45); spot(.475, .585, .03, .018, .9); spot(.527, .585, .03, .018, .9); spot(.505, .5, .022, .09, .5, '230,227,214');
      spot(.5, .74, .12, .1, .8); spot(.5, .745, .085, .085, 1, '0,0,0'); spot(.5, .75, .06, .075, 1, '0,0,0');
      g.strokeStyle = 'rgba(30,26,24,.5)'; for (let i = 0; i < 26; i++) { let x = (.2 + r() * .6) * w, y = r() * h; g.lineWidth = .6 + r() * 1.2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - .5) * 34; y += r() * 26; g.lineTo(x, y); } g.stroke(); }
      K.grunge(g, w, h, .55);
      for (let i = 0; i < 150; i++) { const s = i % 2 ? 1 : -1, a = r(), x0 = .5 + s * a * .3, x1 = .5 + s * (.2 + a * .32 + (r() < .12 ? -.16 : 0)); g.strokeStyle = `rgba(${8 + r() * 14 | 0},${7 + r() * 10 | 0},${7 + r() * 8 | 0},.95)`; g.lineWidth = 2 + r() * 7; g.beginPath(); g.moveTo(x0 * w, -8); g.bezierCurveTo((x1 + s * .1) * w, h * .2, (x1 + s * .06) * w, h * .6, (x1 + (r() - .5) * .06) * w, h * 1.02); g.stroke(); }
    });
    const G = new T.PlaneGeometry(.86, 1.18, 28, 32), p = G.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) / .43, y = p.getY(i) / .59, d = x * x * .8 + y * y * .55; p.setZ(i, .34 * Math.sqrt(Math.max(0, 1 - d * .8)) + .07 * Math.exp(-(x * x * 26 + (y + .12) ** 2 * 9)) - .07 * Math.exp(-((Math.abs(x) - .38) ** 2 * 26 + (y - .17) ** 2 * 26))); }
    G.computeVertexNormals();
    const hair = K.mat(0x070606, { roughness: .9 }), g = group(K.mesh(G, new T.MeshStandardMaterial({ map: tex, roughness: .75 })), ball(.56, hair, 0, .08, -.24, .9, 1.22, .8));
    for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, a = .3 + (i / 14) * .22; g.add(path([[s * a, .45 - a * .3, .05], [s * (a + .08), -.1, .06 - i * .01], [s * (a + .03), -1.4, .02]], [.05, .045, .015], hair)); }
    return g;
  };
})();
