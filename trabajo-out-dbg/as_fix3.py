import re
D='shorts/aceite_de_sapo/'
F={}
def sub(n,a,b,c=1):
    if n not in F: F[n]=open(D+n,encoding='utf-8').read()
    assert a in F[n],(n,a[:70]); F[n]=F[n].replace(a,b,c)
# --- box: taller mirrors with two reflections each, ceiling, no spout, wide jar
sub('layout.ts','seat: 0.34, s: 1.12 }','seat: 0.34, s: 0.9 }')
sub('rooms.ts','h = 1.86; g.position.set(x, 0.12, z);','h = 3.3; g.position.set(x, 0.12, z);')
i=F['rooms.ts'].index("    /* his reflection: a flat pale toad"); j=F['rooms.ts'].index('  panel(0, R.back, 0, 0.8);')
F['rooms.ts']=F['rooms.ts'][:i]+'''    /* his reflections: flat pale toads inside the glass, a near one and a far one above it */
    const ts = [[1.0, 0.95], [0.62, 2.12]].map(([k, y]) => { const t = toad(); t.g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.MeshStandardMaterial).isMeshStandardMaterial) { const q = (m.material as THREE.MeshStandardMaterial).clone(); q.color.lerp(new THREE.Color("#c8f0ff"), (q.map ? 0.1 : 0.3) + (k < 1 ? 0.15 : 0)); q.emissive = new THREE.Color("#4aa0c8"); q.emissiveIntensity = k < 1 ? 0.3 : 0.14; m.material = q; } }); t.g.scale.set(w * 0.86 * k, w * 0.86 * k, 0.06); t.g.position.set(0, y, 0.05); g.add(t.g); return { t, k, y }; });
    const c = cheese(); c.g.position.set(0, 1.2, 0.07); c.g.visible = false; g.add(c.g); frames.push({ g, ts, c, w }); };
'''+F['rooms.ts'][j:]
sub('rooms.ts','t: ReturnType<typeof toad>; c: ReturnType<typeof cheese>; w: number }[]','ts: { t: ReturnType<typeof toad>; k: number; y: number }[]; c: ReturnType<typeof cheese>; w: number }[]')
sub('rooms.ts','f.t.g.visible = !c; f.c.g.visible = c;','f.ts[0].t.g.visible = !c; f.c.g.visible = c;')
sub('rooms.ts','f.t.g.scale.y = f.w * 0.82 * (1 - o.squash); f.t.set({ ...o.toad, look: [-(o.toad.look?.[0] ?? 0), o.toad.look?.[1] ?? 0], tilt: -(o.toad.tilt ?? 0) });','f.ts.forEach(({ t, k }) => { t.g.scale.y = f.w * 0.86 * k * (1 - o.squash); t.set({ ...o.toad, look: [-(o.toad.look?.[0] ?? 0), o.toad.look?.[1] ?? 0], tilt: -(o.toad.tilt ?? 0) }); });')
i=F['rooms.ts'].index('  A.put(new THREE.CapsuleGeometry(0.075, 0.34'); j=F['rooms.ts'].index('const body = A.done(); ink(body, 0.013',i)
F['rooms.ts']=F['rooms.ts'][:i]+'''  /* ceiling and the red lacquer above the mirrors */
  A.box(R.w + 1.2, 0.12, 3.6, L, 0, 3.72, 0.5, 0.02); for (let i = 0; i < 7; i++) { A.box(0.09, 0.1, 3.6, Lv, -1.5 + i * 0.5, 3.62, 0.5, 0.01); for (let k = 0; k < 4; k++) A.ball(0.05, gold, -1.25 + i * 0.5, 3.64, -0.8 + k * 0.7); } A.box(R.w + 1.6, 0.6, 0.1, L, 0, 3.6, R.back - 0.1, 0.01); for (const s of [-1, 1]) A.box(0.1, 4, 2.6, Lv, s * 1.72, 1.9, 1.2, 0.01);
  '''+F['rooms.ts'][j:]
