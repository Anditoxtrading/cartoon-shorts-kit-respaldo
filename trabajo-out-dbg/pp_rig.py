def sub(f,prs):
    s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
# ---------------- bird: one live canvas per bird (paint level can change every frame), posable parts
sub('bird.ts',[
 ('const featherTex = (o: Required<Pick<BirdOpts, "base" | "dark" | "breast" | "paintCol" | "paint" | "seed">>) => {\n  const W = 1024, H = 1024, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!, R = rnd(o.seed * 97 + 5), cx = W / 2;',
  'type Feathers = { base: string; dark: string; breast: string; seed: number; px: number };\n/** draws the whole coat on `c` (drawing units 1024) and the wet-paint glow on `e` */\nconst drawFeathers = (o: Feathers & { paint: number; paintCol: string; paintCol2?: string }, c: HTMLCanvasElement, e: HTMLCanvasElement) => {\n  const W = 1024, H = 1024, g = c.getContext("2d")!, R = rnd(o.seed * 97 + 5), cx = W / 2; g.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); g.globalAlpha = 1; g.lineCap = "butt";'),
 ('  const e = document.createElement("canvas"); e.width = W; e.height = H; const ge = e.getContext("2d")!; ge.fillStyle','  const ge = e.getContext("2d")!; ge.setTransform(e.width / W, 0, 0, e.height / H, 0, 0); ge.fillStyle'),
 ('for (const [y, dx, lw] of rows) { q.lineWidth = lw + grow; q.beginPath();','let ri = 0; for (const [y, dx, lw] of rows) { if (grow === 0 && o.paintCol2) q.strokeStyle = ri++ % 2 ? o.paintCol2 : col; q.lineWidth = lw + grow; q.beginPath();'),
 ('  const glow = new THREE.CanvasTexture(e); glow.colorSpace = THREE.SRGBColorSpace;\n  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { t, glow }; };',
  '};'),
 ('lid?: number; seed?: number; noInk?: boolean };','lid?: number; seed?: number; noInk?: boolean; /** second paint colour on alternate strokes */ paintCol2?: string; /** texture size */ px?: number };\n/** what can change every frame */\nexport type BirdState = { pos: [number, number, number]; h: number; turn?: number; /** rad, + = leans to its left */ roll?: number; /** rad, + = bows forward */ pitch?: number; /** lying on its back, head towards −x, belly up and a little to the camera */ lying?: number; /** height factor; the width compensates */ squash?: number; flap?: number; look?: [number, number]; cross?: number; lid?: number; eye?: number; pupil?: number; paint?: number; paintCol?: string; paintCol2?: string };\nexport type BirdRig = { g: THREE.Group; set: (s: BirdState) => void };'),
 ('export const bird = (o: BirdOpts = {}) => {','export const birdRig = (o: BirdOpts = {}): BirdRig => {'),
 ('  const tex = featherTex({ base, dark, breast: o.breast ?? "#ebe3d8", paintCol: o.paintCol ?? "#ffd21c", paint: o.paint ?? 0, seed: o.seed ?? 1 });',
  '''  const px = o.px ?? 1024, mk = (n: number) => { const c = document.createElement("canvas"); c.width = c.height = n; return c; }, cv = mk(px), ev = mk(px / 2), F: Feathers = { base, dark, breast: o.breast ?? "#ebe3d8", seed: o.seed ?? 1, px };
  const tex = { t: new THREE.CanvasTexture(cv), glow: new THREE.CanvasTexture(ev) }; tex.t.colorSpace = tex.glow.colorSpace = THREE.SRGBColorSpace; tex.t.anisotropy = 8; let key = "";
  const coat = (paint: number, c1: string, c2?: string) => { const p = Math.round(paint * 48) / 48, k = `${p}|${c1}|${c2}`; if (k === key) return; key = k; drawFeathers({ ...F, paint: p, paintCol: c1, paintCol2: c2 }, cv, ev); tex.t.needsUpdate = tex.glow.needsUpdate = true; };
  coat(o.paint ?? 0, o.paintCol ?? "#ffd21c", o.paintCol2);
  const wings: THREE.Group[] = [], eyes: THREE.Group[] = [], pupils: THREE.Mesh[] = [], lids: THREE.Mesh[] = [];'''),
 ('w.position.set(s * 0.35, 0.43, -0.07); w.rotation.set(0.18, s * 0.12, s * 0.14); w.name = s > 0 ? "wingL" : "wingR"; g.add(w); }',
  'const pv = new THREE.Group(); pv.position.set(s * 0.33, 0.6, -0.07); w.position.set(s * 0.02, -0.17, 0); w.rotation.set(0.18, s * 0.12, s * 0.14); pv.name = s > 0 ? "wingL" : "wingR"; pv.add(w); pv.userData.s = s; wings.push(pv); g.add(pv); }'),
 ('e.add(rim, w, p); if (o.lid) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.071, 28, 0, Math.PI), flat(dark)); l.position.z = 0.012; l.scale.y = o.lid; l.position.y = 0.071 * (1 - o.lid); e.add(l); }',
  'p.userData.s = s; pupils.push(p); e.add(rim, w, p); { const l = new THREE.Mesh(new THREE.CircleGeometry(0.073, 28), new THREE.MeshBasicMaterial({ color: dark })); l.position.z = 0.012; e.add(l); lids.push(l); const cr = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.064, 20, 1, Math.PI * 1.12, Math.PI * 0.76), black); cr.position.set(0, 0.03, 0.016); l.userData.crease = cr; e.add(cr); } eyes.push(e);'),
 ('  if (!o.noInk) inkOutline(g, { width: 0.012, min: 1.6, max: 5 });\n  return g; };',
  '''  if (!o.noInk) inkOutline(g, { width: 0.012, min: 1.6, max: 5 });
  const set = (s: BirdState) => { const q = s.squash ?? 1, w = 1 / Math.sqrt(q); g.position.set(...s.pos); g.scale.set(s.h * w, s.h * q, s.h * w);
    if (s.lying) { const k = s.lying, up = new THREE.Vector3(-1, 0.1, 0).normalize(), fr = new THREE.Vector3(0, 0.8, 0.6), x = new THREE.Vector3().crossVectors(up, fr).normalize(); fr.crossVectors(x, up); const lie = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, fr));
      g.quaternion.setFromEuler(new THREE.Euler(0, s.turn ?? 0, 0)).slerp(lie, k); g.position.x += 0.45 * s.h * k; g.position.y += 0.36 * s.h * k; }
    else g.rotation.set(s.pitch ?? 0, s.turn ?? 0, -(s.roll ?? 0), "YXZ");
    wings.forEach((p) => { p.rotation.z = p.userData.s * (s.flap ?? 0); });
    const [a, b] = s.look ?? [0, 0]; pupils.forEach((p) => { p.position.set((a - p.userData.s * (s.cross ?? 0)) * 0.031, b * 0.031, 0.008); p.scale.setScalar(s.pupil ?? 1); }); eyes.forEach((e) => e.scale.setScalar(s.eye ?? 1));
    const l = s.lid ?? 0; lids.forEach((m) => { m.visible = l > 0.02; m.scale.y = Math.max(0.02, l); m.position.y = 0.071 * (1 - l); (m.userData.crease as THREE.Mesh).visible = l > 0.9; });
    coat(s.paint ?? o.paint ?? 0, s.paintCol ?? o.paintCol ?? "#ffd21c", s.paintCol2 ?? o.paintCol2); };
  set({ pos: [0, 0, 0], h: 1, look: o.look, cross: o.cross, lid: o.lid });
  return { g, set }; };
/** a still bird (set dressing) */
export const bird = (o: BirdOpts = {}) => birdRig({ px: 512, ...o }).g;

/** radius of the body at height y (bird units): where a brush touches the feathers */
export const bodyRadius = (y: number) => { for (let i = 1; i < PROFILE.length; i++) if (y <= PROFILE[i][1]) { const [r0, y0] = PROFILE[i - 1], [r1, y1] = PROFILE[i]; return r0 + (r1 - r0) * ((y - y0) / (y1 - y0)); } return 0; };'''),
])
# ---------------- street: the stall splits into groups that each shot can move or hide
sub('street.ts',[
 ('  // paint pots, a jar of brushes, rags, splashes\n','  stall.add(S.done()); const pots = new THREE.Group(), perchG = new THREE.Group(), cageG = new THREE.Group(), foreG = new THREE.Group(), shopSign = new THREE.Group(); stall.add(pots, perchG, cageG, foreG); void shopSign;\n  // paint pots, a jar of brushes, rags, splashes\n'),
 ('  // the perch the bird stands on, crates and sacks of hemp seed under and beside the table\n','  pots.add(S.done());\n  // the perch the bird stands on, crates and sacks of hemp seed under and beside the table\n'),
 ('PERCH.x, top + PERCH.h, PERCH.z, [0, 0, 0], 18);\n','PERCH.x, top + PERCH.h, PERCH.z, [0, 0, 0], 18); perchG.add(S.done());\n'),
 ('cg.position.set(CAGE.x, top, CAGE.z); stall.add(cg);','cageG.position.set(CAGE.x, top, CAGE.z); cageG.add(cg);'),
 ('price.position.set(CAGE.x, top + 0.3, CAGE.z + CAGE.r + 0.045); price.rotation.z = -0.05; stall.add(price);','price.position.set(0, 0.3, CAGE.r + 0.045); price.rotation.z = -0.05; cageG.add(price);'),
 ('0.44, 0.8 + Math.sin(a) * q); } stall.add(C.done());','0.44, 0.8 + Math.sin(a) * q); } foreG.add(C.done());'),
 ('w.rotation.y = (s % 2 ? 0.14 : -0.16); stall.add(w); });','w.rotation.y = (s % 2 ? 0.14 : -0.16); foreG.add(w); });'),
 ('br.position.set(1.95, 0, -0.95); stall.add(br);','br.position.set(1.95, 0, -0.95); foreG.add(br);'),
 ('contactShadow(root, x, 0.006, z, rx, rz, 0.5);','contactShadow(stall, x, 0.006, z, rx, rz, 0.5);'),
 ('still, stall, shopD,','still, stall, pots, perchG, cageG, price, foreG, shopD,'),
 ('/** the bird on the perch, painted to `paint` */\nexport const heroBird = (paint: number, look: [number, number] = [-0.25, -0.75]) => { const b = bird({ paint, look, cross: 0.6, seed: 5 }); b.scale.setScalar(BIRD.h); b.position.set(...BIRD_AT); b.rotation.y = BIRD.turn; return b; };\nvoid SQUARE_Z;',''),
 ('SQUARE_Z, SQUARE_END, TABLE, PERCH, CAGE, BIRD, BIRD_AT }','SQUARE_END, TABLE, PERCH, CAGE }'),
])
