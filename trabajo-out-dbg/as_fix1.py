import re
D='shorts/aceite_de_sapo/'
t=open(D+'layout.ts',encoding='utf-8').read()
if 'CROWD2' not in t:
    t+='''/** the same people from f238 on: the samurai is on the stage (image left) and the lady has come to the front (image right) */
export const CROWD2: [number, number][] = [[1.06, -1.62], [2.1, -2.5], [-1.15, -0.5], [0.28, -2.35], [1.66, -1.95], [1.2, -3.1], [-0.42, -1.8], [-0.3, -3.0], [0.6, -1.42]];
export const SAM_STAGE: [number, number] = [-1.15, -0.5], SAM_EVE: [number, number] = [0.02, -0.42], SELLER_EVE: [number, number] = [0.6, -0.92];
/** every place has its own spot in the world */
export const X = { fair: 0, box: 100, blade: 200, toast: 300 };
/** first frame of every shot (the word that opens the sentence) */
export const CUT = { mock: 238, tap: 367, inside: 457, paper: 644, snow: 803, hush: 910, salve: 1132, blade: 1363, toast: 1522, eve: 1637, buy: 1787 };
/** inside the box: floor 0, the cushion of the toad, three mirrors at the back and one on each side */
export const ROOM = { w: 2.7, h: 2.3, back: -1.0, seat: 0.34, s: 1.12 };
/** the giant sword: 8 times the real one, along x, edge up. EDGE(x) = height of the edge (metres) */
export const GIANT = { s: 8, x: X.blade - 3.6, y: 0.95, tip0: X.blade + 3.12, tip1: X.blade + 4.48 };
export const EDGE = (x: number) => { const t = Math.max(0, Math.min(1, ((x - GIANT.x) / GIANT.s - 0.15) / 0.86)); return GIANT.y + GIANT.s * (0.025 + 0.07 * t * t); };
/** breakfast: him and his arm on the image left, the cook and the toast on the image right, the same framing for both */
export const TABLE = { x: X.toast, top: 0.82, w: 5, z0: -0.43, z1: 0.67 };
export const TOAST = { p: [X.toast + 1.0, 1.16, 0.0] as P3, w: 0.62, h: 0.6 };
'''
    open(D+'layout.ts','w',encoding='utf-8').write(t)
t=open(D+'lights.ts',encoding='utf-8').read()
if '  box: {' not in t:
    sea=re.search(r'    sea: \{.*?\},\n',t).group(0)
    def pre(n,sun,st,fill,warm,fog,fogc,sh,sky,gr,col,amb,csh,cs,cl,top,hor,env=.3):
        return f'  {n}: {{ hdr: "sky/kloppenheim_06_puresky_2k.hdr", light: {{ sun: {sun}, strength: {st}, fill: {fill}, warm: "{warm}", soft: 1.8 }}, env: {env}, bg: 1, blur: 0, fog: {fog}, fogColor: "{fogc}", shadow: "{sh}", satur: 0.16, skyTint: "#ffffff", skyCol: "{sky}", groundCol: "{gr}", expo: 1.0,\n{sea}    character: {{ shadow: "{csh}", strength: {cs}, length: {cl}, color: "{col}", ambient: "{amb}" }}, painted: {{ top: "{top}", hor: "{hor}", paint: 1, halo: 0 }} }},\n'
    P=pre('box','[0.25, 0.85, 0.55]',2.5,1.6,'#fff4d8','[16, 90]','#bfe6f4','#3a2a6a','#d8f2ff','#ffc8a8','#ffffff','#ccdcf0','#3a1a3a',0.45,1.0,'#2fb4e0','#d8f4ee',.26)
    P+=pre('blade','[0.5, 0.75, 0.5]',3.0,1.5,'#ffeec4','[30, 120]','#ffe9b4','#4a5a9c','#e0f6fa','#ffe2a8','#ffffff','#d6e0ee','#5a6a9a',0.35,1.1,'#1f9fa8','#ffe9a8')
    P+=pre('toast','[0.4, 0.72, 0.58]',2.9,1.4,'#fff0cc','[16, 90]','#ffe9c0','#5a4a8c','#fff2dc','#ffd8a0','#ffffff','#e0d8e8','#5a3a5a',0.42,1.1,'#ffe9b8','#fff6df')
    i=t.index('\n};\n',t.index('export const PRESETS')); t=t[:i+1]+P+t[i+1:]
    t=t.replace('"fair" | "hush" | "eve"','"fair" | "hush" | "eve" | "box" | "blade" | "toast"').replace('["fair", "hush", "eve"] as Hour[]','["fair", "hush", "eve", "box", "blade", "toast"] as Hour[]')
    open(D+'lights.ts','w',encoding='utf-8').write(t)