sub('rooms.ts','j.position.set(0, 0, 1.04); j.scale.setScalar(0.92);','j.position.set(0, 0, 1.0); j.scale.set(1.75, 0.95, 1.3);')
sub('world.ts','inside.lid.position.set(0, 0.28 + 0.9 * (1 - lk) + hump(F, 636, 7, 0.03), 0); star([X.box + 0.2, 0.4, 1.12]','inside.lid.position.set(0.75 * (1 - lk), 0.28 + 0.5 * Math.sin(Math.PI * Math.min(1, 0.5 + lk / 2)) + hump(F, 636, 7, 0.03), 0); star([X.box + 0.26, 0.4, 1.12]')
sub('world.ts','drops.put([X.box, 0.37 - 0.0016 * g * g, 1.01], 0.05 * Math.min(1, g / 3));','drops.put([X.box + [-0.14, 0.1, -0.03, 0.15][i], 0.5 - 0.0016 * g * g, 0.98], 0.05 * Math.min(1, g / 3));')
sub('world.ts','inside.sun.position.set(0.5, 1.98, -0.78)','inside.sun.position.set(0.42, 2.25, -0.72)')
sub('world.ts','mix(0, 0.75, ramp(F, 580, 586))','mix(0, 0.95, ramp(F, 580, 586))')
sub('rooms.ts','setScalar(0.8 * (0.4 + 0.6 * Math.min(1, o.cheese * 5)))','setScalar(0.92 * (0.4 + 0.6 * Math.min(1, o.cheese * 5)))')
# --- camera
s='shots.ts'
sub(s,'[[457, [B, 1.5, 2.3], [B, 1.28, -1]], [500, [B + 0.02, 1.42, 2.02], [B, 1.24, -1]], [524, [B + 0.04, 1.34, 1.72], [B, 1.18, -1]], [542, [B, 1.22, 1.32], [B, 1.12, 0]], [562, [B, 1.22, 1.24], [B, 1.12, 0]], [582, [B, 1.46, 1.95], [B, 1.3, -1]], [608, [B, 1.44, 1.86], [B, 1.28, -1]]','[[457, [B, 1.4, 2.0], [B, 1.4, -1]], [500, [B + 0.02, 1.38, 1.75], [B, 1.4, -1]], [524, [B + 0.04, 1.34, 1.6], [B, 1.36, -1]], [542, [B, 1.2, 1.2], [B, 1.14, 0]], [562, [B, 1.2, 1.12], [B, 1.14, 0]], [582, [B, 1.5, 1.6], [B, 1.56, -1]], [608, [B, 1.5, 1.5], [B, 1.54, -1]]')
sub(s,'[1058, [0.98, 1.46, 0.14], [1.06, 1.18, -1.6]], [1076, [1.12, 1.42, 0.06], [1.2, 1.1, -1.6]], [1084, [0.8, 1.44, 0.92], [0.7, 1.16, -0.8]], [1097,','[1058, [1.1, 1.4, 0.1], [1.18, 1.06, -1.6]], [1082, [1.42, 1.34, 0.0], [1.5, 0.94, -1.6]], [1090, [0.5, 1.4, 0.95], [0.46, 1.12, -0.8]], [1099,')
sub(s,'[1076, 1097]','[1082, 1099]')
sub(s,'[1408, [W + 2.7, 2.28, 1.72], [W + 2.8, 2.06, 0]], [1431, [W + 3.0, 2.28, 1.5], [W + 3.1, 2.08, 0]]','[1408, [W + 3.3, 2.36, 1.95], [W + 3.36, 2.06, 0]], [1431, [W + 3.56, 2.34, 1.8], [W + 3.62, 2.06, 0]]')
# --- acting
p='play.ts'
sub(p,'[1364, [B0 + 2.5], 44]','[1364, [B0 + 2.96], 44]')
sub(p,'HITP: P3 = [0.04, 1.3, 0.2], HITD: P3 = [0.96, -0.12, 0]','HITP: P3 = [0.0, 1.42, 0.2], HITD: P3 = [0.98, 0.1, 0]')
sub(p,'(F >= CUT.hush && F < 1097)','(F >= CUT.hush && F < 1066)')
sub(p,'[1662, [hx + 0.06, 2.02, -0.16], 11]','[1660, [hx + 0.42, 1.78, 0.02], 7], [1667, [hx + 0.06, 2.0, -0.14], 6]')
sub(p,'[1768, FACE.cry]','[1768, FACE.fear]')
sub(p,'at: [T0 + 0.94, -0.68], y: STAGE.h, turn: 0, weight: 1,','at: [T0 + 0.94, -0.68], y: STAGE.h + 0.12, turn: 0, weight: 1,')
sub(p,'mix(1.62, 1.3, k)','mix(1.66, 1.36, k)')
sub('layout.ts','TOAST = { p: [X.toast + 1.0, 1.16, 0.0] as P3, w: 0.62, h: 0.6 }','TOAST = { p: [X.toast + 0.98, 1.1, 0.0] as P3, w: 0.56, h: 0.5 }')
sub(p,'L: [T0 + (b ? 1.3 : 1.33), b ? 1.0 : 1.06, 0.03]','L: [T0 + (b ? 1.25 : 1.28), b ? 0.96 : 1.0, 0.03]')
sub('world.ts','fair.man.position.set(1.72, sn - 0.06, -0.9)','fair.man.position.set(-2.0, sn - 0.06, -1.2)')
sub('world.ts','cloth.rotateZ(0.2','cloth.scale.setScalar(0.78); cloth.rotateZ(0.2')
# scraped knee: only the red patch with scratches
i=F.setdefault('things.ts',open(D+'things.ts',encoding='utf-8').read()).index('for (const q of [-0.7, 0.7]) { const p = add(g, roundedBox(0.15'); j=F['things.ts'].index('return g; };',i)
F['things.ts']=F['things.ts'][:i]+'for (const [a, b] of [[-0.018, 0.012], [0.004, -0.004], [0.02, 0.014]]) add(g, new THREE.CapsuleGeometry(0.0045, 0.03, 4, 8), basic("#a00f22"), [a, b, 0.008], 1, [0, 0, -0.5], false); '+F['things.ts'][j:]
sub('rooms.ts','lerp(new THREE.Color("#c8f0ff")','lerp(new THREE.Color("#c8f0ff")')
for n,t in F.items(): open(D+n,'w',encoding='utf-8',newline='\n').write(t)
print('ok')
