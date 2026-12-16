// La piel azotada · THE THINGS OF THE STORY: the sheepskin on its mat, the staff, the salt sack, the firewood.
// Metres. Built once; whoever moves them does it as a pure function of the frame. Comments inside code lines are /* */ only.
import * as THREE from "three";
import { roundedBox } from "../../kit/materials";
import { paintedWood, paintedMetal, flatPaint } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
export type T3 = [number, number, number];
const PI = Math.PI;
export const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const mats = new Map<string, THREE.MeshStandardMaterial>();
export const fp = (c: string, r = 0.65) => { const k = c + r; let m = mats.get(k); if (!m) { m = flatPaint(c, r); mats.set(k, m); } return m; };
export const metal = (c: string, r = 0.32, m = 0.25) => { const k = "m" + c + r + m; let q = mats.get(k); if (!q) { q = paintedMetal(c, { rough: r, metal: m }); mats.set(k, q); } return q; };
export const wood = (base: string, width = 0.16, vertical = false) => paintedWood({ base, width, len: 0, metres: Math.max(0.6, width * 4), grain: 1.2, edge: 0.2, vertical, nails: false });
export const basic = (c: string, op = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, fog: false, transparent: op < 1, opacity: op, depthWrite: op >= 1 });
export const add = (par: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, p: T3 = [0, 0, 0], s: T3 | number = 1, r: T3 = [0, 0, 0], ink = true) => { const q = new THREE.Mesh(g, m); q.position.set(...p); if (typeof s === "number") q.scale.setScalar(s); else q.scale.set(...s); q.rotation.set(...r); q.castShadow = ink; q.receiveShadow = true; if (!ink) q.userData.noInk = true; par.add(q); return q; };
export const BALL = new THREE.SphereGeometry(1, 28, 20);
export const ball = (par: THREE.Object3D, c: string, p: T3, s: T3 | number, r: T3 = [0, 0, 0], ink = true, rough = 0.65) => add(par, BALL, fp(c, rough), p, s, r, ink);
export const lathe = (P: [number, number][], n = 36) => new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), n);
export const ink = <T extends THREE.Object3D>(g: T, width = 0.012, min = 2, max = 6): T => { inkOutline(g, { width, min, max }); return g; };
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, rep?: [number, number]) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
/** pool of copies of one thing: put(...) uses the next free one, reset() hides them all */
export const pool = (n: number, make: (i: number) => THREE.Object3D) => { const g = new THREE.Group(), l = Array.from({ length: n }, (_, i) => { const o = make(i); o.visible = false; g.add(o); return o; }); let k = 0; return { g, l, reset: () => { l.forEach((o) => { o.visible = false; }); k = 0; }, put: (p: ArrayLike<number>, s: number | T3 = 1, r: T3 = [0, 0, 0]) => { const o = l[k++ % n]; o.visible = true; o.position.set(p[0], p[1], p[2]); if (typeof s === "number") o.scale.setScalar(Math.max(1e-4, s)); else o.scale.set(...s); o.rotation.set(...r); return o; } }; };
export type Pool = ReturnType<typeof pool>;

// ---------- the sheepskin ----------
/** a flat fleece with its four leg flaps and neck: tanned leather rim, curly wool on top. Origin = centre, lies on y = 0 */
export const sheepskin = () => { const g = new THREE.Group(), q = rnd(9);
  const outline: [number, number][] = [[-0.33, 0.12], [-0.43, 0.25], [-0.34, 0.27], [-0.22, 0.19], [-0.07, 0.2], [0.07, 0.2], [0.22, 0.19], [0.34, 0.27], [0.43, 0.25], [0.33, 0.12], [0.36, 0.06], [0.45, 0.07], [0.47, -0.02], [0.37, -0.07], [0.34, -0.14], [0.43, -0.27], [0.33, -0.29], [0.21, -0.2], [0.06, -0.22], [-0.06, -0.22], [-0.21, -0.2], [-0.33, -0.29], [-0.43, -0.27], [-0.34, -0.14], [-0.37, -0.06], [-0.37, 0.05]];
  const shape = (k: number) => { const s = new THREE.Shape(); outline.forEach(([x, y], i) => s[i ? "lineTo" : "moveTo"](x * k, y * k)); s.closePath(); return s; };
  const hide = new THREE.ExtrudeGeometry(shape(1), { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 2 }); hide.rotateX(-PI / 2); add(g, hide, fp("#b86f34", 0.85)); ink(g, 0.012, 2, 6);
  /* one continuous fleece inside the leather rim, then soft low curls on it: darker than salt, so the grains will show */
  const fleece = new THREE.ExtrudeGeometry(shape(0.8), { depth: 0.016, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.012, bevelSegments: 3 }); fleece.rotateX(-PI / 2); add(g, fleece, fp("#e9d2a4", 0.95), [0, 0.035, 0]); ink(g.children[g.children.length - 1], 0.006, 1.2, 3);
  const wool = ["#f1dfb6", "#dec391", "#ead5a8"].map((c) => fp(c, 0.95));
  const inside = (x: number, z: number) => { let c = false; for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) { const [a, b] = outline[i], [d, e] = outline[j]; if ((b > z) !== (e > z) && x < ((d - a) * (z - b)) / (e - b) + a) c = !c; } return c; };
  for (let i = -6; i <= 6; i++) for (let j = -3; j <= 3; j++) { const x = i * 0.052 + (j % 2) * 0.026, z = j * 0.047; if (!inside(x * 1.4, z * 1.4)) continue; add(g, new THREE.TorusGeometry(0.014 + 0.004 * q(), 0.0065, 6, 12, PI * 1.5), wool[Math.floor(q() * 3)], [x + (q() - 0.5) * 0.012, 0.066, -z], 1, [-PI / 2, 0, q() * 6], false); }
  return g; };
