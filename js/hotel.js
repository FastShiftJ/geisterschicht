/* Geisterschicht: Hotel Meridian, sechs Räume mit eigenen Veränderungen. Neue Veränderungen nur am Ende eines Raums anhängen. */
(() => {
  'use strict';
  const T = THREE, K = GS.kit, F = GS.fig, P = GS.art, B = GS.bau, PI = Math.PI;
  const { box, cyl, ball, lathe, limb, path, cone, ring, group, at, bake, blob, halo } = K;
  const { shell, longcase, palm, deskLamp, windowPane, wallAt, picLamp } = B;
  const start = (id, name, o) => B.start(id, name, { ...o, ort: 'h' });
  const face = (R, x, z) => Math.atan2(R.cam.pos.x - x, R.cam.pos.z - z);
  const ghost = (R, kind, x, y, z, text, s = 1.05) => R.ghost(kind, x, y, z, face(R, x, z), text, s);
  const put = (R, o, x, y, z, ry = 0, s = 1, shade = 0) => { R.add(at(o, x, y, z, ry, s)); if (shade) R.add(blob(x, z, shade)); return o; };
  const tuer = (nr, m, w = 1.0, h = 2.15) => { const S = K.std(), schild = K.tex(128, 64, (g, a, b) => { g.fillStyle = '#c79a4a'; g.fillRect(0, 0, a, b); g.fillStyle = '#1b0d03'; g.font = '700 46px "Barlow Semi Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nr, a / 2, b / 2 + 3); }); return bake(group(box(w, h, .06, m), box(.1, h + .1, .14, S.woodDark, -w / 2 - .05, 0, 0), box(.1, h + .1, .14, S.woodDark, w / 2 + .05, 0, 0), box(w + .2, .1, .14, S.woodDark, 0, h, 0), box(w * .68, h * .34, .03, m, 0, h * .1, .03), box(w * .68, h * .38, .03, m, 0, h * .53, .03), ball(.04, S.brass, w * .4, 1.02, .07), ...(nr ? [box(.28, .14, .02, K.mat(0xffffff, { map: schild, emissive: 0xffffff, emissiveMap: schild, emissiveIntensity: .2 }), 0, 1.58, .055)] : []))); };
  const wandlampe = (R, x, y, z, ry, i = 4) => { const S = K.std(); R.add(at(bake(group(box(.08, .24, .04, S.brass, 0, -.12, 0), path([[0, 0, 0], [0, -.04, .12], [0, .06, .16]], .014, S.brass), lathe([[.05, 0], [.1, .18]], K.mat(0xffd9a0, { emissive: 0xffb765, emissiveIntensity: .9, side: T.DoubleSide }), 0, .06, .16))), x, y, z, ry), halo(x + Math.sin(ry) * .2, y + .14, z + Math.cos(ry) * .2, 1.4, 0xffa95a, .34)); return R.point(x + Math.sin(ry) * .45, y + .2, z + Math.cos(ry) * .45, 0xffb068, i, 6); };
  const teppich = (a, b, c) => K.tex(256, 256, (g, w) => { g.fillStyle = a; g.fillRect(0, 0, w, w); g.strokeStyle = b; g.lineWidth = 9; for (const [x, y] of [[0, 0], [128, 128], [256, 0], [0, 256], [256, 256]]) for (const r of [30, 62, 94]) { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.stroke(); } g.fillStyle = c; for (const [x, y] of [[128, 0], [0, 128], [128, 256], [256, 128]]) { g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); } K.grunge(g, w, w, .45); });
  const streifen = (a, s = .34) => (g, w, h, k) => { g.fillStyle = a; for (let x = 0; x < w; x += s * 2 * k) g.fillRect(x, 0, s * k, h); };

  GS.places.hotel = () => {
    const S = K.std(), rooms = [], rot = K.mat(0x7a1f22, { roughness: .9 }), gruen = K.mat(0x2d5a4c, { roughness: .95 }), blau = K.mat(0x31506b, { roughness: .95 }), weiss = K.mat(0xd9d6ca, { roughness: .9 }), senf = K.mat(0xb07a2c, { roughness: .9 });

    /* ================= 1  Empfangshalle ================= */
    {
      const R = start(1, 'Empfangshalle', { W: 12, D: 10, H: 4.8, side: 'L', look: [.1, 1.2, -2.2], fov: 59, sky: 0xb09a7c, ambient: .6, tint: [1.05, 1.0, .92], sat: .78 });
      const tp = teppich('#4a1a1e', '#8c4a2a', '#c79a4a'); tp.repeat.set(5, 4);
      shell(R, K.mat(0xffffff, { map: tp, roughness: 1 }), K.mat(0xffffff, { map: K.wallTex(12, 4.8, { base: '#6d5a3c', panel: '#2f1a10', panelH: 1.2, panelW: 1, pattern: streifen('rgba(40,15,5,.25)') }) }));
      /* Empfang mit Schlüsselbrett */
      put(R, bake(group(box(4.2, 1.05, .75, S.wood), box(4.4, .07, .92, S.marbleDark, 0, 1.05, 0), ...[-1.5, -.5, .5, 1.5].map(x => box(.84, .7, .04, S.woodDark, x, .17, .38)))), -1.0, 0, -3.1, 0, 1, 0); R.add(blob(-1, -3.05, 2.9, .7, .014, .9));
      const kb = [box(3.0, 1.5, .1, S.woodDark, 0, 0, 0)]; for (let y = 0; y < 3; y++) for (let x = 0; x < 8; x++) kb.push(box(.31, .4, .04, S.wood, -1.27 + x * .363, .08 + y * .47, .05), cyl(.012, .012, .1, S.brass, -1.27 + x * .363, .32 + y * .47, .1, 6), box(.07, .15, .03, (x * 3 + y) % 4 ? S.gold : rot, -1.27 + x * .363, .16 + y * .47, .1));
      const brett = put(R, bake(group(...kb)), -1.0, 1.7, -4.93);
      const dl = put(R, deskLamp(0x2f7a55), -2.7, 1.12, -3.05, 0, 1.25); void dl; R.add(halo(-2.7, 1.5, -3.05, 1.7, 0xffb46a, .4)); const l1 = R.point(-2.7, 1.75, -2.7, 0xffa65a, 5, 6); R.flicker(l1, null, .15);
      const glocke = put(R, bake(group(cyl(.14, .16, .03, S.black), ball(.13, S.brass, 0, .04, 0, 1, .8, 1), ball(.025, S.brass, 0, .16, 0))), -.1, 1.12, -2.95, 0, 1.25); void glocke;
      const di = P.frame('direktor', 1.35, 1.7, { glow: .16 }); put(R, di.obj, -4.3, 2.75, -4.95); picLamp(R, -4.3, 3.8, -4.95, 0);
      const fa = P.frame('fassade', 2.2, 1.6, { variants: [1, 2], glow: .18 }); wallAt(R, fa.obj, -.9, 2.8); picLamp(R, 5.96, 3.82, -.9, -PI / 2); R.point(5.0, 3.4, -.7, 0xffc88a, 4, 4.5);
      /* Fahrstuhl */
      const lift = bake(group(box(.75, 2.3, .05, S.brass, -.38, 0, 0), box(.75, 2.3, .05, S.brass, .38, 0, 0), box(.16, 2.6, .2, S.marbleDark, -.85, 0, .02), box(.16, 2.6, .2, S.marbleDark, .85, 0, .02), box(1.86, .3, .22, S.marbleDark, 0, 2.3, .02), box(.02, 2.3, .06, S.black, 0, 0, .01))); put(R, lift, 3.1, 0, -4.93); const zeiger = put(R, bake(group(K.mesh(new T.CircleGeometry(.3, 28, 0, PI), K.mat(0xd9ceb0, { emissive: 0xd9a050, emissiveIntensity: .25 }), 0, 0, 0), limb([0, .02, .02], [.17, .17, .02], .016, .01, S.black))), 3.1, 2.75, -4.88); void zeiger;
      R.point(3.1, 3.1, -3.9, 0xffc27a, 4, 5); R.spot([-2, 9.5, 5], [1.4, 0, -.8], .52, 0xffd0a0, 110, null, .9);
      /* Kronleuchter */
      const kl = [cyl(.02, .02, 1.0, S.brass, 0, 0, 0, 8), ring(.62, .025, S.brass, 0, 0, 0)]; kl[1].rotation.x = PI / 2; for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; kl.push(cyl(.02, .02, .14, S.cloth, Math.sin(a) * .62, 0, Math.cos(a) * .62, 6), ball(.035, K.glow(0xffc070, 1.2), Math.sin(a) * .62, .18, Math.cos(a) * .62, .8, 1.4, .8)); } const kron = put(R, bake(group(...kl)), .9, 3.55, -.9); void kron; R.add(halo(.9, 3.7, -.9, 2.6, 0xffb060, .28));
      /* Page aus Holz, Sessel, Gepäck, Palme, Uhr, Büste */
      const page = put(R, bake(F.mann({ jacke: rot, hose: S.black, hut: 'page', tablett: true, armR: [[.22, 1.42, 0], [.34, 1.18, .16], [.3, 1.16, .44]] })), 1.75, 0, -2.0, -.5, 1.08, .6);
      const buest = put(R, bake(F.bust(S.marble, { head: { hair: 'short', beard: true }, base: S.marbleDark })), 4.6, 1.1, -3.4, -.6, 1.8); R.add(at(F.pedestal(1.1, .5, S.marbleDark), 4.75, 0, -3.5), blob(4.75, -3.5, .7));
      const s1 = put(R, F.sessel(gruen, 1.0), -2.9, 0, .1, .5, 1.1, 1), s2 = put(R, F.sessel(gruen, 1.0), 2.85, 0, .9, -1.1, 1.1, 1); void s2;
      put(R, bake(group(cyl(.45, .45, .04, S.woodDark, 0, .5, 0), cyl(.04, .04, .5, S.brass), cyl(.25, .28, .03, S.brass))), -1.5, 0, .5, 0, 1, .6); const zeit = put(R, bake(group(box(.32, .02, .24, weiss), box(.3, .012, .22, S.cloth, .06, .02, .04))), -1.5, .54, .5, .3); void zeit;
      const wagen = bake(group(box(1.15, .08, .62, S.brass, 0, .16, 0), ...[-.5, .5].map(x => path([[x, .2, -.26], [x, 1.45, -.2], [x, 1.6, 0], [x, 1.45, .2], [x, .2, .26]], .022, S.brass)), limb([-.5, 1.6, 0], [.5, 1.6, 0], .022, .022, S.brass), ...[-.45, .45].flatMap(x => [-.22, .22].map(z => ball(.07, S.black, x, .08, z)))));
      const kof = group(wagen, at(F.koffer(S.leather), -.12, .24, -.08, 0, 1.15), at(F.koffer(senf), .1, .24, .16, 0, .85)); put(R, kof, 4.35, 0, -1.3, -.7, 1.1, 1);
      const uhr = put(R, longcase(), -5.3, 0, -3.9, .5, 1.1, .55), pal = put(R, palm(), 5.1, 0, 3.0, 0, 1.2, .7); void pal; const pal2 = put(R, palm(), -5.0, 0, -1.6, 0, 1.25, .7);

      R.turn(page, 2.4, 'Der hölzerne Page hat dem Raum den Rücken zugedreht.'); R.turn(buest, 2.0, 'Die Büste neben dem Fahrstuhl blickt zur Wand.');
      R.pic(di, 'Der Hoteldirektor blickt auf seinem Porträt in die andere Richtung und grinst.'); R.pic(fa, ['Auf dem Gemälde brennt in allen Fenstern des Hotels Licht.', 'Auf dem Gemälde steht hinter fast jedem Fenster eine Gestalt.']);
      R.gone(brett, 'Das Schlüsselbrett hinter dem Empfang ist verschwunden.'); R.gone(kof, 'Der Gepäckwagen ist verschwunden.'); R.gone(uhr, 'Die Standuhr in der Ecke ist verschwunden.'); R.gone(s1, 'Der grüne Sessel im Vordergrund fehlt.'); R.gone(pal2, 'Die Palme an der linken Seite ist verschwunden.');
      ghost(R, 'hut', -1.7, 0, -4.05, 'Hinter dem Empfang stand ein Mann mit Hut.', 1.1); ghost(R, 'dame', 3.0, 0, -4.2, 'Vor dem Fahrstuhl stand eine blasse Dame.', 1.12); ghost(R, 'sitz', 2.8, .08, .95, 'Im Sessel saß jemand und wartete.', 1.06);
      rooms.push(R);
    }

    /* ================= 2  Flur im dritten Stock ================= */
    {
      const R = start(2, 'Flur im dritten Stock', { W: 5.6, D: 13, H: 3.3, side: 'L', eye: [-1.95, 2.75, 5.9], look: [.5, 1.05, -1.6], fov: 56, sky: 0xa89270, ambient: .4, tint: [1.05, .98, .9], sat: .8, weg: [[.4, 0], [-.2, -2.4], [.2, -5.4]] });
      const tp = teppich('#1f3a40', '#b5622a', '#d9a552'); tp.repeat.set(3, 7);
      const wt = o => K.mat(0xffffff, { map: K.wallTex(o, 3.3, { base: '#7a5236', panel: '#e0d4ba', panelH: .95, panelW: .8, pattern: streifen('rgba(60,20,8,.28)', .2) }) });
      shell(R, K.mat(0xffffff, { map: tp, roughness: 1 }), wt(5.6), { both: true, sideMat: wt(13) });
      for (const [z, a, b] of [[2.6, '309', '310'], [-.9, '311', '312'], [-4.3, '313', '314']]) { wallAt(R, tuer(b, S.wood), z, 0); R.add(at(tuer(a, S.wood), -2.77, 0, z, PI / 2)); }
      const l1 = R.point(2.2, 2.7, .85, 0xffb068, 4.5, 6), l2 = wandlampe(R, 2.76, 1.95, -2.65, -PI / 2, 5); wandlampe(R, -2.76, 1.95, -2.65, PI / 2, 4); R.flicker(l2, null, .35, 1.2); void l1; picLamp(R, 2.76, 2.6, .85, -PI / 2);
      R.spot([0, 7.5, 5], [0, 0, -2.5], .42, 0xffd4a4, 90, null, .9); R.point(0, 2.7, -5.2, 0xffd09a, 5, 6);
      const st = P.frame('strand', 1.75, 1.45, { glow: .22 }); put(R, st.obj, 0, 1.95, -6.46);
      const zf = P.frame('zimmerfrau', 1.0, 1.3, { glow: .2, t: .08 }); wallAt(R, zf.obj, .85, 1.75); 
      const konsole = bake(group(box(1.1, .06, .42, S.woodDark, 0, .78, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cyl(.025, .02, .78, S.woodDark, a * .48, 0, b * .15, 8)))); put(R, konsole, 2.45, 0, -2.6, -PI / 2, 1, .7);
      const dame = put(R, bake(F.robed(K.metal(0x9a8350, .4), { armR: [[.22, 1.4, 0], [.42, 1.6, .06], [.44, 1.95, .1]], head: { hair: 'bun' } })), -1.75, .5, -5.55, .5, .82); R.add(at(F.pedestal(.5, .6, S.marbleDark), -1.75, 0, -5.55), blob(-1.75, -5.55, .7));
      const katze = put(R, bake(F.cat(K.mat(0xd9d2c0, { roughness: .35 }), S.gold)), 2.35, .82, -2.6, -.9, 1.25);
      const wagen = bake(group(box(.6, .04, .95, S.steel, 0, .25, 0), box(.6, .04, .95, S.steel, 0, .75, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cyl(.018, .018, 1.05, S.steel, a * .28, .06, b * .45, 6)), box(.46, .22, .5, weiss, 0, .79, -.15), box(.42, .14, .4, blau, 0, 1.01, -.14), lathe([[.13, 0], [.16, .32]], senf, 0, .29, .22), box(.5, .3, .42, weiss, 0, .29, -.2))); put(R, wagen, 1.85, 0, 2.55, .1, 1.05, .8); wagen.position.z = 3.1; wagen.position.x = 1.6; R.scene.children[R.scene.children.length - 1].position.set(1.6, .012, 3.1);
      const tablett = put(R, bake(group(cyl(.3, .28, .03, S.steel), ball(.2, S.steel, 0, .04, 0, 1, .85, 1), ball(.03, S.brass, 0, .22, 0), cyl(.05, .04, .16, S.glass, .22, .03, .1))), -1.95, .0, -.35, .4, 1.25, .5);
      const teddy = put(R, bake(F.teddy(K.mat(0x8a5a32, { roughness: 1 }))), .35, 0, -2.5, .2, 1.45, .5), schirm = put(R, bake(group(lathe([[.14, 0], [.17, .55]], S.brass), path([[0, .1, 0], [.06, .95, .02], [.12, 1.0, .02], [.14, .92, .02]], .02, S.woodDark), limb([-.04, .2, 0], [-.09, .85, .02], .04, .02, S.black))), 2.2, 0, -4.4, 0, 1.6, .5);

      R.turn(dame, 2.6, 'Die Bronzefigur am Ende des Flurs hat sich umgedreht.'); R.turn(katze, 2.4, 'Die Porzellankatze blickt zur Wand.'); R.turn(teddy, 2.8, 'Der Teddybär auf dem Teppich sitzt andersherum.');
      R.pic(st, 'Auf dem Strandbild ist es Nacht, und drei Gestalten stehen im Sand.'); R.pic(zf, 'Das Zimmermädchen ist aus seinem Bild verschwunden.');
      R.gone(wagen, 'Der Wagen des Zimmermädchens ist verschwunden.'); R.gone(tablett, 'Das Tablett vor Zimmer 311 fehlt.'); R.gone(schirm, 'Der Schirmständer am Ende des Flurs ist verschwunden.'); R.gone(konsole, 'Der Konsolentisch ist verschwunden, die Katze schwebt.');
      ghost(R, 'lang', .25, 0, -5.9, 'Am Ende des Flurs stand eine viel zu große Gestalt.', 1.1); ghost(R, 'dame', -1.9, 0, -4.2, 'Vor Zimmer 313 stand eine blasse Dame.', 1.05); ghost(R, 'hut', 1.6, 0, -.7, 'Vor Zimmer 312 stand ein Mann mit Hut.', 1.02);
      rooms.push(R);
    }

    /* ================= 3  Zimmer 313 ================= */
    {
      const R = start(3, 'Zimmer 313', { W: 8.4, D: 7.4, H: 3.4, side: 'R', look: [-.5, .85, -1.3], fov: 62, sky: 0x8a93a4, ambient: .42, tint: [.98, 1.0, 1.02], sat: .75 });
      const tp = teppich('#3a2a40', '#5d4560', '#9a7a5a'); tp.repeat.set(4, 3.5);
      const wt = w => K.mat(0xffffff, { map: K.wallTex(w, 3.4, { base: '#53686a', panel: '#d2c8b0', panelH: .5, panelW: 1, pattern: streifen('rgba(230,220,190,.1)', .16) }) });
      shell(R, K.mat(0xffffff, { map: tp, roughness: 1 }), wt(8.4), { sideMat: wt(7.4) });
      const bett = bake(group(box(2.0, .32, 2.3, S.woodDark, 0, .1, 0), box(1.94, .28, 2.24, weiss, 0, .4, 0), box(2.0, .22, 1.45, rot, 0, .5, .42), box(.8, .16, .42, weiss, -.46, .68, -.82), box(.8, .16, .42, weiss, .46, .68, -.82), box(2.15, 1.25, .1, S.wood, 0, .1, -1.17), box(2.25, .08, .16, S.woodDark, 0, 1.35, -1.17))); put(R, bett, -.9, 0, -2.4, 0, 1); R.add(blob(-.9, -2.3, 1.6, .7, .014, 1.7));
      const nt = () => bake(group(box(.55, .55, .45, S.wood, 0, .05, 0), box(.6, .04, .5, S.woodDark, 0, .6, 0), box(.42, .18, .02, S.woodDark, 0, .34, .23), ball(.02, S.brass, 0, .43, .25))); put(R, nt(), -2.4, 0, -3.3, 0, 1, .5); put(R, nt(), .62, 0, -3.3, 0, 1, .5);
      const lampe = () => bake(group(lathe([[.1, 0], [.12, .04], [.05, .1], [.08, .22], [.03, .32]], S.brass), lathe([[.21, .3], [.13, .58]], K.mat(0xe8b878, { emissive: 0xe89a4a, emissiveIntensity: .7, side: T.DoubleSide })))); put(R, lampe(), -2.4, .64, -3.3); const lm = put(R, lampe(), .62, .64, -3.3); R.add(halo(-2.4, 1.1, -3.25, 1.6, 0xffa95a, .4)); const l1 = R.point(-2.35, 1.35, -2.95, 0xffa65a, 5, 5); R.flicker(l1, null, .14); R.point(.62, 1.4, -2.9, 0xffa65a, 4, 5);
      const wa = P.frame('wald', 2.3, 1.5, { glow: .2, frame: S.woodDark }); put(R, wa.obj, -.9, 2.4, -3.66);
      /* Fenster in der Seitenwand */
      const fen = windowPane(1.7, 1.7, 2, 2, ['#8fb0c4', '#41586e'], S.woodDark); wallAt(R, fen, -1.0, .95); const vh = s => bake(group(...[0, 1, 2, 3, 4].map(i => cyl(.09, .1, 2.35, gruen, i * .13 * s, 0, (i % 2) * .05, 10)))); wallAt(R, vh(1), -2.3, .45); wallAt(R, vh(1), -.35, .45); R.spot([-9, 5.2, -.6], [-.3, 0, -.4], .3, 0xa9c4e2, 260, K.gobo(2, 2)); R.add(K.beam([-4.15, 2.6, -1.8], [-4.15, 2.6, -.2], [-1.6, 0, -1.6], [-1.6, 0, .3], 0x9fbdd8, .12));
      const tvm = P.frame('fernseher', 1.05, .78, { frame: S.black, t: .07, glow: .95 }), tv = group(tvm.obj, bake(group(box(1.2, .95, .55, S.woodDark, 0, -.475, -.26), box(1.5, .6, .6, S.wood, 0, -1.08, -.2)))); put(R, tv, 3.0, 1.1, -3.1, -.3); R.add(blob(3.0, -3.1, 1.0)); const tl = R.point(2.75, 1.2, -2.2, 0x9fd0d8, 3.4, 4.5); R.flicker(tl, null, .3, 2.2);
      const sess = put(R, F.sessel(senf, .95), -3.1, 0, .75, 1.35, 1.05, .9), teddy = put(R, bake(F.teddy(K.mat(0xa06a3a, { roughness: 1 }))), -1.3, .72, -1.95, .45, 1.1), kof = put(R, F.koffer(S.leather), 1.35, 0, -.85, -.45, 1.35, .7);
      const pf = put(R, bake(F.horse(S.woodLight, S.black, S.woodDark)), 2.55, 0, -.5, -.9, .72, .8);
      const mantel = put(R, bake(group(cyl(.03, .035, 1.8, S.woodDark), cyl(.22, .26, .05, S.woodDark), ...[0, 1, 2, 3].map(i => limb([0, 1.65, 0], [Math.sin(i * PI / 2) * .2, 1.8, Math.cos(i * PI / 2) * .2], .018, .015, S.woodDark)), lathe([[.24, .55], [.2, 1.0], [.22, 1.45], [.08, 1.62]], blau, .06, 0, .1, { sz: .6 }))), 1.75, 0, -3.25, .3, 1.1, .4);
      const bw = P.frame('personal', 1.4, .95, { glow: .2, t: .07 }); wallAt(R, bw.obj, 1.15, 1.9);

      R.turn(teddy, 2.6, 'Der Teddybär auf dem Bett hat sich weggedreht.'); R.turn(pf, 2.4, 'Das Schaukelpferd steht andersherum.');
      R.pic(wa, 'Der Hirsch ist aus dem Waldbild verschwunden, stattdessen leuchten dort Augen.'); R.pic(tvm, 'Im Fernseher ist statt des Testbilds ein Gesicht zu sehen.'); R.pic(bw, 'Auf dem Foto der Belegschaft haben sich alle umgedreht.');
      R.gone(kof, 'Der Koffer neben dem Bett ist verschwunden.'); R.gone(lm, 'Die rechte Nachttischlampe fehlt.'); R.gone(mantel, 'Der Kleiderständer mit dem blauen Mantel ist verschwunden.'); R.gone(sess, 'Der gelbe Sessel am Fenster fehlt.');
      ghost(R, 'dame', -3.35, 0, -2.3, 'Zwischen Bett und Fenster stand eine blasse Dame.'); ghost(R, 'sitz', -.35, .28, -1.55, 'Auf der Bettkante saß jemand.', 1.05); ghost(R, 'hut', 2.05, 0, -1.9, 'Neben dem Fernseher stand ein Mann mit Hut.', 1.05);
      rooms.push(R);
    }

    /* ================= 4  Speisesaal ================= */
    {
      const R = start(4, 'Speisesaal', { W: 12, D: 10, H: 4.8, side: 'L', look: [.1, 1.0, -2.0], fov: 59, sky: 0x9ca894, ambient: .4, tint: [1.0, 1.02, .95], sat: .75 });
      const fl = K.herring('#7a5230', '#2a170b'); fl.repeat.set(4, 3.4);
      shell(R, K.mat(0xffffff, { map: fl, roughness: .5, envMap: K.env, envMapIntensity: .25 }), K.mat(0xffffff, { map: K.wallTex(12, 4.8, { base: '#31504a', panel: '#d0c4a6', panelH: 1.15, panelW: 1.2, pattern: streifen('rgba(0,0,0,.14)', .3) }) }));
      const tisch = (x, z, r = .85) => { const t = put(R, bake(group(lathe([[r + .1, .25], [r + .03, .7], [r, .78], [0, .78]], weiss, 0, 0, 0, { folds: 9, depth: .12, foldTop: .8 }), cyl(.06, .1, .7, S.woodDark))), x, 0, z, 0, 1, r * 1.35); return t; };
      const gedeck = a => { const q = []; for (const w of a) q.push(cyl(.17, .13, .02, K.mat(0xe8e4d8, { roughness: .3 }), Math.sin(w) * .55, .79, Math.cos(w) * .55), box(.02, .01, .2, S.steel, Math.sin(w + .38) * .55, .79, Math.cos(w + .38) * .55)); return bake(group(...q)); };
      const kerze = () => bake(group(cyl(.08, .1, .03, S.brass), cyl(.025, .025, .28, S.cloth, 0, .03, 0, 8), ball(.025, K.glow(0xffc070, 1.6), 0, .35, 0, .7, 1.6, .7)));
      const T1 = [-2.35, .45], T2 = [1.55, .9], T3 = [-.55, -2.3], T4 = [3.55, -1.9]; const ch = {};
      for (const [k, [x, z], w] of [['a', T1, [2.2, -.9, .6]], ['b', T2, [.4, 2.9, -1.7]], ['c', T3, [1.5, -1.6, 3.1]], ['d', T4, [.3, 2.1, -1.5]]]) { tisch(x, z); put(R, gedeck(w), x, 0, z); ch[k] = w.map(a => { const c = put(R, F.stuhl(S.woodDark, rot), x + Math.sin(a) * 1.15, 0, z + Math.cos(a) * 1.15, a + PI, 1); return c; }); }
      const k1 = put(R, kerze(), T1[0], .79, T1[1], 0, 1.2); put(R, kerze(), T3[0], .79, T3[1], 0, 1.2); put(R, kerze(), T4[0], .79, T4[1], 0, 1.2); void k1; for (const q of [T1, T3, T4]) R.add(halo(q[0], 1.22, q[1], 1.2, 0xffa050, .45)); R.flicker(R.point(T1[0], 1.6, T1[1], 0xff9a4a, 4, 5), null, .2, 1.6); R.flicker(R.point(T4[0], 1.6, T4[1], 0xff9a4a, 5, 5), null, .2, 1.9);
      const torte = put(R, bake(group(cyl(.34, .34, .02, S.steel), cyl(.3, .3, .16, K.mat(0xe9d9c6), 0, .02, 0), cyl(.21, .21, .15, K.mat(0xd99a9a), 0, .18, 0), cyl(.13, .13, .13, K.mat(0xe9d9c6), 0, .33, 0), ball(.045, rot, 0, .49, 0))), T2[0], .79, T2[1], 0, 1.15);
      /* Buffet mit Eisschwan */
      put(R, bake(group(box(3.4, .95, .8, S.wood), box(3.5, .06, .9, weiss, 0, .95, 0), box(3.5, .3, .02, weiss, 0, .68, .45), ...[-1.3, .95, 1.4].map((x, i) => ball(.2, S.steel, x, 1.02, .05, 1.2, .85, .9)))), -2.9, 0, -4.35); R.add(blob(-2.9, -4.2, 2.2, .7, .013, .9));
      const eis = K.mat(0xd6eef2, { roughness: .1, emissive: 0x6fa9b8, emissiveIntensity: .35, envMap: K.env, envMapIntensity: .9 }), schwan = put(R, bake(F.schwan(eis)), -3.05, 1.02, -4.3, .9, 1.15); R.point(-3.0, 2.5, -3.5, 0xbfe0e8, 4.5, 4.5);
      const kell = put(R, bake(F.mann({ jacke: S.black, hose: S.black, schuerze: true, tablett: true, armR: [[.22, 1.42, 0], [.36, 1.2, .14], [.38, 1.38, .34]] })), .95, 0, -3.75, .1, 1.08, .6);
      const sp = P.frame('speise', 1.15, 1.6, { frame: S.woodDark, t: .08, glow: .28 }); put(R, sp.obj, 2.35, 2.2, -4.95); R.point(2.3, 3.4, -4.0, 0xffc88a, 4, 4.5);
      const ga = P.frame('gast', 1.35, 1.7, { glow: .18 }); wallAt(R, ga.obj, .7, 2.7); picLamp(R, 5.96, 3.75, .7, -PI / 2);
      const kla = bake(group(box(1.5, 1.2, .55, S.black), box(1.4, .06, .35, S.black, 0, .68, .4), box(1.3, .03, .16, weiss, 0, .74, .44), ...Array.from({ length: 14 }, (_, i) => box(.03, .03, .09, S.black, -.6 + i * .092, .765, .4)), box(.08, .68, .08, S.black, -.62, 0, .5), box(.08, .68, .08, S.black, .62, 0, .5), box(.5, .3, .02, S.cloth, 0, 1.0, .3))); put(R, kla, 5.35, 0, -2.4, -PI / 2, 1.1, 1.1);
      const eng = put(R, bake(F.angel(S.plaster)), 4.75, .55, -4.2, -.45, .82); R.add(at(F.pedestal(.55, .75, S.marbleDark), 4.75, 0, -4.2), blob(4.75, -4.2, .8));
      R.spot([2.5, 9.5, 5.4], [.2, 0, -1.2], .52, 0xd8e0d0, 110, null, .9);

      R.turn(schwan, 2.6, 'Der Eisschwan auf dem Buffet hat sich gedreht.'); R.turn(kell, 2.6, 'Der Kellner aus Wachs hat sich zur Wand gedreht.'); R.turn(eng, 2.4, 'Der Gipsengel in der Ecke hat sich abgewendet.');
      R.pic(sp, 'Auf der Tafel steht statt der Speisen: Für dich gedeckt.'); R.pic(ga, 'Der Dame auf dem Porträt fehlt alle Farbe, ihre Augen sind leer.');
      R.gone(torte, 'Die Torte auf dem vorderen Tisch ist verschwunden.'); R.gone(kla, 'Das Klavier an der Wand ist verschwunden.'); R.gone(ch.a[0], 'Am linken Tisch fehlt ein Stuhl.'); R.gone(ch.d[2], 'Am rechten hinteren Tisch fehlt ein Stuhl.');
      ghost(R, 'sitz', T3[0] + Math.sin(1.5) * 1.15, 0, T3[1] + Math.cos(1.5) * 1.15, 'Am hinteren Tisch saß ein Gast.', 1.05); ghost(R, 'lang', -.35, 0, -4.35, 'Neben dem Buffet stand eine viel zu große Gestalt.', 1.08); ghost(R, 'dame', -5.0, 0, -3.0, 'Ganz links vor dem Buffet stand eine blasse Dame.');
      rooms.push(R);
    }

    /* ================= 5  Küche ================= */
    {
      const R = start(5, 'Küche', { W: 9.6, D: 8, H: 3.6, side: 'R', look: [-.4, 1.0, -1.7], fov: 60, sky: 0xa8bab4, ambient: .46, tint: [.96, 1.03, .98], sat: .68 });
      const fl = K.checker('#a9aa9c', '#4a5550'); fl.repeat.set(5, 4.2); const kach = (g, w, h, s) => { const q = .2 * s; g.strokeStyle = 'rgba(20,40,36,.55)'; g.lineWidth = 2; for (let y = h; y > h * .38; y -= q) for (let x = 0; x < w; x += q) { g.fillStyle = `rgba(225,232,220,${.42 + ((x * 7 + y * 3) % 10) * .015})`; g.fillRect(x, y - q, q, q); g.strokeRect(x, y - q, q, q); } };
      const wt = w => K.mat(0xffffff, { map: K.wallTex(w, 3.6, { base: '#7d8d84', pattern: kach, crown: false }), roughness: .5 });
      shell(R, K.mat(0xffffff, { map: fl, roughness: .45 }), wt(9.6), { sideMat: wt(8) });
      R.spot([1.5, 8.5, 2.5], [-.3, 0, -1.2], .5, 0xdcebe2, 120, null, .8); const nl = R.point(-.6, 3.0, -1.0, 0xcfe8dc, 6, 7); R.flicker(nl, null, .3, 1.8); R.fix(box(1.8, .06, .16, K.glow(0xd8f0e4, 1.2), -.6, 3.35, -.9)); R.add(halo(-.6, 3.3, -.9, 2.4, 0xc8e8dc, .3));
      /* Insel mit Topfgitter */
      put(R, bake(group(box(2.7, .06, 1.1, S.steel, 0, .86, 0), box(2.5, .05, .95, S.steel, 0, .25, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => box(.07, .88, .07, S.steel, a * 1.25, 0, b * .46)), box(.8, .18, .5, S.iron, -.6, .3, 0), lathe([[.2, 0], [.26, .22]], S.brass, .6, .3, 0))), -.5, 0, -.7); R.add(blob(-.5, -.7, 2, .7, .014, 1.1));
      const topf = (r, h, m = S.steel) => group(cyl(r, r * .94, h, m), ring(r, .012, m, 0, h, 0), limb([r, h * .8, 0], [r + .13, h * .82, 0], .02, .02, S.black), limb([-r, h * .8, 0], [-r - .13, h * .82, 0], .02, .02, S.black));
      const kup = K.metal(0xb5653a, .3), gitter = group(box(2.3, .04, .06, S.iron, 0, 0, -.25), box(2.3, .04, .06, S.iron, 0, 0, .25), ...[-1, 1].flatMap(s => [cyl(.012, .012, .85, S.iron, s * 1.05, 0, -.25, 6), cyl(.012, .012, .85, S.iron, s * 1.05, 0, .25, 6)])); [-.9, -.45, 0, .5, .95].forEach((x, i) => { const r = .15 + (i * 2 % 3) * .03; gitter.add(cyl(r, r * .85, .14, i % 2 ? S.steel : kup, x, -.5, (i % 2 ? 1 : -1) * .25), limb([x, -.36, (i % 2 ? 1 : -1) * .25], [x, 0, (i % 2 ? 1 : -1) * .25], .012, .012, S.iron)); }); const pots = put(R, bake(gitter), -.5, 2.6, -.75);
      const gt = put(R, bake(topf(.27, .34)), -1.2, .92, -.7, .3, 1.15); const waage = put(R, bake(group(box(.4, .14, .3, rot), cyl(.02, .02, .14, S.steel, 0, .14, 0), cyl(.22, .16, .06, S.brass, 0, .28, 0), (() => { const c = cyl(.1, .1, .02, weiss); c.rotation.x = PI / 2; c.position.set(0, .07, .16); return c; })())), .35, .92, -.6, .35, 1.25);
      /* Herd und Haube an der Rückwand */
      put(R, bake(group(box(2.0, .9, .8, S.iron), box(2.06, .05, .86, S.black, 0, .9, 0), box(.8, .45, .03, S.black, -.48, .2, .41), box(.8, .45, .03, S.black, .48, .2, .41), box(.75, .03, .04, S.steel, -.48, .72, .45), box(.75, .03, .04, S.steel, .48, .72, .45), at(topf(.24, .25, kup), -.55, .95, 0), at(topf(.19, .2), .4, .95, .1), lathe([[1.0, 0], [.95, .12], [.35, .6], [.3, 1.1]], S.steel, 0, 2.2, 0, { seg: 4, sz: .55 }))), -1.1, 0, -3.55); R.add(blob(-1.1, -3.4, 1.5, .7, .013, .8)); R.add(halo(-1.65, .98, -3.45, .8, 0x6fa8ff, .3));
      const kuehl = put(R, bake(group(box(1.15, 2.2, .8, weiss), box(1.09, 1.3, .05, weiss, 0, .82, .4), box(1.09, .7, .05, weiss, 0, .06, .4), box(.04, .5, .06, S.steel, -.44, 1.1, .46), box(.04, .3, .06, S.steel, -.44, .35, .46))), 1.35, 0, -3.5, 0, 1, .9); void kuehl;
      const ka = P.frame('kalender', .85, 1.15, { frame: S.black, t: .04, glow: .22 }); put(R, ka.obj, 2.65, 1.9, -3.96);
      const wn = P.frame('strand', 1.35, 1.1, { frame: weiss, t: .07, glow: .2 }); wallAt(R, wn.obj, -.1, 2.25);
      /* Regal links, Koch, Hahn, Eule, Hocker, Besen */
      const reg = group(...[0, 1, 2].map(i => box(.5, .05, 2.0, S.woodLight, 0, .5 + i * .62, 0)), ...[-1, 1].flatMap(b => [box(.05, 1.85, .05, S.woodDark, -.2, 0, b * .97), box(.05, 1.85, .05, S.woodDark, .2, 0, b * .97)])); for (let i = 0; i < 9; i++) reg.add(cyl(.1, .1, .22 + (i % 3) * .06, [weiss, senf, gruen][i % 3], 0, .55 + (i / 5 | 0) * .62, -.8 + (i % 5) * .4)); put(R, bake(reg), -4.35, 0, -2.3); R.add(blob(-4.3, -2.3, .7, .7, .014, 1.3));
      const hahn = put(R, bake(F.hahn()), -4.3, 1.79, -1.75, 1.1, 1.45); const koch = put(R, bake(F.mann({ jacke: weiss, hose: K.mat(0x3c4650), hut: 'koch', schuerze: true, armR: [[.22, 1.42, 0], [.34, 1.2, .14], [.3, 1.3, .4]] })), 3.35, 0, -2.6, -.1, 1.02, .6);
      const saeck = put(R, bake(group(lathe([[.3, 0], [.36, .2], [.33, .5], [.14, .66], [.2, .76]], S.woodLight), lathe([[.26, 0], [.31, .2], [.27, .42], [.1, .55], [.16, .62]], S.cloth, .52, 0, .25))), -3.75, 0, .4, .2, 1.1, .8), hocker = put(R, bake(group(cyl(.22, .22, .06, rot, 0, .6, 0), ...[0, 1, 2, 3].map(i => limb([Math.sin(i * 1.57) * .15, .6, Math.cos(i * 1.57) * .15], [Math.sin(i * 1.57) * .24, .02, Math.cos(i * 1.57) * .24], .02, .02, S.steel)))), 1.6, 0, .1, .2, 1.15, .4);
      const schwein = put(R, bake(group(ball(.19, K.mat(0xd99a9a, { roughness: .35 }), 0, .2, 0, 1, .9, 1.35), ball(.12, K.mat(0xd99a9a, { roughness: .35 }), 0, .26, .24), cyl(.05, .05, .06, K.mat(0xc27a7a), 0, .22, .34), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cyl(.045, .04, .1, K.mat(0xc27a7a), a * .1, 0, b * .13)), cone(.045, .08, K.mat(0xc27a7a), -.07, .34, .22), cone(.045, .08, K.mat(0xc27a7a), .07, .34, .22), ball(.013, S.shade, -.045, .3, .35), ball(.013, S.shade, .045, .3, .35))), 1.35, 2.2, -3.4, .4, 1.4);

      R.turn(koch, 2.7, 'Der Koch aus Wachs steht mit dem Gesicht zur Wand.'); R.turn(hahn, 2.4, 'Der bunte Hahn auf dem Regal hat sich gedreht.'); R.turn(schwein, 2.4, 'Das Sparschwein auf dem Kühlschrank blickt nach hinten.');
      R.pic(ka, 'Auf dem Kalender steht statt des 12. Oktober: Immer, 313.'); R.pic(wn, 'Auf dem Strandplakat ist es Nacht, und Gestalten stehen im Sand.');
      R.gone(pots, 'Die hängenden Töpfe über der Insel sind verschwunden.'); R.gone(waage, 'Die rote Küchenwaage fehlt.'); R.gone(gt, 'Der große Topf auf der Insel ist verschwunden.'); R.gone(saeck, 'Die Mehlsäcke am Regal sind verschwunden.'); R.gone(hocker, 'Der rote Hocker fehlt.');
      ghost(R, 'lang', .25, 0, -2.8, 'Hinter der Insel stand eine viel zu große Gestalt.', 1.08); ghost(R, 'dame', -3.2, 0, -2.9, 'Neben dem Herd stand eine blasse Dame.'); ghost(R, 'hut', 2.55, 0, -1.2, 'Mitten in der Küche stand ein Mann mit Hut.', .98);
      rooms.push(R);
    }

    /* ================= 6  Waschkeller ================= */
    {
      const R = start(6, 'Waschkeller', { W: 9.4, D: 8, H: 3.3, side: 'L', look: [.3, .95, -1.6], fov: 60, sky: 0x8e9a8a, ambient: .42, tint: [.97, 1.03, .9], sat: .65, fog: 0x080b08 });
      const fl = K.rough(0x5c5f58, .4, 95); fl.repeat.set(3, 3); const mauer = (g, w, h, s) => { const q = .22 * s; const r = K.rng(12); for (let y = 0; y < h / (q / 2); y++) for (let x = -1; x < w / q; x++) { g.fillStyle = `rgba(${r() > .5 ? '230,230,205' : '20,25,15'},${r() * .16})`; g.fillRect((x + (y & 1) * .5) * q, y * q / 2, q, q / 2); g.strokeStyle = 'rgba(10,14,8,.5)'; g.lineWidth = 2; g.strokeRect((x + (y & 1) * .5) * q, y * q / 2, q, q / 2); } };
      const wt = w => K.mat(0xffffff, { map: K.wallTex(w, 3.3, { base: '#7c806c', pattern: mauer, crown: false }) }); shell(R, K.mat(0xffffff, { map: fl, roughness: .7 }), wt(9.4), { sideMat: wt(8) });
      R.spot([-1.5, 8, 3.5], [.5, 0, -1.2], .5, 0xe2e6c8, 110, null, .8); const l1 = R.point(.4, 2.7, -1.0, 0xe0e4b0, 7, 7); R.flicker(l1, null, .4, 1.5); R.add(cyl(.01, .01, .5, S.black, .4, 2.8, -1.0, 6), ball(.07, K.glow(0xfff0b8, 1.3), .4, 2.76, -1.0), halo(.4, 2.76, -1.0, 2.0, 0xf0e8a8, .4));
      /* Waschmaschinen */
      const wm = (on) => { const g = [box(.92, 1.05, .8, weiss), box(.92, .16, .03, S.iron, 0, .86, .4), ball(.035, S.steel, .32, .94, .43), box(.2, .06, .03, K.glow(on ? 0xff7a1a : 0x20302a, 1), -.28, .91, .41)]; const r1 = ring(.27, .05, S.steel, 0, .46, .42), d = cyl(.25, .25, .02, S.black, 0, 0, 0); d.rotation.x = PI / 2; d.position.set(0, .46, .41); g.push(r1, d); return bake(group(...g)); };
      const m = [-3.1, -2.1, -1.1, -.1].map((x, i) => put(R, wm(i === 1), x, 0, -3.5)); R.add(blob(-1.6, -3.4, 2.4, .7, .013, .8));
      /* Heizkessel mit Rohren */
      const kessel = bake(group(cyl(.62, .62, 1.75, S.iron, 0, .15, 0), ball(.62, S.iron, 0, 1.9, 0, 1, .45, 1), ring(.63, .03, S.brass, 0, .7, 0), ring(.63, .03, S.brass, 0, 1.4, 0), box(.44, .34, .1, S.black, 0, .42, .58), box(.3, .05, .05, K.glow(0xff7a1a, 1.3), 0, .54, .64), box(.3, .05, .05, K.glow(0xff5a0a, 1.1), 0, .45, .64), cyl(.12, .12, 1.2, S.iron, 0, 2.05, 0))); put(R, kessel, 2.15, 0, -3.1, -.1, 1, 1.0); R.add(halo(2.05, .52, -2.4, 1.3, 0xff7a1a, .4)); R.flicker(R.point(1.95, .6, -2.0, 0xff7a2a, 4, 4), null, .3, 1.4);
      R.fix(limb([-4.7, 2.85, -3.7], [4.7, 2.85, -3.7], .07, .07, S.iron), limb([-4.7, 2.62, -3.75], [1.7, 2.62, -3.75], .045, .045, K.metal(0xb5653a, .4)), limb([4.5, 2.7, -3.7], [4.5, 2.7, 4], .07, .07, S.iron), ...[-3.1, -2.1, -1.1, -.1].map(x => limb([x, 2.62, -3.75], [x, 1.0, -3.8], .03, .03, K.metal(0xb5653a, .4))));
      const wa = P.frame('warnung', 1.05, 1.05, { frame: S.black, t: .04, glow: .2 }); put(R, wa.obj, .95, 1.95, -3.96); const wp = P.frame('waschplan', 1.4, 1.4, { frame: S.woodLight, t: .06, glow: .18 }); wallAt(R, wp.obj, .55, 1.95); R.point(3.6, 2.5, .6, 0xe6e2b8, 3.5, 4);
      /* Leine mit Laken, Wäschewagen, Regal, Puppe, Zwerg, Bügelbrett */
      const laken = group(limb([-4.65, 2.45, -1.5], [-1.7, 2.45, -2.4], .012, .012, S.cloth)); for (let i = 0; i < 2; i++) { const q = K.mesh(new T.PlaneGeometry(1.15, 1.45, 12, 6), S.cloth, -3.85 + i * 1.3, 1.72, -1.75 - i * .4); const p = q.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 9 + i) * .06 * (1 - p.getY(k))); q.geometry.computeVertexNormals(); q.rotation.y = .3; laken.add(q); } bake(laken); put(R, laken, 0, 0, 0);
      const wagen = put(R, bake(group(box(1.05, .6, .7, S.woodLight, 0, .22, 0), box(1.1, .05, .75, S.steel, 0, .8, 0), ball(.3, weiss, -.18, .82, 0, 1.2, .6, 1), ball(.26, blau, .22, .84, .08, 1.1, .6, 1), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ball(.09, S.black, a * .42, .1, b * .26)))), .55, 0, -.55, .35, 1.1, .95);
      const puppe = put(R, bake(F.mannequin(S.cloth, S.woodDark)), 1.05, 0, -2.0, -.5, 1.0, .5), zwerg = put(R, bake(F.zwerg()), 3.2, 0, -1.2, -.7, 1.45, .5);
      const brett = put(R, bake(group(box(1.5, .06, .42, blau, 0, .85, 0), limb([-.45, .85, 0], [.45, .02, .16], .02, .02, S.steel), limb([.45, .85, 0], [-.45, .02, .16], .02, .02, S.steel), limb([-.45, .85, -.05], [.45, .02, -.16], .02, .02, S.steel), limb([.45, .85, -.05], [-.45, .02, -.16], .02, .02, S.steel))), 2.55, 0, .55, .5, 1.05, .9), eisen = put(R, bake(group(lathe([[.16, 0], [.15, .05], [.05, .12]], S.steel, 0, 0, 0, { sz: 1.6 }), path([[0, .1, -.12], [0, .24, -.1], [0, .24, .1], [0, .1, .12]], .025, S.black))), 2.7, .96, .5, .6, 1.2); void eisen;
      const eimer = put(R, bake(group(lathe([[.2, 0], [.26, .42]], K.mat(0xb8452a, { side: T.DoubleSide })), limb([.1, .1, 0], [.35, 1.5, -.1], .02, .02, S.woodLight))), -2.0, 0, -.6, .2, 1.1, .5);

      R.turn(puppe, 2.4, 'Die Schneiderpuppe hat sich gedreht.'); R.turn(zwerg, 2.5, 'Der Gartenzwerg steht mit dem Gesicht zur Wand.');
      R.pic(wa, 'Auf dem Warnschild ist statt des Blitzes ein Auge.'); R.pic(wp, 'Im Waschplan sind alle Felder rot durchgestrichen.');
      R.gone(m[3], 'Die rechte Waschmaschine ist verschwunden.'); R.gone(wagen, 'Der Wäschewagen ist verschwunden.'); R.gone(eimer, 'Der rote Putzeimer fehlt.'); R.gone(laken, 'Die Laken auf der Leine sind verschwunden.'); R.gone(kessel, 'Der Heizkessel ist verschwunden.');
      ghost(R, 'dame', -2.9, 0, -1.2, 'Vor den aufgehängten Laken stand eine blasse Dame.'); ghost(R, 'lang', -.75, 0, -2.3, 'Vor den Waschmaschinen stand eine viel zu große Gestalt.', 1.05); ghost(R, 'hut', 1.75, 0, -.75, 'Hinter dem Bügelbrett stand ein Mann mit Hut.', 1.0);
      rooms.push(R);
    }
    return B.finish(rooms);
  };
})();
