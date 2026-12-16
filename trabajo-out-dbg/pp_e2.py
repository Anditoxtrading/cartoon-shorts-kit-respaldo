import re
def sub(f,prs):
    f='shorts/pajaro_pintado/'+f; s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
sub('layout.ts',[('CAGE_B: [number, number] = [0.62, 0.0]','CAGE_B: [number, number] = [0.98, -0.02]')])
sub('extras.ts',[('b.hero = { pos: [0.62, TABLE.top + 0.12, STALL_B]','b.hero = { pos: [0.98, TABLE.top + 0.12, STALL_B - 0.02]')])
sub('acting.ts',[('grin: { eyes: "moon", lid: 0.05,','grin: { eyes: "moon", lid: 0.9,'),('ask: { eyes: "moon", lid: 0.2, mouth: "wavy", mouthScale: 0.7','ask: { eyes: "moon", lid: 0.85, mouth: "wavy", mouthScale: 0.7'),
 ('angry: { eyes: "moon", lid: 0.55, mouth: "teeth", mouthScale: 1.1, brows: { ang: -0.42, height: -0.01 }','angry: { eyes: "moon", lid: 0.62, mouth: "wavy", mouthScale: 1.1, brows: { ang: -0.5, height: -0.01 }'),
 ('bored: { eyes: "moon", lid: 0.72,','bored: { eyes: "moon", lid: 0.32,'),
 (': say.talking ? { eyes: "moon", lid: 0.2, mouth: "talk"',': say.talking ? { eyes: "moon", lid: 0.85, mouth: "talk"'),
 ('eyes: "moon" as const, lid: 0.1 }','eyes: "moon" as const, lid: 0.85 }'),('{ ...FACE.ask, lid: 0.4 }','{ ...FACE.ask, lid: 0.6 }'),
 ('[802, { ...FACE.offended, eyes: "line" as const }], [815, FACE.angry]','[797, { ...FACE.angry, mouth: "o" as const, mouthScale: 2 }], [805, FACE.angry], [815, { ...FACE.angry, mouth: "o" as const, mouthScale: 2 }], [823, FACE.angry]'),
 ('[31, { ...FACE.sly, brows: { ang: 0.1, height: 0.1 }, lid: 0.35 }]','[31, { ...FACE.sly, brows: { ang: 0.1, height: 0.1 }, lid: 0.85 }]'),
 ('[331, { ...FACE.sly, lid: 0.3, brows','[331, { ...FACE.sly, lid: 0.85, brows'),('[425, LADY.face], [457, { ...LADY.face, lid: 0.35,','[425, LADY.face], [457, { ...LADY.face, lid: 0.4,')])
sub('cast.ts',[('face: { eyes: "moon", lid: 0.1, mouth: "smile"','face: { eyes: "moon", lid: 0.8, mouth: "smile"')])
s=open('shorts/pajaro_pintado/extras.ts',encoding='utf-8').read(); a='(k % 3 === 1 ? { ...FACE.angry, mouth: "laugh", mouthOpen: 1 } : FACE.angry)'; assert s.count(a)==1
s=s.replace(a,'(k % 3 === 1 ? { ...FACE.angry, mouth: "o", mouthScale: 2.3, mouthOpen: 1.5 } : k % 3 === 2 ? { ...FACE.angry, eyes: "chevron" } : FACE.angry)'); open('shorts/pajaro_pintado/extras.ts','w',encoding='utf-8').write(s)
sub('shots.ts',[('[[425, [0.86, 1.3, B + 1.3], [0.66, 1.2, B - 0.5]], [468, [0.56, 1.32, B + 1.12], [0.6, 1.2, B - 0.5]], [512, [0.5, 1.33, B + 1.05], [0.56, 1.2, B - 0.5]]','[[425, [1.02, 1.3, B + 1.2], [0.86, 1.2, B - 0.4]], [468, [0.8, 1.32, B + 0.92], [0.74, 1.22, B - 0.5]], [512, [0.74, 1.32, B + 0.8], [0.72, 1.22, B - 0.5]]'),
 ('[574, [0.06, 1.28, B + 0.95], [0.02, 1.03, B - 0.3], 92], [606, [0.04, 1.24, B + 0.78], [0.0, 1.02, B - 0.3], 92]','[574, [0.1, 1.24, B + 0.72], [0.02, 1.06, B - 0.3], 88], [606, [0.08, 1.2, B + 0.5], [0.0, 1.04, B - 0.3], 88]'),
 ('[990, [0.14, 1.05, 3.75], [0.18, 1.72, 0.0], 92], [1003, [0.12, 1.02, 3.95], [0.18, 1.74, 0.0], 92], [1019, [-0.45, 3.5, 3.0], [-0.75, 0.5, -3.6]], [1036, [-0.5, 3.3, 2.5], [-0.8, 0.5, -3.4]]','[990, [0.1, 1.05, 3.1], [0.14, 1.58, 0.0], 92], [1003, [0.08, 1.02, 3.3], [0.14, 1.6, 0.0], 92], [1019, [-0.4, 4.1, 2.6], [-0.7, 0.4, -4.2]], [1036, [-0.45, 3.9, 2.2], [-0.75, 0.4, -4.0]]')])
sub('fx.ts',[('e = new THREE.Mesh(new THREE.SphereGeometry(r + 0.005, 28, 18), new THREE.MeshBasicMaterial({ color: "#2e1a22", side: THREE.BackSide }))','e = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0045, 8, 44), new THREE.MeshBasicMaterial({ color: "#2e1a22" }))')])
sub('PajaroPintado.tsx',[('t < 5 ? 0 : 2300 * ((t - 4) / 7) ** 1.6, n = 26;','t < 4 ? 0 : 2400 * ((t - 3) / 6) ** 1.4, n = 22;'),('F < a + 12); if','F < a + 10); if'),
 ('''const d = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2, q = r * (i % 2 ? 1.0 : 0.74); return `${i ? "L" : "M"}${540 + Math.cos(a) * q * 0.8},${1000 + Math.sin(a) * q}`; }).join(" ") + "Z";''',
  '''const pt = (i: number, far: boolean) => { const a = (i / n) * Math.PI * 2, q = r * (far ? 1.0 + 0.22 * Math.sin(i * 2.6) : 0.78); return `${540 + Math.cos(a) * q * 0.8},${1000 + Math.sin(a) * q}`; }; let d = `M${pt(0, false)}`; for (let i = 0; i < n; i++) d += ` C${pt(i + 0.05, true)} ${pt(i + 0.95, true)} ${pt(i + 1, false)}`; d += "Z";''')])
