/* Geisterschicht: Überwachungsbild. Rendert den Raum und legt Kamerarauschen, Zeilen und Störungen darüber. */
(() => {
  'use strict';
  const T = THREE, K = GS.kit, C = GS.cam = {};
  let ren, rt, rtSnap, post, quad, cam, canvas, rooms, cur = null, scareScene, scareCam, scareFace, W = 0, H = 0;
  const zoom = { v: 1, to: 1, x: .5, y: .5 };
  C.glitch = 0; C.archive = 0; C.dawn = 0; C.scare = 0; C.calm = false; C.fade = 0; C.licht = 0; C.tot = 0;

  const frag = `
    precision highp float; varying vec2 vUv; uniform sampler2D tex; uniform float time, glitch, sat, gain, archive, dawn, dark, noise, tot; uniform vec2 res; uniform vec3 tint;
    float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    vec3 tone(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){
      vec2 c=vUv*2.-1.; float r=dot(c,c); c*=(1.+.045*r)/1.045; vec2 uv=c*.5+.5;
      float edge=smoothstep(1.0,.985,max(abs(c.x),abs(c.y)));
      float line=floor(uv.y*res.y*.5);
      float band=smoothstep(.0,.06,fract(uv.y*.7-time*.045))*smoothstep(.16,.06,fract(uv.y*.7-time*.045));
      float tear=(h(vec2(floor(uv.y*26.),floor(time*18.)))-.5)*step(.62,h(vec2(floor(uv.y*9.),floor(time*14.)+3.)));
      uv.x+=tear*glitch*.11+(h(vec2(line,floor(time*24.)))-.5)*(.0011+glitch*.014)+band*.0012;
      float ca=.0011+.0018*r+glitch*.006;
      vec3 col=vec3(texture2D(tex,uv+vec2(ca,0.)).r,texture2D(tex,uv).g,texture2D(tex,uv-vec2(ca,0.)).b);
      col=tone(col*gain); col=pow(col,vec3(1./2.2));
      float l=dot(col,vec3(.3,.59,.11));
      col=mix(vec3(l),col,sat)*tint;
      col=mix(col,vec3(l)*vec3(1.12,.98,.74)+.03,archive);
      col=mix(col,col*vec3(1.35,1.02,.72)+vec3(.16,.07,.0)*(1.-vUv.y*.4),dawn);
      vec2 px=floor(vUv*res); float n=h(px+floor(time*24.)*vec2(17.,31.))-.5, n2=h(floor(px*.5)+floor(time*24.)*vec2(13.,7.))-.5;
      col+=(n*.6+n2*.7)*noise*(1.25-l*.8);
      col*=1.-.085*(.5+.5*sin(vUv.y*res.y*3.14159*.6666));
      col+=band*.018;
      float st=h(vec2(px.x*.35,px.y)+floor(time*30.)*vec2(91.,47.));
      col=mix(col,vec3(st*.55+.05)*vec3(.92,1.,1.),clamp(glitch*glitch*.92,0.,.9));
      col=mix(col,vec3(h(floor(px*vec2(.3,.5))+floor(time*14.)*vec2(37.,19.))*.26+.03+band*.12)*vec3(.85,1.,1.),tot);
      col*=1.-.42*r*.55; col=mix(col,vec3(.012,.018,.019),dark);
      gl_FragColor=vec4(max(col,0.)*edge,1.);
    }`;

  C.init = el => {
    canvas = el;
    try { ren = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch (e) { return false; }
    if (!ren.getContext()) return false;
    ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.NoToneMapping;
    ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
    /* Spiegelungen für Metall: ein dunkler Raum mit wenigen hellen Flächen */
    const e = new T.Scene(), add = (c, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new T.Color(0x0a0d0e); add(new T.Color(1.6, 2.1, 2.3), 5, 7, 8, 5, 2); add(new T.Color(1.9, 1.15, .6), 2.5, 2.5, -6, 3, 5); add(new T.Color(.35, .4, .42), 14, 3, 0, 4, -8); add(new T.Color(.12, .1, .08), 20, 20, 0, -6, 0);
    const pm = new T.PMREMGenerator(ren); K.env = pm.fromScene(e, .04).texture; pm.dispose();
    const opt = { type: T.HalfFloatType, samples: 4 };
    rt = new T.WebGLRenderTarget(8, 8, opt); rtSnap = new T.WebGLRenderTarget(400, 300);
    post = new T.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: frag, depthTest: false, depthWrite: false,
      uniforms: { tex: { value: rt.texture }, time: { value: 0 }, glitch: { value: 0 }, sat: { value: .6 }, gain: { value: 1 }, archive: { value: 0 }, dawn: { value: 0 }, dark: { value: 0 }, tot: { value: 0 }, noise: { value: .1 }, res: { value: new T.Vector2() }, tint: { value: new T.Vector3(1, 1, 1) } } });
    quad = new T.Scene(); const q = new T.Mesh(new T.PlaneGeometry(2, 2), post); q.frustumCulled = false; quad.add(q);
    cam = new T.PerspectiveCamera(58, 4 / 3, .08, 40);
    scareScene = new T.Scene(); scareScene.add(new T.HemisphereLight(0xb8c8cc, 0x080808, .5)); const sl = new T.PointLight(0xe8f4f4, 5, 9, 1.4); sl.position.set(.5, -.5, 1.4); scareScene.add(sl);
    scareFace = GS.fig.fratze(); scareScene.add(scareFace); scareCam = new T.PerspectiveCamera(50, 4 / 3, .05, 10);
    return true;
  };

  const aim = (R, t, sway) => {
    cam.fov = R.cam.fov; cam.position.copy(R.cam.pos); cam.lookAt(R.cam.look);
    if (sway) { cam.rotateOnWorldAxis(new T.Vector3(0, 1, 0), Math.sin(t * .16) * .035); cam.rotateX(Math.sin(t * .11 + 1) * .008); }
    cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  };
  const look = R => { const u = post.uniforms; u.tint.value.set(...(R.cam.tint || [1, 1, 1])); u.sat.value = R.cam.sat; u.gain.value = R.cam.gain; };

  /* Grafikspeicher des vorherigen Orts freigeben. Gemeinsame Materialien lädt three.js bei Bedarf neu. */
  const free = list => { for (const R of list) R.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isLight && o.shadow) { if (o.shadow.map) o.shadow.map.dispose(); if (o.map) o.map.dispose(); } if (o.material) { for (const k of ['map', 'emissiveMap']) if (o.material[k]) o.material[k].dispose(); o.material.dispose(); } }); };
  let geist = null, geistIn = null;
  C.load = async (ort, tick) => {
    if (rooms) { if (geistIn) { geistIn.scene.remove(geist); geistIn = null; } cur = null; free(rooms); }
    rooms = GS.rooms = GS.places[ort](); geist = geist || GS.fig.wanderer(); geist.userData.set(0);
    C.resize(true);
    for (let i = 0; i < rooms.length; i++) {
      rooms[i].scene.add(geist); geist.userData.set(1);
      const R = rooms[i]; aim(R, 0, false);
      const vis = R.changes.filter(c => !c.target.visible); vis.forEach(c => c.target.visible = true); /* alles einmal zeichnen, damit später nichts stockt */
      ren.shadowMap.needsUpdate = true; ren.setRenderTarget(rt); ren.render(R.scene, cam); R.changes.filter(c => c.typ === 'bild').forEach(c => { c.on(); ren.render(R.scene, cam); c.off(); });
      vis.forEach(c => c.target.visible = false); ren.shadowMap.needsUpdate = true; ren.render(R.scene, cam);
      rooms[i].scene.remove(geist); tick(i + 1, rooms.length); await new Promise(r => setTimeout(r));
    }
    ren.render(scareScene, scareCam); ren.setRenderTarget(null);
  };
  C.resize = force => {
    const b = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    const h = Math.round(K.clamp(Math.max(b.height, b.width * .75) * d, 420, C.top) / 60) * 60;
    if (h === H && !force) return; H = h; W = Math.round(h * 4 / 3);
    ren.setPixelRatio(1); ren.setSize(W, H, false); rt.setSize(W, H); post.uniforms.res.value.set(W, H);
  };
  /* Wanderer zeigen: i Raum, p Weg 0 … 1, k Deckkraft, nah 0 … 1 Annäherung an die Kamera */
  C.geist = (i, p, k, nah = 0, t = 0) => {
    const R = i < 0 ? null : rooms[i]; if (geistIn !== R) { if (geistIn) geistIn.scene.remove(geist); geistIn = R; if (R) R.scene.add(geist); } if (!R) return;
    const w = R.weg, f = K.clamp(p, 0, .9999) * (w.length - 1), a = f | 0, q = w[a].clone().lerp(w[a + 1], f - a), d = w[a + 1].clone().sub(w[a]);
    const z = R.cam.pos.clone(); z.y = 0; q.lerp(z, nah * .55); geist.position.set(q.x, .06 + Math.sin(t * 1.3) * .05, q.z);
    const zu = Math.atan2(R.cam.pos.x - q.x, R.cam.pos.z - q.z), hin = Math.atan2(d.x, d.z); let u = zu - hin; u = Math.atan2(Math.sin(u), Math.cos(u)); geist.rotation.set(0, hin + u * (.35 + .65 * nah), Math.sin(t * .9) * .04); geist.userData.set(k);
  };
  C.top = 720; C.slower = () => { if (C.top > 420) { C.top -= 120; C.resize(); } };
  C.show = i => { cur = rooms[i]; ren.shadowMap.needsUpdate = true; zoom.to = zoom.v = 1; };
  C.dirty = () => { ren.shadowMap.needsUpdate = true; };
  /* Tippen: an dieser Stelle heranzoomen, noch einmal tippen: zurück. u, v: 0 … 1 von oben links */
  C.tap = (u, v) => { if (zoom.to > 1) { zoom.to = 1; return false; } const cx = u * 2 - 1, cy = v * 2 - 1, k = (1 + .045 * (cx * cx + cy * cy)) / 1.045; zoom.x = K.clamp(cx * k * .5 + .5, 0, 1); zoom.y = K.clamp(cy * k * .5 + .5, 0, 1); zoom.to = 2.3; return true; };
  C.unzoom = () => { zoom.to = 1; };
  C.zoomed = () => zoom.to > 1;

  C.render = (t, dt) => {
    if (!cur) return;
    zoom.v += (zoom.to - zoom.v) * Math.min(1, dt * 7);
    C.glitch = Math.max(0, C.glitch - dt * 2.4);
    cur.step(t); aim(cur, t, !C.calm && !C.still);
    if (zoom.v > 1.01) { const w = 1 / zoom.v; cam.setViewOffset(W, H, K.clamp(zoom.x - w / 2, 0, 1 - w) * W, K.clamp(zoom.y - w / 2, 0, 1 - w) * H, W * w, H * w); }
    look(cur); cur.ir.intensity = cur.irBase * (1 + C.licht * 3.2); post.uniforms.gain.value *= 1 + C.licht * .35;
    ren.setRenderTarget(rt); ren.autoClear = true; ren.render(cur.scene, cam);
    if (C.scare > 0) {
      const k = C.scare; scareCam.position.set(0, 0, 0); scareFace.position.set(Math.sin(t * 43) * .02, -.05 + Math.sin(t * 37) * .02, -K.lerp(1.12, 1.9, k)); scareFace.rotation.set(.08, Math.sin(t * 21) * .05, .16);
      ren.autoClear = false; ren.clearDepth(); ren.render(scareScene, scareCam); ren.autoClear = true;
    }
    const u = post.uniforms, idle = !C.calm && Math.sin(t * .37) * Math.sin(t * .83 + 2) > .93 ? .3 : 0;
    u.tex.value = rt.texture; u.time.value = t % 600; u.glitch.value = Math.min(1, Math.max(C.glitch, idle)) * (C.calm ? .75 : 1); u.archive.value = C.archive; u.dawn.value = C.dawn; u.dark.value = C.fade; u.tot.value = C.scare > 0 ? 0 : C.tot; u.noise.value = C.noise ?? .1;
    ren.setRenderTarget(null); ren.render(quad, cam);
  };

  /* Standbild für das Schichtprotokoll */
  C.snapshot = (c, on) => {
    const R = rooms[c.room - 1]; R.reset(); if (on) c.on();
    aim(R, 0, false); const p = c.center.clone().project(cam), z = K.clamp(3.4 / c.size, 1.15, 3), w = 1 / z;
    cam.setViewOffset(W, H, K.clamp(p.x * .5 + .5 - w / 2, 0, 1 - w) * W, K.clamp(.5 - p.y * .5 - w / 2, 0, 1 - w) * H, W * w, H * w);
    ren.shadowMap.needsUpdate = true; ren.setRenderTarget(rt); ren.render(R.scene, cam);
    const u = post.uniforms, res = u.res.value.clone(); look(R); u.glitch.value = u.archive.value = u.dawn.value = u.dark.value = u.tot.value = 0; R.ir.intensity = R.irBase; u.noise.value = .05; u.res.value.set(400, 300); u.time.value = 3;
    ren.setRenderTarget(rtSnap); ren.render(quad, cam); u.res.value.copy(res);
    const buf = new Uint8Array(400 * 300 * 4); ren.readRenderTargetPixels(rtSnap, 0, 0, 400, 300, buf); ren.setRenderTarget(null);
    const cv = K.canvas(400, 300), g = cv.getContext('2d'), im = g.createImageData(400, 300);
    for (let y = 0; y < 300; y++) im.data.set(buf.subarray((299 - y) * 1600, (300 - y) * 1600), y * 1600);
    g.putImageData(im, 0, 0); if (on) c.off(); ren.shadowMap.needsUpdate = true;
    return cv;
  };
})();
