def sub(f,prs):
    s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
# --- bird: opaque fresh paint in broad strokes, duller plumage, crossed eyes
s=open('bird.ts',encoding='utf-8').read()
a=s.index('  if (o.paint > 0.01) {'); b=s.index('  const t = new THREE.CanvasTexture(c); t.colorSpace')
new='''  const e = document.createElement("canvas"); e.width = W; e.height = H; const ge = e.getContext("2d")!; ge.fillStyle = "#000"; ge.fillRect(0, 0, W, H);   /* glow map: only the wet paint */
  if (o.paint > 0.01) { // fresh paint: broad brush strokes from the bird's right (image left), rounded ends, drips and wet highlights
    const x0 = cx - 330, x1 = cx - 250 + 520 * Math.min(1, o.paint), P = new THREE.Color(o.paintCol), deep = P.clone().lerp(new THREE.Color("#b86a00"), 0.55);
    const rows: [number, number, number][] = [[500, 8, 104], [588, 46, 112], [680, -6, 116], [772, 30, 110], [852, -44, 92]], drips: [number, number, number][] = [[x1 - 70, 930, 84], [x1 - 178, 920, 44], [x1 + 14, 800, 66]];
    const strokes = (q: CanvasRenderingContext2D, grow: number, col: string) => { q.strokeStyle = q.fillStyle = col; q.lineCap = "round"; q.lineJoin = "round";
      for (const [y, dx, lw] of rows) { q.lineWidth = lw + grow; q.beginPath(); q.moveTo(x0, y + 6); q.quadraticCurveTo((x0 + x1) / 2, y - 20, x1 + dx - lw / 2, y); q.stroke(); }
      for (const [x, y, l] of drips) { q.lineWidth = 30 + grow; q.beginPath(); q.moveTo(x, y - 60); q.lineTo(x, y + l); q.stroke(); q.beginPath(); q.ellipse(x, y + l, 20 + grow / 2, 26 + grow / 2, 0, 0, 7); q.fill(); } };
    strokes(g, 16, `#${deep.getHexString()}`); strokes(g, 0, `#${P.getHexString()}`); strokes(ge, 0, `#${P.getHexString()}`);
    g.strokeStyle = "rgba(230,140,0,0.4)"; g.lineWidth = 7; for (const [y, dx] of [[544, 10], [634, 4], [726, 2], [812, -20]]) { g.beginPath(); g.moveTo(x0 + 110, y + 4); g.quadraticCurveTo((x0 + x1) / 2, y - 14, x1 + dx - 74, y); g.stroke(); }
    g.strokeStyle = "rgba(255,255,244,0.95)"; g.lineWidth = 15; g.beginPath(); g.moveTo(x1 - 150, 476); g.quadraticCurveTo(x1 - 100, 468, x1 - 62, 474); g.stroke(); g.lineWidth = 11; g.beginPath(); g.moveTo(x1 - 120, 566); g.lineTo(x1 - 78, 564); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(x1 - 76, 930); g.lineTo(x1 - 76, 985); g.stroke(); }
  const glow = new THREE.CanvasTexture(e); glow.colorSpace = THREE.SRGBColorSpace;
'''
s=s[:a]+new+s[b:]
s=s.replace('t.anisotropy = 8; return t; };','t.anisotropy = 8; return { t, glow }; };')
for x,y in [('map: tex, emissiveMap: tex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.1, roughness: 0.62','map: tex.t, emissiveMap: tex.glow, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.34, roughness: 0.5'),
 ('o.paintCol ?? "#ffb700"','o.paintCol ?? "#ffd21c"'),('o.base ?? "#b98656", dark = o.dark ?? "#8a5a38"','o.base ?? "#a08d7c", dark = o.dark ?? "#75635a"'),('o.breast ?? "#e0c09a", paintCol','o.breast ?? "#ebe3d8", paintCol'),('flat(o.breast ?? "#d9b48c")','flat(o.breast ?? "#d8cfc4")'),
 ('look?: [number, number]; lid','look?: [number, number]; /** 0..1: both pupils turn in towards the beak */ cross?: number; lid'),('p.position.set(lx * 0.031,','p.position.set((lx - s * (o.cross ?? 0)) * 0.031,')]:
    assert s.count(x)==1,(s.count(x),x[:60]); s=s.replace(x,y)
open('bird.ts','w',encoding='utf-8').write(s)
sub('layout.ts',[('h: 0.5, r: 0.195, turn: -0.2','h: 0.58, r: 0.226, turn: -0.16'),('[BIRD_AT[0] - 0.085, BIRD_AT[1] + 0.2, BIRD_AT[2] + 0.225]','[BIRD_AT[0] - 0.07, BIRD_AT[1] + 0.235, BIRD_AT[2] + 0.268]'),('BRUSH_LEN = 0.25','BRUSH_LEN = 0.31'),('[-1.72, -2.1]','[-1.6, -2.1]')])
sub('world.ts',[('add(0.015, 0.018, L - 0.1, L - 0.068, "#f2f2f2"); add(0.024, 0.006, L - 0.07, L, color)','add(0.018, 0.022, L - 0.13, L - 0.092, "#e8edf4"); add(0.032, 0.008, L - 0.094, L, color)'),('L - 0.1, "#b5482e"','L - 0.13, "#b5482e"'),('L.light.fit(cam, 26, 8)','L.light.fit(cam, 15, 8)'),
 ('export const mountWorld','/** the neighbour\'s broom: planted on the ground, held by the hand ball */\nexport const broomObject = (hand: THREE.Vector3) => { const g = new THREE.Group(), add = (m: THREE.Mesh, x: number, y: number) => { m.position.set(hand.x + x, y, hand.z); m.castShadow = true; g.add(m); };\n  add(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 1.12, 10), mt("#a8703e")), 0, 0.82); add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.13, 0.28, 14), mt("#e0b458")), 0, 0.14); add(new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.06, 0.035, 14), mt("#d9392b")), 0, 0.25); inkOutline(g, { width: 0.008, min: 1.2, max: 3 }); return g; };\n\nexport const mountWorld')])
