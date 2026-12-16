def sub(f,prs):
    f='shorts/pajaro_pintado/'+f; s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
# 2 sleeping bird: no front bars, closer and from above
sub('street.ts',[('baseCol = "#b8323a", n = 18) =>','baseCol = "#b8323a", n = 18, /** no bars in front: the close-up of the sleeping bird */ open = false) =>'),
 ('z = Math.sin(a); B.cyl(0.0075, body','z = Math.sin(a); if (open && z > -0.1) continue; B.cyl(0.0075, body'),('[bt + body * 0.5, 1], [bt + body, 1.01]] as [number, number][]) B.put','[bt + body * 0.5, 1], [bt + body, 1.01]] as [number, number][]) if (!open || y < bt + 0.03) B.put'),
 ('B.cyl(0.011, r * 1.9, mt("#8a5a36")','if (!open) B.cyl(0.011, r * 1.9, mt("#8a5a36")')])
sub('parlour.ts',[('const cg = cage(0.27, 1.0); cg.position.set(tx, ty, tz); root.add(cg);','const cg = cage(0.27, 1.0), cgOpen = cage(0.27, 1.0, undefined, undefined, 18, true); for (const c of [cg, cgOpen]) { c.position.set(tx, ty, tz); root.add(c); } cgOpen.visible = false;'),
 ('wax: number; shake: number }) => {','wax: number; shake: number; near?: boolean }) => { cg.visible = !s.near; cgOpen.visible = !!s.near;')])
sub('world.ts',[('wax: 0.26 - 0.19 * u, shake: sn }','wax: 0.26 - 0.19 * u, shake: sn, near: F >= 711 && F < 753 }'),('birdRig({ seed: 80 + i, px: 256 })','birdRig({ base: "#a07a56", dark: "#68492f", breast: "#e0cba9", seed: 80 + i, px: 256 })')])
sub('PajaroPintado.tsx',[('V(200 + 0.42 - 0.03, 0.78 + 0.12 + 0.235 + r * 0.8, -0.35 + 0.17 + r * 0.6)','V(200 + 0.42 - 0.2 - r * 0.5, 0.78 + 0.12 + 0.25 + r * 0.7, -0.35 + 0.1)'),
 # 3 the coin in the hand next to the camera
 ('o.push(coin(V(L.x, L.y + 0.085 + up, L.z + 0.01), [Math.PI / 2 + (F >= 840 && F < 854 ? t * Math.PI * 4 : 0), 0, 0], false, 1.3))','o.push(coin(V(R.x, R.y + 0.13 + up, R.z + 0.03), [Math.PI / 2 + (F >= 840 && F < 854 ? t * Math.PI * 4 : 0), 0, 0], false, 2))'),
 ('1.5 * t * (1 - t) : 0;','1.1 * t * (1 - t) : 0;'),
 # 6 bigger coin
 ('if (F >= 1428 && F < 1448) o.push(coin(V(L.x, L.y + 0.048, L.z), [0.25, 0, 0.05], false, 1.2));','if (F >= 1428 && F < 1448) o.push(coin(V(L.x, L.y + 0.13, L.z + 0.02), [1.35, 0, 0.15], false, 2.2));'),
 ('R.y - 0.05 + (L.y + 0.1 - R.y) * q, R.z + (L.z - R.z) * q), [0.2 + q * 3, 0, 0], false, 1.2)','R.y - 0.07 + (L.y + 0.2 - R.y) * q, R.z + 0.03 + (L.z - R.z) * q), [1.35 + q * Math.PI * 2, 0, 0.15], false, 2.2)'),
 # 10 umbrella
 ('const d = ramp(F, 1712, 1730); o.push(umbrella(R, [-0.1 + 1.0 * d, 0.06], 1 - 0.55 * d, 2.6 * clamp((F - 1721) / 12) ** 2));','const d = ramp(F, 1713, 1720); o.push(umbrella(R.clone().add(V(0, 0.06, 0.02)), [-0.2 + 0.35 * d, 0.04], 1 - 0.86 * d, 2.8 * clamp((F - 1725) / 9) ** 2));'),
 # 12 cups
 ('[PERCH.x + 0.33 + i * 0.25,','[PERCH.x + 0.27 + i * 0.215,')])
sub('acting.ts',[
 ('handR: out ? local(w.hips, g, 0.42, 0.42 + 0.1 * w.forwardR, 0.35) : local(w.hips, g, 0.34 + wag, 1.02, 0.72), handL: local(w.hips, g, ...hL), face }; }',
  'handR: out ? local(w.hips, g, ...hR) : local(w.hips, g, 0.34 + wag, 1.02, 0.72), handL: out ? local(w.hips, g, -0.42, 0.42 + 0.1 * w.forwardR, 0.35) : local(w.hips, g, -0.5, 0.32, 0.3), face };\n    const lift = 0.08 * (1 - ramp(F, 838, 846)); /* the rug is 4 cm thick */ for (const v of [p.hips, p.handR, p.handL, p.footR.p, p.footL.p]) v[1] += lift; return p; }'),
 ('hL = k3(F, [[829, [-0.5, 0.32, 0.3]], [838, [-0.5, 1.0, 0.55]]]), out = F >= 829;\n    return { hips','hR = k3(F, [[829, [0.34, 1.02, 0.72]], [830, [0.42, 0.86, 0.62], 6]]), out = F >= 829;\n    const p: Pose3 = { hips'),
 ('return stance({ at: [PARLOUR.x - 0.46, -0.22], turn: 0.5,','return stance({ at: [PARLOUR.x - 0.46, -0.22], y: 0.08, turn: 0.5,'),
 ('return { at: [0.24, -0.66], turn: 0.35 }','return { at: [0.1, -0.66], turn: 0.35 }'),('PAY_15: P3 = [0.68, 1.36, -0.36]','PAY_15: P3 = [0.69, 1.4, -0.36]'),
 ('[mix(0.5, 0.4, hold) + 0.5 * drop, mix(0.5, 0.78, hold) - 0.45 * drop, 0.5]','[mix(0.5, 0.72, hold) + 0.16 * drop, mix(0.5, 1.02, hold) - 0.3 * drop, 0.5]')])
