def sub(f,prs):
    f='shorts/pajaro_pintado/'+f; s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
sub('lights.ts',[('sun: [-0.62, 0.42, 0.66], strength: 3.4, fill: 1.3, warm: "#ffcf98", soft: 1.7','sun: [-0.2, 0.5, 0.84], strength: 3.6, fill: 2.0, warm: "#ffd9a6", soft: 1.7'),
 ('skyCol: "#c4d2f2", groundCol: "#d8bca8"','skyCol: "#dcdff6", groundCol: "#e6cbb6"'),('top: "#3d7ed8", hor: "#ffcf9e"','top: "#79aeea", hor: "#ffd9ae"'),
 ('sun: [-0.3, 0.9, 0.32], strength: 1.3, fill: 1.6, warm: "#cfdcff"','sun: [-0.2, 0.75, 0.62], strength: 2.1, fill: 2.7, warm: "#dbe5ff"'),
 ('skyCol: "#a6b9e0", groundCol: "#8b93ac"','skyCol: "#bccbec", groundCol: "#a9b0c6"')])
sub('acting.ts',[('PAY_15: P3 = [0.67, 1.16, -0.42]','PAY_15: P3 = [0.68, 1.36, -0.36]')])
sub('fx.ts',[('const n = Math.round(34 * k); for (let i = 0; i < n; i++) { const a = i * 2.4, q = 0.062 * Math.sqrt(i / 34), s = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 8, 6), m[i % 3]); s.position.set(hand.x + Math.cos(a) * q, hand.y + 0.034 + 0.034 * (1 - i / 34), hand.z + Math.sin(a) * q)','const n = Math.round(56 * k); for (let i = 0; i < n; i++) { const a = i * 2.4, q = 0.092 * Math.sqrt(i / 56), s = new THREE.Mesh(new THREE.SphereGeometry(0.0165, 8, 6), m[i % 3]); s.position.set(hand.x + Math.cos(a) * q, hand.y + 0.036 + 0.062 * (1 - i / 56), hand.z + Math.sin(a) * q)')])
sub('shots.ts',[('[574, [0.1, 1.24, B + 0.72], [0.02, 1.06, B - 0.3], 88], [606, [0.08, 1.2, B + 0.5], [0.0, 1.04, B - 0.3], 88]','[574, [0.06, 1.24, B + 0.84], [-0.04, 1.08, B - 0.3], 88], [606, [0.04, 1.2, B + 0.66], [-0.06, 1.06, B - 0.3], 88]'),
 ('[[1223, [0.12, 1.36, 1.95], [0.08, 1.15, 0.3]], [1246, [0.18, 1.28, 1.62], [0.16, 1.1, 0.35], 92], [1272, [0.2, 1.25, 1.55], [0.2, 1.1, 0.3], 92], [1282, [0.34, 1.22, 1.45], [0.36, 1.1, 0.2], 92], [1326, [0.46, 1.2, 1.25], [0.46, 1.08, 0.2], 92]]',
  '[[1223, [0.16, 1.36, 2.0], [0.12, 1.17, 0.3]], [1246, [0.4, 1.3, 1.42], [0.24, 1.12, 0.4], 88], [1272, [0.42, 1.27, 1.34], [0.26, 1.12, 0.38], 88], [1283, [0.58, 1.22, 1.45], [0.54, 1.1, 0.2], 90], [1326, [0.64, 1.2, 1.28], [0.6, 1.08, 0.2], 90]]'),
 ('[1590, [-0.08, 1.7, 2.85], [-0.05, 1.22, -1.0]], [1653, [-0.06, 1.66, 2.2], [-0.05, 1.22, -1.0]]','[1590, [0.16, 1.72, 1.85], [0.06, 1.28, -1.1]], [1653, [0.12, 1.66, 1.35], [0.04, 1.3, -1.1]]')])
sub('extras.ts',[('u = mad ? 1.12 : 0.95','u = mad ? 1.3 : 0.95'),('handR: right ? [0.46, u + sh, 0.66]','handR: right ? [0.52, u + sh, 0.6]'),('[-0.46, u + sh, 0.66],\n','[-0.52, u + sh, 0.6],\n'),('pos: [h.x, h.y + 0.02, h.z], h: 0.34,','pos: [h.x, h.y + 0.02, h.z], h: 0.42,'),
 ('[[-1.52, -0.82], [-0.5, -1.15], [0.42, -1.2], [1.28, -1.05], [-1.0, -1.95], [-0.08, -2.05], [0.86, -2.0], [1.72, -1.95],','[[-1.42, -0.95], [-0.42, -0.98], [0.46, -0.98], [1.38, -0.98], [-0.92, -1.75], [0.04, -1.8], [0.94, -1.8], [1.8, -1.85],')])
sub('world.ts',[('!(F >= 860 && F < 1108) && !jump && !seed;','!(F >= 860 && F < 1108) && !jump && !seed && !(F >= 1448 && F < 1654);'),
 ('{ w: 0.62, h: 0.34, bg: "#fff1dc", fg: "#b8282a" }); tag.position.set(2.5, 0.5, -6.42)','{ w: 0.56, h: 0.32, bg: "#fff1dc", fg: "#b8282a" }); tag.position.set(2.48, 0.98, -5.82)')])
sub('street.ts',[('for (let i = 0; i < 5; i++) { const b = bird({ base: SB[i]','for (const i of [0, 1, 4]) { const b = bird({ base: SB[i]')])
