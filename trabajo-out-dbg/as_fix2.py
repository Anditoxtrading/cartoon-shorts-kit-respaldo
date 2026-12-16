import re
D='shorts/aceite_de_sapo/'
R=lambda n:open(D+n,encoding='utf-8').read()
def W(n,t): open(D+n,'w',encoding='utf-8',newline='\n').write(t)
# ---- play: helpers (first 61 lines) + the new acting
t=R('play.ts'); head=t[:t.index('// ------------------------------------------------------------------ the crowd')]
def sub(a,b):
    global head
    assert a in head,a[:60]; head=head.replace(a,b,1)
sub('import { clamp, ramp, mix, blinkAt, stepWalk }','import { clamp, ramp, mix, blinkAt }')
sub('import { CROWD, D_SCALE, m2D, SELLER_AT, STAGE, type P3 } from "./layout";\nimport type { HatMove } from "./hats";','import { BOX, CROWD, CROWD2, CUT, D_SCALE, EDGE, END, m2D, SAM_EVE, SAM_STAGE, SELLER_AT, SELLER_EVE, STAGE, TABLE, TOAST, X, type P3 } from "./layout";\nimport { placeAt } from "./shots";\nimport type { HatKind, HatMove } from "./hats";')
sub('hat?: HatMove; w: number; k: number; piv: V3 };','hat?: HatMove; /** another hat than the one of the cast */ hatKind?: HatKind; /** whole body falling: turn round z from the feet (rad) */ roll?: number; w: number; k: number; piv: V3 };')
sub('export const toW = (a: Pick<On, "k" | "piv">, p: THREE.Vector3 | V3): P3 => { const q = Array.isArray(p) ? p : [p.x, p.y, p.z];','export const toW = (a: Pick<On, "k" | "piv" | "roll">, p: THREE.Vector3 | V3): P3 => { const q0 = Array.isArray(p) ? p : [p.x, p.y, p.z], r = a.roll ?? 0, dx = q0[0] - a.piv[0], dy = q0[1] - a.piv[1], q = r ? [a.piv[0] + dx * Math.cos(r) - dy * Math.sin(r), a.piv[1] + dx * Math.sin(r) + dy * Math.cos(r), q0[2]] : q0;')
i=head.index('/** sitting: hips on the seat'); j=head.index('const blink = (F'); head=head[:i]+head[j:]
W('play.ts',head+open('out/dbg/as_play_tail.ts',encoding='utf-8').read().lstrip('\n'))
# ---- hats
t=R('hats.ts')
if '"bald"' not in t:
    t=t.replace('"pom" | "eboshi";','"pom" | "eboshi" | "bald";',1)
    a=t.index('const topknot = (c: string) =>'); b=t.index('\n',a); line=t[a:b]; print(line)
    cut=line.index('const k = new THREE.Mesh(new THREE.CapsuleGeometry')
    body=line[cut:]; body=body[:body.rindex('return g; };')]
    body=re.sub(r'\bg\.add\(','K.add(',body); body=re.sub(r'\bsph\(g,','sph(K,',body)
    new='/** the knot alone (also flies off): origin = top of the head */\nexport const knotParts = (c: string) => { const K = new THREE.Group(), H = flat(c, 0.45); '+body+'return K; };\nconst bald = (shine = true) => { const g = new THREE.Group(); sph(g, flat("#b9c8dc", 0.7), [0, 0.2, 0.08], [0.36, 0.335, 0.34]); if (shine) { sph(g, flat("#f4fbff", 0.2), [-0.12, 0.42, 0.32], [0.07, 0.045, 0.02], [0, 0, 0.5]); sph(g, flat("#f4fbff", 0.2), [-0.02, 0.47, 0.3], [0.025, 0.02, 0.012]); } return g; };\nconst topknot = (c: string) => { const g = bald(false), K = knotParts(c); K.name = "knot"; g.add(K); return g; };'
    t=t[:a]+new+t[b:]
    t=t.replace('topknot: () => topknot(c),','topknot: () => topknot(c), bald: () => bald(),',1)
    t=t.replace('side?: number };','side?: number; /** size of the knot (1 = whole) */ grow?: number };',1)
    t=t.replace('g.position.set(M.side ?? 0, M.up ?? 0, 0);','g.position.set(M.side ?? 0, M.up ?? 0, 0); if (M.grow !== undefined) { const k = out.getObjectByName("knot"); if (k) { k.scale.setScalar(M.grow); k.position.y = 0.5 * (1 - M.grow); } }',1)
    W('hats.ts',t)