sub('street.ts',[
 ('pot(S, tx - 0.33, top, z1, "#ffd21c", 0.07, 0.11)','pot(S, tx - 0.52, top, z1 - 0.02, "#ffd21c", 0.07, 0.11)'),
 ('[[tx - 0.46, top + 0.001, z1 - 0.06, 0.055, "#ffd21c"], [tx - 0.05, top + 0.001, tz + 0.08, 0.05, "#2f8fe0"], [tx + 0.2, top + 0.001, z1 + 0.02, 0.04, "#e5432f"], [-0.18, 0.004, 0.62, 0.13, "#ffd21c"], [0.28, 0.004, 0.74, 0.09, "#2f8fe0"], [0.62, 0.004, 0.66, 0.1, "#e5432f"], [-0.62, 0.004, 0.78, 0.06, "#2f8fe0"]]','[[tx - 0.26, top + 0.001, z1 + 0.02, 0.04, "#ffd21c"], [tx - 0.05, top + 0.001, tz + 0.08, 0.04, "#2f8fe0"], [-0.02, 0.004, 0.62, 0.085, "#ffd21c"]]'),
 ('const price = signBoard("RARE SINGER", { w: 0.92, h: 0.17, bg: "#fff1dc", fg: "#b8282a" }); price.position.set(tx, top - 0.17, tz + td / 2 + 0.005); stall.add(price);','const price = signBoard("RARE SINGER", { w: 0.5, h: 0.14, bg: "#fff1dc", fg: "#b8282a" }); price.position.set(CAGE.x, top + 0.3, CAGE.z + CAGE.r + 0.045); price.rotation.z = -0.05; stall.add(price);'),
 ('const bk = basket(0.26, 0.26); bk.position.set(-2.0, 0.1, -2.6); near.add(bk);','const bk = basket(0.26, 0.26); bk.position.set(2.45, 0.1, -2.6); near.add(bk);'),
 ('[[0.95, 0, -2.5, -0.5], [1.4, 0, -2.9, 0.6], [0.3, 0, -3.6, 0.2], [-0.5, 0, -4.4, -0.7], [0.9, 0, -5.2, 1.0]]','[[0.16, 0, 1.06, -0.9], [0.42, 0, 0.92, 0.7], [1.5, 0, -3.1, 0.6]]'),
 ('p.scale.setScalar(0.3); p.position.set(x, y, z)','p.scale.setScalar(0.2); p.position.set(x, y, z)'),
 ('b.rotation.y = -PI / 2 + 0.5; still.add(b); }','b.rotation.y = -PI / 2 + 0.5; shopD.add(b); }'),
 ('fs.rotation.y = ry; still.add(fs); }','fs.rotation.y = ry; (h.shop.goods === "birds" ? shopD : still).add(fs); }'),
 ('root.add(ground, near, far, still);','root.add(ground, near, far, still); const shopD = new THREE.Group(); still.add(shopD);   /* window birds and fascia of the bird shop: shown only in place D (seen through the cage they look caged) */'),
 ('return { root, near, far, still, stall,','return { root, near, far, still, stall, shopD,'),
 ('["#2f6fd0", undefined, 0.75, 0.95]','["#8fb4de", undefined, 0.75, 0.95]'),
 ('look: [number, number] = [-0.9, -0.35]) => { const b = bird({ paint, look, seed: 5 })','look: [number, number] = [-0.25, -0.75]) => { const b = bird({ paint, look, cross: 0.6, seed: 5 })')])
s=open('street.ts',encoding='utf-8').read(); s=s.replace('tx - 0.63','tx - 0.1').replace('tz - 0.2 ','tz - 0.22 ').replace('tz - 0.2,','tz - 0.22,'); open('street.ts','w',encoding='utf-8').write(s)
sub('lights.ts',[('top: "#6db4f2", hor: "#fbeedb"','top: "#86bdee", hor: "#fbeedb"')])
sub('cast.ts',[('face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.8, brows: { ang: 0.2, height: 0.06 }, eyesY: 0.02 }','/* row 1: holding it in; the open laugh comes in row 2 (f98) */ face: { eyes: "moon", lid: 0.75, mouth: "wavy", brows: { ang: 0.2, height: 0.09 }, eyesY: 0.02 }')])
sub('acting.ts',[('turn: 0.5, tilt: -0.1','turn: 0.85, tilt: -0.1'),('handL: [-0.72, 1.12, 0.62], face: NEIGHBOUR.face','handL: [-0.66, 0.86, 0.3], face: NEIGHBOUR.face')])
sub('PajaroPintado.tsx',[('import { mountWorld, brushObject }','import { mountWorld, brushObject, broomObject }'),('W.S.root.add(b, br); invalidate();','W.S.shopD.visible = false; const nb = STILL[1].pose(F).handL, bm = cast ? broomObject(new THREE.Vector3(...nb).multiplyScalar(D_SCALE)) : new THREE.Group(); W.S.root.add(b, br, bm); invalidate();'),('W.S.root.remove(b, br); };','W.S.root.remove(b, br, bm); };'),('void D_SCALE;\n','')])
