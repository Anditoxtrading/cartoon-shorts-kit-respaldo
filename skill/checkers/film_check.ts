// CHECKER · FILM, without rendering: long takes and flights against the REAL set. It shoots rays at the triangles, projects points on the screen and says PASS / FAIL with the number.
//   import "../../checkers/fake_dom";                       // FIRST import: lets a set with painted canvases build in node
//   import { FilmCheck, setGrid } from "../../checkers/film_check";
//   const c = new FilmCheck({ frames: 1848, shot: cam, cuts: cutsOf(shots), sweeps: [[0, 60]] });
//   c.camera(); c.walls(setGrid(root)); c.focus(grid, [[0, 70, "hero", (F) => headOf(F)]]); c.inFrame("the ball", 1042, 1586, ballPos);
//   c.handJumps({ hero: handsOf }); c.loop(extraPoints); c.done();
// It only WARNS: it never changes your scene. What checks cannot see (an object that reads as a third leg, a hidden joke): look at the frames.
import * as THREE from "three";
export type P3 = [number, number, number];
type Shot = { pos: P3; target: P3; fov: number; roll?: number };
const dist = (a: ArrayLike<number>, b: ArrayLike<number>) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const worst = <T,>(l: T[], v: (x: T) => number) => l.reduce((m, x) => (v(x) > v(m) ? x : m), l[0]);

/** the triangles of the set in 1 m cells: thousands of rays in seconds. Triangles that span more than 60 000 cells (a huge sky or ground) are left out and counted */
export class Grid {
  private cells = new Map<string, number[]>(); private tri: Float32Array; skipped = 0; count = 0;
  constructor(meshes: THREE.Mesh[]) {
    const T: number[] = [], v = new THREE.Vector3();
    for (const m of meshes) { const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count; for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(m.matrixWorld); T.push(v.x, v.y, v.z); } }
    this.tri = new Float32Array(T); this.count = T.length / 9;
    for (let t = 0; t < this.count; t++) { const q = t * 9, lo = [0, 1, 2].map((k) => Math.floor(Math.min(T[q + k], T[q + 3 + k], T[q + 6 + k]))), hi = [0, 1, 2].map((k) => Math.floor(Math.max(T[q + k], T[q + 3 + k], T[q + 6 + k])));
      if ((hi[0] - lo[0] + 1) * (hi[1] - lo[1] + 1) * (hi[2] - lo[2] + 1) > 60000) { this.skipped++; continue; }
      for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = `${x},${y},${z}`, c = this.cells.get(k); if (c) c.push(t); else this.cells.set(k, [t]); } } }
  /** distance to the first surface along a unit direction, or `far` */
  cast(from: ArrayLike<number>, d: THREE.Vector3, far: number): number {
    const o = new THREE.Vector3(from[0], from[1], from[2]), ray = new THREE.Ray(o, d), seen = new Set<number>(), been = new Set<string>(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), h = new THREE.Vector3(); let best = far;
    for (let s = 0; s <= far + 0.2; s += 0.2) { const k = `${Math.floor(o.x + d.x * s)},${Math.floor(o.y + d.y * s)},${Math.floor(o.z + d.z * s)}`; if (been.has(k)) continue; been.add(k);
      for (const t of this.cells.get(k) ?? []) { if (seen.has(t)) continue; seen.add(t); const q = t * 9, T = this.tri; a.set(T[q], T[q + 1], T[q + 2]); b.set(T[q + 3], T[q + 4], T[q + 5]); c.set(T[q + 6], T[q + 7], T[q + 8]); if (ray.intersectTriangle(a, b, c, false, h)) best = Math.min(best, h.distanceTo(o)); } }
    return best; } }
/** grid of a built set. `skip` leaves things out (birds, smoke, the characters). Instanced meshes are not measured */
export const setGrid = (root: THREE.Object3D, skip: (m: THREE.Mesh) => boolean = () => false) => { root.updateMatrixWorld(true); const l: THREE.Mesh[] = []; root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m as unknown as THREE.InstancedMesh).isInstancedMesh && !skip(m)) l.push(m); }); return new Grid(l); };

