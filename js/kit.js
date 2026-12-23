/* Geisterschicht: Werkzeugkasten für Texturen, Materialien und Formen. */
window.GS = window.GS || {};
(() => {
  'use strict';
  const T = THREE;
  const K = GS.kit = {};

  K.rng = seed => () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  K.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  K.lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- Rauschen (kachelbar) ---------- */
  const noiseCache = new Map();
  K.noise = (size, cells, seed) => {
    const key = size + '/' + cells + '/' + seed;
    if (noiseCache.has(key)) return noiseCache.get(key);
    const out = new Float32Array(size * size), rnd = K.rng(seed);
    let amp = 1, sum = 0;
    for (let o = 0, c = cells; o < 5 && c <= size / 2; o++, c *= 2, amp *= .55) {
      const lat = Float32Array.from({ length: c * c }, rnd);
      sum += amp;
      for (let y = 0; y < size; y++) {
        const fy = y / size * c, y0 = fy | 0, y1 = (y0 + 1) % c; let ty = fy - y0; ty = ty * ty * (3 - 2 * ty);
        for (let x = 0; x < size; x++) {
          const fx = x / size * c, x0 = fx | 0, x1 = (x0 + 1) % c; let tx = fx - x0; tx = tx * tx * (3 - 2 * tx);
          const a = lat[y0 * c + x0], b = lat[y0 * c + x1], d = lat[y1 * c + x0], e = lat[y1 * c + x1];
          out[y * size + x] += amp * (a + (b - a) * tx + (d - a) * ty + (a - b - d + e) * tx * ty);
        }
      }
    }
    for (let i = 0; i < out.length; i++) out[i] /= sum;
    noiseCache.set(key, out);
    return out;
  };

  K.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  let speck;
  const speckCanvas = () => {
    if (speck) return speck;
    const n = K.noise(256, 4, 11), f = K.noise(256, 32, 12);
    speck = K.canvas(256, 256);
    const g = speck.getContext('2d'), im = g.createImageData(256, 256);
    for (let i = 0; i < n.length; i++) {
      const v = K.clamp(255 * (.35 + (n[i] - .5) * 1.5 + (f[i] - .5) * .7 + .4), 0, 255);
      im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return speck;
  };
  /* Schmutz und Alter über eine Zeichnung legen */
  K.grunge = (g, w, h, a = .4, cell = 256) => {
    g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'multiply';
    for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) g.drawImage(speckCanvas(), x, y, cell, cell);
    g.restore();
  };

  K.tex = (w, h, draw, rx = 1, ry = 1) => {
    const c = K.canvas(w, h); draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4;
    return t;
  };

  /* ---------- Oberflächen ---------- */
  const rgb = hex => [hex >> 16 & 255, hex >> 8 & 255, hex & 255];
  K.marble = (base, vein, seed = 3) => {
    const a = rgb(base), b = rgb(vein), n = K.noise(256, 3, seed), f = K.noise(256, 16, seed + 1);
    return K.tex(256, 256, g => {
      const im = g.createImageData(256, 256);
      for (let i = 0; i < n.length; i++) {
        const x = i % 256, y = i >> 8;
        let v = Math.abs(Math.sin((x + y * 1.0) / 256 * Math.PI * 2 + n[i] * 9));
        v = Math.pow(1 - v, 5) * .8 + (f[i] - .5) * .35;
        for (let c = 0; c < 3; c++) im.data[i * 4 + c] = K.lerp(a[c], b[c], K.clamp(v, 0, 1));
        im.data[i * 4 + 3] = 255;
      }
      g.putImageData(im, 0, 0);
    });
  };
  K.rough = (base, amp = .35, seed = 21, cells = 6) => {
    const a = rgb(base), n = K.noise(256, cells, seed), f = K.noise(256, 48, seed + 5);
    return K.tex(256, 256, g => {
      const im = g.createImageData(256, 256);
      for (let i = 0; i < n.length; i++) {
        const v = 1 + ((n[i] - .5) * 2 + (f[i] - .5) * .8) * amp;
        for (let c = 0; c < 3; c++) im.data[i * 4 + c] = K.clamp(a[c] * v, 0, 255);
        im.data[i * 4 + 3] = 255;
      }
      g.putImageData(im, 0, 0);
    });
  };
  K.wood = (base, dark, planks = 1, seed = 5) => K.tex(256, 256, (g, w, h) => {
    const r = K.rng(seed), pw = w / planks;
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let p = 0; p < planks; p++) {
      g.save(); g.beginPath(); g.rect(p * pw, 0, pw, h); g.clip();
      g.globalAlpha = r() * .35; g.fillStyle = dark; g.fillRect(p * pw, 0, pw, h);
      for (let i = 0; i < 46 / Math.sqrt(planks); i++) {
        g.globalAlpha = .08 + r() * .22; g.strokeStyle = dark; g.lineWidth = .5 + r() * 2;
        const x = (p + r()) * pw, b = (r() - .5) * 14;
        g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + b, h * .3, x - b, h * .7, x, h); g.stroke();
      }
      g.restore();
      if (planks > 1) { g.globalAlpha = .8; g.fillStyle = '#080605'; g.fillRect(p * pw - .75, 0, 1.5, h); const y = r() * h; g.fillRect(p * pw, y, pw, 1.5); }
    }
    g.globalAlpha = 1; K.grunge(g, w, h, .3);
  });
  K.checker = (a, b, n = 2) => K.tex(512, 512, (g, w) => {
    const s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * s, y * s, s, s);
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; g.strokeRect(x * s, y * s, s, s);
    }
    K.grunge(g, w, w, .5);
  });
  K.herring = (a, b) => K.tex(512, 512, (g, w) => {
    const r = K.rng(8); g.fillStyle = b; g.fillRect(0, 0, w, w);
    const s = 32, l = 128;
    for (let row = -8; row < 24; row++) for (let col = -4; col < 8; col++) {
      for (const k of [0, 1]) {
        g.save(); g.translate(col * s * 2 * 2 + (row % 4) * s + (k ? s : 0), row * s + (k ? 0 : 0)); 
        g.fillStyle = a; g.globalAlpha = .55 + r() * .45;
        if (k) g.fillRect(0, 0, l - s - 2, s - 2); else g.fillRect(0, 0, s - 2, l - s - 2);
        g.restore();
      }
    }
    K.grunge(g, w, w, .5);
  });

  /* Wand: Sockel, Zierleisten, Muster und Schattenkanten in einer Zeichnung. */
  K.wallTex = (wm, hm, o = {}) => {
    const s = Math.min(100, 1200 / wm);
    return K.tex(Math.round(wm * s), Math.round(hm * s), (g, w, h) => {
      g.fillStyle = o.base || '#46504c'; g.fillRect(0, 0, w, h);
      if (o.pattern) o.pattern(g, w, h, s);
      const wh = (o.panelH || 0) * s;
      if (wh) {
        const y = h - wh; g.fillStyle = o.panel || '#2a1d14'; g.fillRect(0, y, w, wh);
        const n = Math.max(1, Math.round(wm / (o.panelW || .9))), pw = w / n;
        for (let i = 0; i < n; i++) {
          const x = i * pw + pw * .12, pw2 = pw * .76, py = y + wh * .16, ph = wh * .62;
          g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, py, pw2, ph);
          g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3; g.strokeRect(x, py, pw2, ph);
          g.strokeStyle = 'rgba(255,235,205,.13)'; g.lineWidth = 1.5; g.strokeRect(x + 4, py + 4, pw2 - 8, ph - 8);
        }
        g.fillStyle = 'rgba(255,235,205,.16)'; g.fillRect(0, y, w, 4);
        g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, y + 5, w, 5);
      }
      if (o.crown !== false) {
        const c = .32 * s; g.fillStyle = o.crown || 'rgba(255,240,215,.13)'; g.fillRect(0, 0, w, c);
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, c, w, 5); g.fillRect(0, c * .45, w, 3);
      }
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, h - .16 * s, w, 2);
      let gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.35, 'rgba(0,0,0,.05)'); gr.addColorStop(.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.5)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      gr = g.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(.12, 'rgba(0,0,0,0)'); gr.addColorStop(.88, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.6)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      K.grunge(g, w, h, .3);
    });
  };

  /* ---------- Material ---------- */
  K.env = null;
  K.mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .8, metalness: 0, ...o });
  K.metal = (color, rough = .35, o = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: .9, envMap: K.env, envMapIntensity: 1.1, ...o });
  K.glow = (color, power = 1) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power) });

  let std;
  /* Materialien, die mehrere Räume teilen */
  K.std = () => std || (std = {
    marble: K.mat(0xffffff, { map: K.marble(0xd9d6cd, 0x8d8a86, 3), roughness: .42 }),
    marbleDark: K.mat(0xffffff, { map: K.marble(0x3a3c40, 0x8b8c8e, 7), roughness: .3 }),
    plaster: K.mat(0xffffff, { map: K.rough(0xc9c1b0, .16, 31), roughness: .92 }),
    granite: K.mat(0xffffff, { map: K.rough(0x4c4a4b, .5, 41, 24), roughness: .5 }),
    sand: K.mat(0xffffff, { map: K.rough(0xb08e5c, .28, 51), roughness: .95 }),
    black: K.mat(0x0c0c0e, { roughness: .35 }),
    shade: K.mat(0x050506, { roughness: 1 }),
    wood: K.mat(0xffffff, { map: K.wood('#5a3a22', '#1d0f07', 1), roughness: .55 }),
    woodDark: K.mat(0xffffff, { map: K.wood('#33200f', '#0d0603', 1, 9), roughness: .5 }),
    woodLight: K.mat(0xffffff, { map: K.wood('#8f6d43', '#3f2812', 1, 13), roughness: .8 }),
    gold: K.metal(0xc79a4a, .38),
    brass: K.metal(0xb58a45, .3),
    steel: K.metal(0x9aa2a8, .33),
    iron: K.metal(0x3d4043, .5),
    bronze: K.metal(0x6d6a48, .5),
    bone: K.mat(0xffffff, { map: K.rough(0xc8b795, .25, 61), roughness: .75 }),
    glass: new T.MeshStandardMaterial({ color: 0x9fc2c4, roughness: .06, metalness: .1, transparent: true, opacity: .13, envMap: K.env, envMapIntensity: 1.6, depthWrite: false }),
    velvet: K.mat(0x5c1418, { roughness: 1 }),
    cloth: K.mat(0xffffff, { map: K.rough(0xa9a69c, .18, 71), roughness: 1, side: T.DoubleSide }),
    leaf: K.mat(0x2f4a2a, { roughness: .7, side: T.DoubleSide }),
    leather: K.mat(0x3a1f14, { roughness: .5 }),
  });

  /* ---------- Formen. y ist bei box, cyl und lathe die Unterkante. ---------- */
  K.mesh = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new T.Mesh(geo, mat); m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = !mat.transparent && !mat.isMeshBasicMaterial;
    return m;
  };
  K.box = (w, h, d, m, x = 0, y = 0, z = 0) => K.mesh(new T.BoxGeometry(w, h, d), m, x, y + h / 2, z);
  K.cyl = (rt, rb, h, m, x = 0, y = 0, z = 0, seg = 24) => K.mesh(new T.CylinderGeometry(rt, rb, h, seg), m, x, y + h / 2, z);
  K.ball = (r, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const b = K.mesh(new T.SphereGeometry(r, 20, 14), m, x, y, z); b.scale.set(sx, sy, sz); return b; };
  K.cone = (r, h, m, x = 0, y = 0, z = 0, seg = 16) => K.mesh(new T.ConeGeometry(r, h, seg), m, x, y + h / 2, z);
  K.ring = (r, t, m, x = 0, y = 0, z = 0, arc = Math.PI * 2) => K.mesh(new T.TorusGeometry(r, t, 8, 28, arc), m, x, y, z);
  /* Drehkörper mit Faltenwurf */
  K.lathe = (pts, m, x = 0, y = 0, z = 0, o = {}) => {
    const geo = new T.LatheGeometry(pts.map(p => new T.Vector2(Math.max(p[0], .0001), p[1])), o.seg || 40);
    if (o.folds) {
      const p = geo.attributes.position, top = o.foldTop || 1.15;
      for (let i = 0; i < p.count; i++) {
        const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), a = Math.atan2(px, pz);
        const f = 1 + (o.depth || .1) * Math.max(0, 1 - py / top) * (Math.sin(a * o.folds + Math.sin(py * 5) * .7) * .7 + Math.sin(a * (o.folds * 2 + 1) + 1) * .3);
        p.setX(i, px * f); p.setZ(i, pz * f);
      }
      geo.computeVertexNormals();
    }
    const l = K.mesh(geo, m, x, y, z);
    if (o.sz) l.scale.z = o.sz;
    return l;
  };
  /* Gliedmaße: Kegelstumpf zwischen zwei Punkten mit runden Enden */
  K.limb = (a, b, ra, rb, m, caps = true) => {
    const g = new T.Group(), A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length();
    const c = K.mesh(new T.CylinderGeometry(rb, ra, L, 12), m);
    c.position.copy(A).addScaledVector(d, .5);
    c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    g.add(c);
    if (caps) g.add(K.ball(ra, m, ...a), K.ball(rb, m, ...b));
    return g;
  };
  K.path = (pts, r, m) => { const g = new T.Group(); for (let i = 1; i < pts.length; i++) { const ra = Array.isArray(r) ? r[i - 1] : r, rb = Array.isArray(r) ? r[i] : r; g.add(K.limb(pts[i - 1], pts[i], ra, rb, m)); } return g; };
  K.group = (...c) => { const g = new T.Group(); if (c.length) g.add(...c); return g; };
  K.at = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; if (s !== 1) o.scale.setScalar(s); return o; };

  /* Alle Netze einer Gruppe je Material zu einem Netz verschmelzen */
  K.bake = g => {
    const par = g.parent; if (par) par.remove(g);
    const P = g.position.clone(), Q = g.quaternion.clone(), S = g.scale.clone();
    g.position.set(0, 0, 0); g.quaternion.identity(); g.scale.set(1, 1, 1); g.updateMatrixWorld(true);
    const by = new Map(), v = new T.Vector3(), nm = new T.Matrix3();
    g.traverse(o => { if (o.isMesh) { if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); } });
    g.clear();
    for (const [mat, list] of by) {
      let nv = 0, ni = 0;
      for (const o of list) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni);
      let vo = 0, io = 0, cast = false, recv = false;
      for (const o of list) {
        const G = o.geometry, p = G.attributes.position, n = G.attributes.normal, u = G.attributes.uv; nm.getNormalMatrix(o.matrixWorld);
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(pos, (vo + i) * 3);
          v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(nor, (vo + i) * 3);
          if (u) { uv[(vo + i) * 2] = u.getX(i); uv[(vo + i) * 2 + 1] = u.getY(i); }
        }
        const flip = o.matrixWorld.determinant() < 0, c = G.index ? G.index.count : p.count;
        for (let i = 0; i < c; i += 3) {
          const a = G.index ? G.index.getX(i) : i, b = G.index ? G.index.getX(i + 1) : i + 1, d = G.index ? G.index.getX(i + 2) : i + 2;
          idx[io++] = vo + a; idx[io++] = vo + (flip ? d : b); idx[io++] = vo + (flip ? b : d);
        }
        vo += p.count; cast = cast || o.castShadow; recv = recv || o.receiveShadow; G.dispose();
      }
      const B = new T.BufferGeometry();
      B.setAttribute('position', new T.BufferAttribute(pos, 3)); B.setAttribute('normal', new T.BufferAttribute(nor, 3)); B.setAttribute('uv', new T.BufferAttribute(uv, 2)); B.setIndex(new T.BufferAttribute(idx, 1));
      const m = new T.Mesh(B, mat); m.castShadow = cast; m.receiveShadow = recv; g.add(m);
    }
    g.position.copy(P); g.quaternion.copy(Q); g.scale.copy(S);
    if (par) par.add(g);
    return g;
  };

  /* ---------- Licht und Luft ---------- */
  let blobTex;
  K.blob = (x, z, r, a = .6, y = .012, rz = r) => {
    blobTex = blobTex || K.tex(128, 128, (g, w) => {
      const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.45, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = q; g.fillRect(0, 0, w, w);
    });
    const m = new T.Mesh(new T.PlaneGeometry(r * 2, rz * 2), new T.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: a, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 1;
    return m;
  };
  let haloTex;
  K.halo = (x, y, z, size, color, a = .5) => {
    haloTex = haloTex || K.tex(128, 128, (g, w) => {
      const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.18, 'rgba(255,255,255,.42)'); q.addColorStop(.5, 'rgba(255,255,255,.1)'); q.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = q; g.fillRect(0, 0, w, w);
    });
    const s = new T.Sprite(new T.SpriteMaterial({ map: haloTex, color, transparent: true, opacity: a, blending: T.AdditiveBlending, depthWrite: false }));
    s.position.set(x, y, z); s.scale.setScalar(size); return s;
  };
  let beamTex;
  /* Lichtbahn: Viereck aus vier Punkten, oben hell, unten verblasst */
  K.beam = (a, b, c, d, color, op = .1) => {
    beamTex = beamTex || K.tex(64, 128, (g, w, h) => {
      const im = g.createImageData(w, h), n = K.noise(64, 4, 77);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = x / (w - 1), e = Math.sin(u * Math.PI), s = .6 + .4 * n[(x * 3 % 64)], i = (y * w + x) * 4;
        im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * e * s * Math.pow(1 - y / h, 1.3);
      }
      g.putImageData(im, 0, 0);
    });
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...d], 3));
    G.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); G.setIndex([0, 2, 1, 1, 2, 3]);
    const m = new T.Mesh(G, new T.MeshBasicMaterial({ map: beamTex, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    m.renderOrder = 3; return m;
  };
  K.dust = (w, h, d, n, color = 0xcfd8d8) => {
    const r = K.rng(4), p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { p[i * 3] = (r() - .5) * w; p[i * 3 + 1] = r() * h; p[i * 3 + 2] = (r() - .5) * d; }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(p, 3));
    const m = new T.Points(G, new T.PointsMaterial({ color, size: .018, transparent: true, opacity: .2, depthWrite: false }));
    m.userData.step = t => { m.position.set(Math.sin(t * .05) * .4, Math.sin(t * .037) * .3, Math.cos(t * .043) * .4); };
    return m;
  };
  /* Fensterkreuz als Lichtmaske */
  K.gobo = (cols, rows, arch) => {
    const t = K.tex(256, 256, (g, w, h) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
      const m = 44, W = w - m * 2, H = h - m * 2; g.shadowColor = '#fff'; g.shadowBlur = 5;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const v = 200 + (x * 37 + y * 53) % 55; g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(m + x * W / cols + 4, m + y * H / rows + 4, W / cols - 8, H / rows - 8);
      }
      if (arch) { g.shadowBlur = 0; g.fillStyle = '#000'; g.beginPath(); g.rect(0, 0, w, m + W / 2); g.ellipse(w / 2, m + W / 2, W / 2, W / 2, 0, 0, Math.PI, true); g.fill('evenodd'); }
    });
    t.colorSpace = T.NoColorSpace; return t;
  };
})();