/** straw mat: woven strips with a cloth hem */
export const matTex = () => canvasTex(512, 320, (x) => { x.fillStyle = "#d9b15a"; x.fillRect(0, 0, 512, 320); for (let i = 0; i < 40; i++) for (let j = 0; j < 25; j++) { x.fillStyle = (i + j) % 2 ? "#e9c66f" : "#c49a46"; x.fillRect(i * 12.8, j * 12.8, 11.5, 11.5); } x.fillStyle = "#1f8f86"; x.fillRect(0, 0, 512, 22); x.fillRect(0, 298, 512, 22); });
/** the judge's staff, along +y from the hand: red lacquer with brass ends */
export const staff = (len = 1.05, grip = 0.16) => { const g = new THREE.Group(); add(g, new THREE.CylinderGeometry(0.03, 0.03, len, 14), fp("#f4d27a", 0.4), [0, len / 2 - grip, 0]); for (const y of [-grip + 0.01, len - grip - 0.01]) add(g, new THREE.CylinderGeometry(0.034, 0.034, 0.09, 14), fp("#c8202c", 0.4), [0, y, 0]); return ink(g, 0.009, 1.6, 4.5); };
/** salt sack: bulging pale cloth with a tied neck and a painted 鹽 */
export const saltSack = () => { const g = new THREE.Group(); add(g, lathe([[0, 0], [0.15, 0.02], [0.19, 0.12], [0.16, 0.26], [0.06, 0.33], [0.09, 0.4], [0, 0.39]]), fp("#f3ead2", 0.95)); add(g, new THREE.TorusGeometry(0.066, 0.018, 8, 24), fp("#7a3f24"), [0, 0.335, 0], 1, [PI / 2, 0, 0]);
  const t = canvasTex(128, 128, (x) => { x.clearRect(0, 0, 128, 128); x.fillStyle = "#1f4f9f"; x.font = "900 96px 'SimSun','Microsoft YaHei',serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("鹽", 64, 68); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.17), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9 })); s.position.set(0, 0.16, 0.196); s.userData.noInk = true; g.add(s); return ink(g, 0.01, 1.6, 4.5); };
/** bundle of firewood: split logs with pale ends, tied with two ropes */
export const woodBundle = () => { const g = new THREE.Group(), q = rnd(31), bark = fp("#8a5530", 0.9), end = fp("#f0cf8a", 0.8); const at: [number, number][] = [[-0.08, 0], [0, 0.01], [0.08, -0.005], [-0.045, 0.075], [0.045, 0.072], [0, 0.14]]; for (const [x, y] of at) { const l = 0.46 + 0.1 * q(), c = new THREE.CylinderGeometry(0.042, 0.042, l, 10); add(g, c, bark, [x, y, 0], 1, [0, 0, PI / 2]); for (const s of [-1, 1]) add(g, new THREE.CylinderGeometry(0.033, 0.033, 0.006, 10), end, [x + (s * l) / 2 + s * 0.003, y, 0], 1, [0, 0, PI / 2], false); } for (const x of [-0.12, 0.12]) add(g, new THREE.TorusGeometry(0.115, 0.012, 8, 28), fp("#e8c46a"), [x, 0.05, 0], 1, [0, PI / 2, 0]); return ink(g, 0.009, 1.6, 4.5); };
/** the donkey: a flat-shaped grey friend, facing image left (−x). head = group that dips; tongue shows when it licks */
export const donkey = () => { const g = new THREE.Group(), grey = "#9aa6bc", dark = "#3a3048", cream = "#fdf4e2";
  ball(g, grey, [0.04, 0.62, 0], [0.34, 0.2, 0.17]); const legs = [-0.19, -0.08, 0.18, 0.29].map((x, i) => { const l = new THREE.Group(); l.position.set(x, 0.52, i % 2 ? -0.08 : 0.08); add(l, new THREE.CylinderGeometry(0.032, 0.028, 0.46, 10), fp(grey), [0, -0.23, 0]); add(l, new THREE.CylinderGeometry(0.04, 0.048, 0.08, 10), fp(dark), [0, -0.49, 0]); g.add(l); return l; });
  const tail = new THREE.Group(); tail.position.set(0.37, 0.68, 0); add(tail, new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8), fp(grey), [0.04, -0.12, 0], 1, [0, 0, 0.35]); ball(tail, dark, [0.09, -0.27, 0], [0.035, 0.07, 0.035]); g.add(tail);
  const head = new THREE.Group(); head.position.set(-0.24, 0.7, 0); g.add(head); add(head, new THREE.CylinderGeometry(0.075, 0.11, 0.32, 14), fp(grey), [-0.07, 0.1, 0], 1, [0, 0, 0.6]); ball(head, grey, [-0.19, 0.25, 0.02], [0.15, 0.13, 0.12]); ball(head, cream, [-0.29, 0.19, 0.04], [0.1, 0.085, 0.095]);
  for (const s of [-1, 1]) { ball(head, grey, [-0.15 + s * 0.07, 0.48, s * 0.04], [0.038, 0.14, 0.03], [0, 0, -s * 0.3]); ball(head, "#f2a8b0", [-0.15 + s * 0.07, 0.48, s * 0.04 + 0.028], [0.018, 0.09, 0.008], [0, 0, -s * 0.3], false); }
  for (const s of [-1, 1]) { ball(head, "#ffffff", [-0.2 + s * 0.055, 0.3, 0.125], 0.034); ball(head, "#1d1220", [-0.21 + s * 0.055, 0.295, 0.158], 0.017, [0, 0, 0], false); } ball(head, dark, [-0.35, 0.22, 0.1], 0.014, [0, 0, 0], false);
  const tongue = new THREE.Group(); tongue.position.set(-0.31, 0.13, 0.08); ball(tongue, "#f0607a", [-0.02, -0.04, 0], [0.038, 0.065, 0.018]); head.add(tongue); ink(g, 0.011, 1.8, 5); return { g, head, tongue, legs, tail }; };
export const grain = () => ink(add(new THREE.Group(), roundedBox(1, 1, 1, 0.22), fp("#ffffff", 0.35)).parent as THREE.Group, 0.07, 1.2, 2.5);
export const salt = () => { const m = new THREE.Mesh(roundedBox(1, 1, 1, 0.2), fp("#ffffff", 0.35)); m.castShadow = true; return m; };
export const puff = () => new THREE.Mesh(BALL, fp("#d9b274", 0.95));
export const drop = () => { const m = new THREE.Mesh(BALL, fp("#7fd4f2", 0.2)); m.userData.noInk = true; return m; };
export const brush = () => { const g = new THREE.Group(); add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), fp("#d9944a"), [0, 0, 0]); add(g, new THREE.ConeGeometry(0.03, 0.09, 10), fp("#221a2c"), [0, 0.15, 0]); return ink(g, 0.007, 1.4, 3.5); };
export const scroll = () => { const g = new THREE.Group(); add(g, roundedBox(0.2, 0.34, 0.012, 0.004), fp("#fff3d0", 0.9)); for (const y of [-0.18, 0.18]) add(g, new THREE.CylinderGeometry(0.022, 0.022, 0.25, 10), fp("#c8323c"), [0, y, 0], 1, [0, 0, Math.PI / 2]); for (let i = 0; i < 4; i++) add(g, roundedBox(0.014, 0.22, 0.004, 0.001), fp("#2a2438"), [-0.06 + i * 0.04, 0, 0.012], 1, [0, 0, 0], false); return ink(g, 0.007, 1.4, 3.5); };
export const splinter = (i: number) => { const g = new THREE.Group(); add(g, roundedBox(0.035 + 0.012 * (i % 3), 0.2 + 0.05 * (i % 2), 0.035, 0.006), fp(["#8a5530", "#f0cf8a", "#a8702f"][i % 3], 0.85)); return ink(g, 0.008, 1.4, 3.5); };