export type FilmSpec = { frames: number; shot: (F: number) => Shot; cuts?: number[]; /** declared fast flights [f0, f1] */ sweeps?: [number, number][]; aspect?: number };
export class FilmCheck {
  bad = 0; lines = 0; private S: Shot[]; private all: number[]; private moves: number[]; private cams = new Map<number, THREE.PerspectiveCamera>();
  constructor(private o: FilmSpec) { this.all = Array.from({ length: o.frames }, (_, f) => f); this.S = this.all.map(o.shot); this.moves = this.all.slice(1).filter((f) => !(o.cuts ?? []).includes(f)); }
  say(name: string, ok: boolean, value: string) { this.lines++; if (!ok) this.bad++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}: ${value}`); }
  cam(f: number) { let c = this.cams.get(f); if (!c) { const s = this.S[f]; c = new THREE.PerspectiveCamera(s.fov, this.o.aspect ?? 9 / 16, 0.05, 2500); c.position.set(...s.pos); c.lookAt(...s.target); c.rotateZ(((s.roll ?? 0) * Math.PI) / 180); c.updateMatrixWorld(); this.cams.set(f, c); } return c; }
  /** place on the screen: x, y 0-1 from the top left; z > 1 = behind the camera */
  screen(f: number, p: P3) { const v = new THREE.Vector3(...p).project(this.cam(f)); return { x: 0.5 + v.x / 2, y: 0.5 - v.y / 2, z: v.z }; }
  /** smooth flight: turn, jerk, speed outside the declared flights, lens, roll */
  camera(l: { turn?: number; jerk?: number; calm?: number; fov?: [number, number]; roll?: number } = {}) {
    const fv = l.fov ?? [70, 112], S = this.S; this.say(`field ${fv[0]}-${fv[1]}`, S.every((s) => s.fov >= fv[0] && s.fov <= fv[1]), `${Math.min(...S.map((s) => s.fov)).toFixed(0)}-${Math.max(...S.map((s) => s.fov)).toFixed(0)}`);
    const r = Math.max(...S.map((s) => Math.abs(s.roll ?? 0))); this.say(`roll <= ${l.roll ?? 18}`, r <= (l.roll ?? 18), r.toFixed(1));
    const turn = new Map(this.moves.map((f) => [f, (this.cam(f).quaternion.angleTo(this.cam(f - 1).quaternion) * 180) / Math.PI])), w = worst(this.moves, (f) => turn.get(f)!); this.say(`camera turns <= ${l.turn ?? 6} deg/f`, turn.get(w)! <= (l.turn ?? 6), `${turn.get(w)!.toFixed(1)} at f${w}`);
    const J = this.moves.filter((f) => turn.has(f - 1)), j = (f: number) => Math.abs(turn.get(f)! - turn.get(f - 1)!), q = worst(J, j); this.say(`no jerk in the turn <= ${l.jerk ?? 1.2} deg/f2`, j(q) <= (l.jerk ?? 1.2), `${j(q).toFixed(2)} at f${q}`);
    const calm = this.moves.filter((f) => !(this.o.sweeps ?? []).some(([a, b]) => f >= a && f <= b)), v = (f: number) => dist(S[f].pos, S[f - 1].pos); if (calm.length) { const c = worst(calm, v); this.say(`calm outside the declared flights <= ${((l.calm ?? 0.05) * 100).toFixed(0)} cm/f`, v(c) <= (l.calm ?? 0.05), `${(v(c) * 100).toFixed(1)} cm at f${c}`); } }
  /** air round the lens, in 26 directions */
  walls(g: Grid, min = 0.35, step = 2) {
    const D = Array.from({ length: 26 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 26, r = Math.sqrt(1 - y * y), a = i * 2.39996; return new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)); }), L = this.all.filter((f) => f % step === 0).map((f) => ({ f, v: D.reduce((m, d) => Math.min(m, g.cast(this.S[f].pos, d, m)), 1.5) })), w = worst(L, (x) => -x.v);
    this.say(`camera to walls >= ${min} m`, g.count > 0 && w.v >= min, `${w.v.toFixed(2)} m at f${w.f} (${g.count} triangles, ${g.skipped} too big and left out)`); }
  /** the face that counts: never behind the set, in frame, above the captions (y <= 0.64) */
  focus(g: Grid, spans: [f0: number, f1: number, name: string, head: (F: number) => P3][], step = 3) {
    const hid: string[] = [], out: string[] = []; let n = 0; for (const [a, b, id, head] of spans) for (let f = a; f < b; f += step) { n++; const h = head(f), d = new THREE.Vector3(...h).sub(new THREE.Vector3(...this.S[f].pos)), L = d.length(); if (g.cast(this.S[f].pos, d.normalize(), L - 0.35) < L - 0.36) hid.push(`${id} f${f}`); const s = this.screen(f, h); if (s.x < 0.08 || s.x > 0.92 || s.y < 0.1 || s.y > 0.64 || s.z > 1) out.push(`${id} f${f} (${s.x.toFixed(2)},${s.y.toFixed(2)})`); }
    this.say("the set never hides the face that counts", n > 0 && !hid.length, `${hid.length} of ${n}: ${hid.slice(0, 4).join(", ")}`); this.say("that face is in frame and above the captions", n > 0 && !out.length, `${out.length} of ${n}: ${out.slice(0, 5).join(", ")}`); }
  /** an object (the ball, a tool, a hand at work) always in frame and above the caption band */
  inFrame(name: string, f0: number, f1: number, at: (F: number) => P3, except: [number, number][] = [], maxY = 0.66, step = 2) {
    const l: string[] = []; let n = 0; for (let f = f0; f < f1; f += step) { if (except.some(([a, b]) => f > a && f < b)) continue; n++; const s = this.screen(f, at(f)); if (s.x < 0.06 || s.x > 0.94 || s.y < 0.08 || s.y > maxY || s.z > 1) l.push(`f${f} (${s.x.toFixed(2)},${s.y.toFixed(2)})`); } this.say(`${name} is always in frame, above the captions`, n > 0 && !l.length, `${l.length} of ${n}: ${l.slice(0, 6).join(", ")}`); }
  /** hands (or any followed point) that teleport. `except`: frames where the actor is swapped out of sight */
  handJumps(who: Record<string, (F: number) => P3[]>, max = 0.25, except: number[] = []) {
    const l = Object.entries(who).flatMap(([id, at]) => this.moves.filter((f) => !except.includes(f)).map((f) => { const A = at(f), B = at(f - 1); return { f, id, v: Math.max(...A.map((p, i) => dist(p, B[i]))) }; })), w = worst(l, (x) => x.v); this.say(`no hand jumps <= ${(max * 100).toFixed(0)} cm/f`, !!w && w.v <= max, w ? `${(w.v * 100).toFixed(0)} cm, ${w.id} f${w.f}` : "no points given"); }
  /** the loop closes: the camera one frame after the last is the first one; `points(F)` = hands, gun, props that must be back in place (last frame against f0) */
  loop(points?: (F: number) => P3[], camMax = 0.02, pointMax = 0.03) {
    const n = this.o.frames, a = this.o.shot(n), b = this.S[0], v = Math.max(dist(a.pos, b.pos), dist(a.target, b.target)), A = points?.(n - 1) ?? [], B = points?.(0) ?? [], w = A.length ? Math.max(...A.map((p, i) => dist(p, B[i]))) : 0;
    this.say(`the loop closes: camera <= ${camMax * 100} cm, things <= ${pointMax * 100} cm`, v <= camMax && w <= pointMax, `${(v * 100).toFixed(1)} cm, ${(w * 100).toFixed(1)} cm (${A.length} points)`); }
  done() { const ok = !this.bad && this.lines > 0; console.log(ok ? "RESULT: PASS" : `RESULT: FAIL (${this.bad})`); return ok; }
}
