def sub(f,prs):
    s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
sub('layout.ts',[
 ('{ x: 0.78, z: -0.02, w: 1.5, d: 0.66','{ x: 0.7, z: -0.02, w: 1.26, d: 0.66'),
 ('PERCH = { x: 0.34, z: 0.12, h: 0.16 }','PERCH = { x: 0.33, z: 0.12, h: 0.14 }'),
 ('h: 0.42, r: 0.165, turn: -0.28','h: 0.5, r: 0.195, turn: -0.2'),
 ('CAGE = { x: 1.0, z: -0.12, r: 0.3, h: 0.98 }','CAGE = { x: 0.94, z: -0.12, r: 0.27, h: 1.0 }'),
 ('HERO_AT: [number, number] = [-0.5, 0.1]','HERO_AT: [number, number] = [-0.45, 0.08]'),
 ('[-1.62, -1.75]','[-1.72, -2.1]'),
 ('[BIRD_AT[0] - 0.118, BIRD_AT[1] + 0.17, BIRD_AT[2] + 0.112]','[BIRD_AT[0] - 0.085, BIRD_AT[1] + 0.215, BIRD_AT[2] + 0.178]'),
 ('pos: lerp3([0.0, 1.3, 2.3], [0.02, 1.28, 2.12], e), target: lerp3([0.06, 1.3, 0], [0.07, 1.28, 0], e)','pos: lerp3([0.14, 1.32, 2.36], [0.15, 1.3, 2.2], e), target: lerp3([0.17, 1.28, 0], [0.18, 1.26, 0], e)')])
sub('lights.ts',[('sun: [-0.42, 0.72, 0.62], strength: 3.5, fill: 1.5','sun: [-0.17, 0.7, 0.7], strength: 3.5, fill: 2.1'),('top: "#3f93ea", hor: "#f4ead8", paint: 1, halo: 0.4','top: "#6db4f2", hor: "#fbeedb", paint: 1, halo: 0.4'),('skyCol: "#cfe0fb", groundCol: "#c9bcc4"','skyCol: "#dde8fb", groundCol: "#dccbc8"')])
sub('bird.ts',[('bk.addColorStop(0, o.dark)','bk.addColorStop(0, o.dark)'),
 ('g.lineTo(W, 300); g.quadraticCurveTo(cx + 210, 250, cx + 130, 110); g.quadraticCurveTo(cx, 150, cx - 130, 110); g.quadraticCurveTo(cx - 210, 250, 0, 300); g.fill();','g.lineTo(W, 330); g.quadraticCurveTo(cx + 250, 300, cx + 215, 120); g.quadraticCurveTo(cx, 62, cx - 215, 120); g.quadraticCurveTo(cx - 250, 300, 0, 330); g.fill();'),
 ('(i % 2 ? -34 : 16) * (o.paint < 0.98 ? 1 : 0.4) + (R() - 0.5) * 12; g.lineTo(e, y); g.lineTo(e - 12, y + 26);','(i % 2 ? -26 : 14) * (o.paint < 0.98 ? 1 : 0.4) + (R() - 0.5) * 10; g.quadraticCurveTo(e + 16, y - 26, e, y); g.lineTo(e - 8, y + 10);'),
 ('new THREE.ConeGeometry(0.075, 0.17, 14)','new THREE.ConeGeometry(0.098, 0.25, 16)'),('beak.position.set(0, 0.735, 0.35)','beak.position.set(0, 0.745, 0.375)'),
 ('CircleGeometry(0.103, 28)','CircleGeometry(0.083, 28)'),('CircleGeometry(0.085, 28), white','CircleGeometry(0.068, 28), white'),('CircleGeometry(0.037, 20)','CircleGeometry(0.033, 20)'),
 ('p.position.set(lx * 0.042, ly * 0.042, 0.008)','p.position.set(lx * 0.031, ly * 0.031, 0.008)'),('CircleGeometry(0.089, 28, 0, Math.PI)','CircleGeometry(0.071, 28, 0, Math.PI)'),('0.089 * (1 - o.lid)','0.071 * (1 - o.lid)'),
 ('o.base ?? "#a9764c", dark = o.dark ?? "#6b452e"','o.base ?? "#b98656", dark = o.dark ?? "#8a5a38"'),
 ('o.breast ?? "#d9b48c", paintCol: o.paintCol ?? "#ffd21c"','o.breast ?? "#e0c09a", paintCol: o.paintCol ?? "#ffdc1e"'),
 ('new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 })','new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.22, roughness: 0.62 })')])
