import re
exec(open('out/dbg/as_fix4.py',encoding='utf-8').read().split("ed('play.ts'")[0])
t=open(D+'things.ts',encoding='utf-8').read()
i=t.index('fp("#ffffff", 0.95)); for (const y of [-0.12, -0.095])'); j=t.index('for (const [a, l, q] of [[-0.05, 0.1, 0.35]',i)
t=t[:i]+'new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95, emissive: "#dff0ff", emissiveIntensity: 0.55 })); for (const y of [-0.125, -0.085, 0.0, 0.035]) add(g, new THREE.CapsuleGeometry(0.0095, y < -0.1 ? 0.15 : 0.2, 4, 8), basic("#1f6fd0"), [0, y, 0.022], 1, [0, 0, PI / 2 + 0.08], false); '+t[j:]
a='k.position.set(0, -0.62, 0.05); g.add(k);'; assert a in t
t=t.replace(a,a+' for (const q of [-0.7, -0.25, 0.2, 0.65]) add(k, new THREE.ConeGeometry(0.055, 0.3, 10), fp("#221a2c", 0.5), [0.13 * Math.sin(q), 0.6 + 0.13 * Math.cos(q) - 0.05, 0.36], 1, [0.75, 0, -q]);')
open(D+'things.ts','w',encoding='utf-8',newline='\n').write(t)
ed('play.ts',[('[1752, [hx - 0.1, 1.9, -0.16], 8]]);','[1752, [hx - 0.33, 1.84, 0.02], 8]]);'),('R: plus(R, [0, pat, 0]), L, hatKind','R: plus(R, [pat * 1.6, pat, 0]), L, hatKind')])
ed('shots.ts',[('[W + 3.3, 2.26, 1.95], [W + 3.36, 1.82, 0]], [1431, [W + 3.56, 2.24, 1.8], [W + 3.62, 1.8, 0]]','[W + 3.45, 2.26, 2.05], [W + 3.5, 1.82, 0]], [1431, [W + 3.7, 2.24, 1.95], [W + 3.74, 1.8, 0]]')])
t=open(D+'lights.ts',encoding='utf-8').read(); i=t.index('  eve: { hdr'); j=t.index('  box: { hdr'); e=t[i:j]
m=re.search(r'strength: ([\d.]+), fill: ([\d.]+)',e); e=e.replace(m.group(0),f'strength: {float(m.group(1))*1.2:.2f}, fill: {float(m.group(2))*1.45:.2f}',1)
m=re.search(r'painted: \{ top: "(#\w+)", hor: "(#\w+)"',e); print(m.groups()); e=e.replace(m.group(0),'painted: { top: "#1b46b0", hor: "#6f9cf0"')
open(D+'lights.ts','w',encoding='utf-8',newline='\n').write(t[:i]+e+t[j:])