# ---- film: another hat, whole-body fall
t=R('Film.tsx')
if 'hatKind' not in t:
    t=t.replace('const G = new THREE.Group(), q = env.cam.map((v, i) => a.piv[i] + (v - a.piv[i]) / a.k) as V3; G.scale.setScalar(a.k); G.position.set(...(a.piv.map((v) => v * (1 - a.k)) as V3));',
     'const G = new THREE.Group(), r = a.roll ?? 0, piv = new THREE.Vector3(...a.piv), Z = new THREE.Vector3(0, 0, 1), qv = new THREE.Vector3(...env.cam).sub(piv).applyAxisAngle(Z, -r).divideScalar(a.k).add(piv), q: V3 = [qv.x, qv.y, qv.z]; G.scale.setScalar(a.k); G.rotation.z = r; G.position.copy(piv).sub(piv.clone().applyAxisAngle(Z, r).multiplyScalar(a.k));')
    t=t.replace('headwear(a.who.hat.kind,','headwear(a.hatKind ?? a.who.hat.kind,')
    assert 'hatKind' in t and 'qv' in t; W('Film.tsx',t)
# ---- things
t=R('things.ts')
if 'export const coin' not in t:
    t=t.replace('export const katana = () => {','export const katana = (grip = "#c8283c", sharp = false) => {',1).replace('0.014), metal("#b9c6d8", 0.42, 0.2));','0.014), sharp ? metal("#f4fbff", 0.12, 0.2) : metal("#b9c6d8", 0.42, 0.2));',1).replace('metal("#8796b4", 0.5, 0.2)','sharp ? metal("#cfe0f2", 0.3, 0.2) : metal("#8796b4", 0.5, 0.2)',1).replace('fp("#c8283c", 0.7)); for','fp(grip, 0.7)); for',1)
    t=t.replace('export const pasteLine = () => {','export const pasteLine = (edge = "#fffaf0", core = "#f0141f") => {',1).replace('flat("#fffaf0", blade','flat(edge, blade',1).replace('flat("#f0141f", blade','flat(core, blade',1)
    t+='''
// ---------- small things of the animation ----------
/** coin with a square hole */
const coinGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g; const s = new THREE.Shape(); s.absarc(0, 0, 0.042, 0, 2 * PI, false); const h = new THREE.Path(); h.moveTo(-0.011, -0.011); h.lineTo(-0.011, 0.011); h.lineTo(0.011, 0.011); h.lineTo(0.011, -0.011); h.closePath(); s.holes.push(h); g = new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false, curveSegments: 14 }); g.rotateX(-PI / 2); return g; }; })();
export const coin = () => { const g = new THREE.Group(); add(g, coinGeo(), metal("#ffc93a", 0.25, 0.3)); return ink(g, 0.006, 1.3, 3); };
export const mound = () => { const g = new THREE.Group(); add(g, new THREE.SphereGeometry(1, 36, 12, 0, PI * 2, 0, PI / 2), metal("#f2b52a", 0.3, 0.3), [0, 0, 0], 1, [0, 0, 0], false); return g; };
/** a piece of paper of the snowfall: white, a little blue on the other side */
export const bit = (i: number) => { const m = new THREE.Mesh(bitGeo, i % 4 === 0 ? bitB : bitA); m.userData.noInk = true; return m; };
const bitGeo = new THREE.PlaneGeometry(1, 0.72), bitA = new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide, toneMapped: false }), bitB = new THREE.MeshBasicMaterial({ color: "#dfe8fa", side: THREE.DoubleSide, toneMapped: false });
export const drop = () => { const g = new THREE.Group(); add(g, lathe([[0, -0.55], [0.42, -0.4], [0.5, -0.1], [0.34, 0.3], [0.1, 0.75], [0, 0.95]], 18), fp("#8fe4ff", 0.1)); ball(g, "#ffffff", [-0.16, -0.05, 0.42], [0.12, 0.16, 0.06], [0, 0, 0], false); return ink(g, 0.007, 1.4, 4); };
export const glob = () => { const g = new THREE.Group(); for (const [a, b, r] of [[0, 0, 0.055], [0.042, 0.02, 0.038], [-0.038, 0.026, 0.034], [0.006, 0.05, 0.034]]) ball(g, "#6cc63a", [a, b, 0], r, [0, 0, 0], true, 0.2); ball(g, "#d8f7a8", [-0.016, 0.034, 0.05], [0.014, 0.01, 0.006], [0, 0, 0], false); return ink(g, 0.008, 1.5, 4.5); };
/** white cloth with two blue lines, bunched in the hand (hand = origin) */
export const cloth = () => { const g = new THREE.Group(), s = new THREE.Shape(), P: [number, number][] = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * PI, r = 0.15 + 0.022 * Math.sin(a * 5 + 1) + 0.03 * Math.max(0, Math.cos(2 * (a - 0.8))) ** 3; P.push([Math.cos(a) * r, Math.sin(a) * r * 0.8 - 0.05]); } P.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); s.closePath(); add(g, new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }), fp("#ffffff", 0.95)); for (const y of [-0.12, -0.095]) add(g, new THREE.CapsuleGeometry(0.005, 0.17, 4, 8), basic("#2f7fc4"), [0, y, 0.022], 1, [0, 0, PI / 2 + 0.08], false); for (const [a, l, q] of [[-0.05, 0.1, 0.35], [0.05, 0.09, -0.3]]) add(g, new THREE.CapsuleGeometry(0.0035, l, 4, 8), basic("#9fb0cc"), [a, -0.03, 0.022], 1, [0, 0, q], false); return ink(g, 0.009, 1.6, 5); };
/** the kid's scraped knee: a round red patch with a plaster across */
export const scrape = () => { const g = new THREE.Group(); const c = (r: number, col: string, z: number) => add(g, new THREE.CircleGeometry(r, 30), basic(col), [0, 0, z], 1, [0, 0, 0], false); c(0.062, "#2a1620", 0); c(0.054, "#ffd9c8", 0.002); c(0.04, "#f0243a", 0.004); for (const q of [-0.7, 0.7]) { const p = add(g, roundedBox(0.15, 0.04, 0.008, 0.004), basic("#fff0c8"), [0, 0, 0.01], 1, [0, 0, q], false); void p; } return g; };
/** one piece of the sheet: a thin card with its part of the print */
export const sheet = () => { const g = new THREE.Group(), t = canvasTex(512, 1024, (x) => { x.fillStyle = "#fffdf6"; x.fillRect(0, 0, 512, 1024); x.strokeStyle = "#2f7fc4"; x.lineWidth = 18; x.strokeRect(34, 34, 444, 956); crest(x, 256, 480, 150, "#3f9a3a"); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; const b = add(g, new THREE.BoxGeometry(1, 1, 0.006), fp("#fffdf6", 0.9)), f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); f.position.z = 0.0045; f.userData.noInk = true; g.add(f); ink(g, 0.008, 1.8, 4.5); void b; return { g, set: (w: number, h: number, u: [number, number], W: number, H: number) => { g.scale.set(w, h, 1); t.repeat.set(w / W, Math.min(1, h / H)); t.offset.set(...u); } }; };
'''
    W('things.ts',t)
t=R('things.ts')
if 'export const knot' not in t:
    t=t.replace('import { inkOutline } from "../../kit/ink";','import { inkOutline } from "../../kit/ink";\nimport { knotParts } from "./hats";',1)+'/** the samurai\'s knot when it flies off: the same parts as on his head, in metres */\nexport const knot = () => { const g = new THREE.Group(), k = knotParts("#221a2c"); k.position.set(0, -0.62, 0.05); g.add(k); ink(k, 0.016, 1.8, 6); g.scale.setScalar(0.53); return g; };\n'
    W('things.ts',t)
# ---- box: spout that goes down, jar under it
t=R('rooms.ts')
t=t.replace('[0, 0.35, 0.74], [1.2, 0, 0])','[0, 0.44, 0.78], [1.94, 0, 0])').replace('j.position.set(0, 0, 1.06); j.scale.setScalar(1.12);','j.position.set(0, 0, 1.04); j.scale.setScalar(0.92);')
W('rooms.ts',t)
p=R('play.ts').replace('const k = clamp((F - 196) / 12), x = 0.1,','const k = clamp((F - 196) / 12), x = 0.22,'); W('play.ts',p)
print('ok')