# fair: the jar he takes, the snow of paper, the heap of coins
t=open(D+'fair.ts',encoding='utf-8').read()
if 'snowTex' not in t:
    t=t.replace('root.add(stand(), jarSteps(), front(q));','const steps = jarSteps(), stool = stand(), fr = front(q); root.add(stool, steps.g, fr);')
    t=t.replace('j.rotation.y = 0.15 * (i - 1.5); g.add(j); } });','j.rotation.y = 0.15 * (i - 1.5); g.add(j); if (r === 2 && i === 0) first = j; } });').replace('const jarSteps = () => { const g = new THREE.Group(),','const jarSteps = () => { let first!: THREE.Object3D; const g = new THREE.Group(),').replace('g.position.set(JARS.x, 0, JARS.z); return ink(g, 0.008, 1.5, 4.5); };','g.position.set(JARS.x, 0, JARS.z); ink(g, 0.008, 1.5, 4.5); return { g, first }; };')
    t=t.replace('  const body = A.done(); ink(body, 0.016, 1.4, 4.5); root.add(body);','''  const body = A.done(); ink(body, 0.016, 1.4, 4.5); root.add(body);
  /* paper snow: a soft white sheet that rises over everything, with mounds where things are, and the snowman */
  const snowTex = canvasTex(1024, 1024, (x) => { x.fillStyle = "#fbfcff"; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 620; i++) { x.save(); x.translate(1024 * q(), 1024 * q()); x.rotate(q() * 3.2); const w = 18 + 20 * q(); x.fillStyle = ["#ffffff", "#e9eefb", "#f4f0e4", "#dfe8fa"][i % 4]; x.strokeStyle = "rgba(120,140,190,0.5)"; x.lineWidth = 2.5; x.fillRect(-w / 2, -w * 0.35, w, w * 0.7); x.strokeRect(-w / 2, -w * 0.35, w, w * 0.7); x.restore(); } }, [14, 14]);
  const sg = new THREE.PlaneGeometry(26, 26, 130, 130); sg.rotateX(-PI / 2); { const p = sg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i) - 9; p.setY(i, 0.035 * Math.sin(a * 2.3 + b) + 0.03 * Math.sin(b * 3.1 - a * 1.2) + (Math.abs(a) > 2.3 ? 0.14 * Math.min(1, (Math.abs(a) - 2.3) / 1.2) : 0)); } sg.computeVertexNormals(); }
  const snow = new THREE.Mesh(sg, std(snowTex, 0.95)); snow.position.z = -9; snow.receiveShadow = true; snow.userData.noInk = true; snow.visible = false; root.add(snow);
  const man = new THREE.Group(), WH = fp("#ffffff", 0.95); ball(man, "#ffffff", [0, 0.26, 0], [0.34, 0.3, 0.32]); ball(man, "#ffffff", [0, 0.68, 0], 0.23); for (const s of [-1, 1]) { ball(man, "#2a1620", [s * 0.08, 0.73, 0.21], 0.026, [0, 0, 0], false); add(man, new THREE.CapsuleGeometry(0.014, 0.3, 4, 8), fp("#6b3f36"), [s * 0.42, 0.42, 0], 1, [0, 0, -s * 0.9]); } add(man, new THREE.ConeGeometry(0.03, 0.14, 12), fp("#ff8a1f"), [0, 0.67, 0.28], 1, [PI / 2, 0, 0]); ball(man, "#221a2c", [0, 0.92, 0], [0.09, 0.08, 0.1]); add(man, lathe([[0.2, 0], [0.22, 0.04], [0.2, 0.08]], 24), fp("#e0334a"), [0, 0.46, 0]); void WH; ink(man, 0.013, 1.6, 5); man.position.set(0.78, 0, -1.15); man.visible = false; root.add(man);''')
    t=t.replace('  return { root, set: (t: number, o: { wind?: number; lit?: number } = {}) => {','  return { root, first: steps.first, steps: steps.g, stool, front: fr, snow, man, set: (t: number, o: { wind?: number; lit?: number } = {}) => {')
    open(D+'fair.ts','w',encoding='utf-8').write(t)
print('ok')