sub('extras.ts',[('at: [1.14, -0.64], turn: -0.3','at: [1.29, -0.64], turn: -0.35'),
 ('up ? 0.16 * Math.sin','up ? (F < 1403 ? 0.16 : 0.1) * Math.sin'),
 # 4 nobody is swapped behind the tail
 ('F >= 990 && F < 1108 ? queuePeople(F) :','F >= 990 && F < 1108 ? queuePeople(F) : F >= 954 && F < 990 ? queuePeople(F).slice(0, 1) :'),
 ('(F >= 860 && F < 990) || F >= 1654;','(F >= 860 && F < 1108) || F >= 1654;'),
 ('{ up: 1.5 * ramp(F, 985, 996), side: -1.2 * ramp(F, 985, 1000) }','{ up: 1.5 * arc(985, 1010), side: -0.8 * arc(985, 1010) }'),
 # 5 the brown birds in the air, next to the heads
 ('sh = mad ? 0.13 * Math.sin(F * 0.85 + k * 1.7) : 0','sh = mad ? 0.17 * Math.sin(F * 1.35 + k * 1.7) : 0'),('u = mad ? 1.3 : 0.95','u = mad ? 1.56 : 0.95, sd = mad ? 0.78 : 0.52, fr = mad ? 0.5 : 0.6'),
 ('handR: right ? [0.52, u + sh, 0.6]','handR: right ? [sd, u + sh, fr]'),('[-0.52, u + sh, 0.6]','[-sd, u + sh, fr]'),('roll: mad ? sh * 1.6 : 0','roll: mad ? sh * 2.2 : 0'),
 # 11
 ('open: mix(0.75, 0.02, ramp(F, 1504, 1520))','open: mix(0.2, 0.02, ramp(F, 1504, 1520))')])
sub('shots.ts',[('[68, [0.42, 1.28, 1.95], [0.44, 1.2, 0.0]], [97, [0.5, 1.26, 1.78], [0.52, 1.18, 0.0]]','[68, [0.18, 1.3, 2.15], [0.2, 1.2, 0.0]], [97, [0.24, 1.28, 1.95], [0.25, 1.19, 0.0]]'),
 ('[713, [P + 0.42, 1.3, 0.5], [P + 0.42, 0.98, -0.36], 92], [748, [P + 0.42, 1.25, 0.38], [P + 0.42, 0.98, -0.36], 92]','[713, [P + 0.4, 1.46, 0.22], [P + 0.39, 0.96, -0.33], 88], [748, [P + 0.4, 1.42, 0.12], [P + 0.39, 0.97, -0.33], 88]'),
 ('[845, [P + 1.0, 1.36, 2.0], [P + 1.25, 1.2, 0.0]], [859, [P + 1.2, 1.34, 1.8], [P + 1.5, 1.2, 0.1]]','[839, [P + 0.72, 1.4, 1.9], [P + 0.84, 1.2, -0.1]], [859, [P + 0.78, 1.4, 1.82], [P + 0.9, 1.2, -0.1]]'),
 ('[1400, [0.68, 1.42, 1.72], [0.68, 1.16, -0.3]], [1430, [0.68, 1.38, 1.45], [0.68, 1.12, -0.3]], [1447, [0.68, 1.42, 1.55], [0.68, 1.06, -0.2]]','[1400, [0.69, 1.66, 1.55], [0.69, 1.14, -0.3]], [1430, [0.69, 1.6, 1.3], [0.69, 1.12, -0.3]], [1447, [0.69, 1.62, 1.4], [0.69, 1.06, -0.2]]'),
 ('[1590, [0.16, 1.72, 1.85], [0.06, 1.28, -1.1]], [1653, [0.12, 1.66, 1.35], [0.04, 1.3, -1.1]]','[1590, [0.36, 2.05, 2.15], [0.2, 1.2, -1.1]], [1653, [0.3, 2.0, 1.6], [0.16, 1.22, -1.1]]'),
 ('1 - lin(F, 1706, 1730) : 0','1 - lin(F, 1692, 1712) : 0')])
# 7 the front of each river is a round tongue
sub('fx.ts',[('t: THREE.CanvasTexture; n: number }[] = [];\n  RIV','t: THREE.CanvasTexture; n: number; cv: THREE.CatmullRomCurve3; w: number; tip: THREE.Mesh[] }[] = [];\n  RIV'),
 ('m.renderOrder = 2 + i; root.add(m); list.push({ m, t, n }); });','m.renderOrder = 2 + i * 3; const tip = [dk, col].map((c2, j) => { const q = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: c2, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); q.rotation.x = -PI / 2; q.renderOrder = 1 + i * 3 + j * 2; root.add(q); return q; }); root.add(m); list.push({ m, t, n, cv, w, tip }); });'),
 ('mm.color.setScalar(0.92); });','mm.color.setScalar(0.92); const kk = Math.floor(r.n * k) / r.n, p = r.cv.getPointAt(kk), ww = r.w * (0.8 + 0.35 * kk); r.tip.forEach((q, j) => { q.visible = k < 1 && k > 0.01; q.position.copy(p); q.scale.setScalar(ww * (j ? 0.62 : 0.74)); const qm = q.material as THREE.MeshBasicMaterial; qm.opacity = fade; if (!q.userData.c) { q.userData.c = 1; qm.color.multiplyScalar(0.92); } }); });')])