sub('street.ts',[
 ('{ w: 0.86, h: 0.2, bg: "#fff1dc", fg: "#b8282a" }); price.position.set(tx + 0.16','{ w: 0.92, h: 0.17, bg: "#fff1dc", fg: "#b8282a" }); price.position.set(tx'),
 ('C.box(0.62, 0.42, 0.5, crate, -1.08, 0.21, 0.92, 0.015); C.box(0.5, 0.3, 0.44, crate, -1.5, 0.15, 0.2, 0.015);','C.box(0.6, 0.3, 0.46, crate, -0.72, 0.15, 0.98, 0.015); C.box(0.5, 0.3, 0.44, crate, -1.35, 0.15, 0.1, 0.015);'),
 ('[[-1.22, 0.42, 0.95, 1], [-0.87, 0.42, 0.9, 2], [-1.05, 0.79, 0.9, 3], [-1.5, 0.3, 0.2, 4]]','[[-0.86, 0.3, 0.98, 1], [-0.5, 0.3, 0.94, 2], [-1.35, 0.3, 0.1, 4]]'),
 ('[-1.08, 0.92, 0.42, 0.34], [1.1, 0.78, 0.32, 0.26]','[-0.72, 0.98, 0.42, 0.34], [0.95, 0.8, 0.32, 0.26]'),
 ('[tx + 0.57, top','[tx + 0.57, top') if False else ('pot(S, tx + 0.57, top, z1, "#2eb26a"); pot(S, tx + 0.43, top, z1 + 0.02, "#e062b0", 0.055, 0.085);','pot(S, tx + 0.53, top, z1 + 0.02, "#2eb26a", 0.055, 0.085); pot(S, tx + 0.18, top, z1 + 0.01, "#e062b0", 0.055, 0.085);'),
 ('h.position.set(s * STREET.wall, y, z)','h.position.set(s * (STREET.wall - 0.3), y, z)'),
])
s=open('street.ts',encoding='utf-8').read(); s=s.replace('[1.1, 0.2, 0.78]','[0.95, 0.2, 0.8]').replace('[1.1, 0.42, 0.78]','[0.95, 0.42, 0.8]').replace('1.1 + Math.cos(a) * q, 0.44, 0.78','0.95 + Math.cos(a) * q, 0.44, 0.8'); open('street.ts','w',encoding='utf-8').write(s)
sub('textures.ts',[('g.fillStyle = "#4c4a66"; g.fillRect(0, 0, W, W); b.fillStyle','g.fillStyle = "#76728c"; g.fillRect(0, 0, W, W); b.fillStyle'),('"#98a0b8", "#8b93ae", "#a5a9bb", "#8f97a6", "#b0a6a6", "#a3968f", "#7f89a8"','"#b6bac8", "#a9afc2", "#c1c2cb", "#adb2bd", "#cbbfb9", "#c0b1a6", "#a2aac0"')])
sub('cast.ts',[('face: { eyes: "moon", lid: 0.45, mouth: "smirk", mouthTilt: 0.14, brows: { ang: -0.12, height: 0.03 }, eyesY: 0.02 }','face: { eyes: "moon", lid: 0.25, mouth: "smile", mouthTilt: 0.16, mouthScale: 1.25, brows: { ang: 0.16, height: 0.07 }, eyesY: 0.0 }')])
sub('hats.ts',[('g.position.y = 0.17; g.rotation.x = -0.24','g.position.y = 0.27; g.rotation.x = -0.2'),('top.scale.set(1.04, 0.86, 1)','top.scale.set(1.06, 0.92, 1.02)')])
sub('PajaroPintado.tsx',[('contrast(1.22) saturate(0.98)','contrast(1.2) saturate(0.82)')])
