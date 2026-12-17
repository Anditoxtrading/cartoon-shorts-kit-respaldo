// El agua del Ganges · PROBE: where each actor and prop lands on screen (x, y in -1..1, distance) at given frames. node only.
import * as THREE from "three";
import { cast } from "./actuacion";
import { view } from "./camara";
const frames = process.argv.slice(2).flatMap((x) => { const [a, b = a, h = 1] = x.split(":").map(Number); return Array.from({ length: Math.floor((b - a) / h) + 1 }, (_, i) => a + h * i); });
const cam = new THREE.PerspectiveCamera(60, 9 / 16, 0.05, 4000);
for (const f of frames) {
  const v = view(f); cam.position.set(v[0], v[1], v[2]); cam.fov = v[6]; cam.updateProjectionMatrix(); cam.lookAt(v[3], v[4], v[5]); cam.updateMatrixWorld();
  const C = cast(f), out: string[] = [];
  const pr = (n: string, p: number[]) => { const q = new THREE.Vector3(p[0], p[1], p[2]), d = q.distanceTo(cam.position); q.project(cam); out.push(`${n}(${q.x.toFixed(2)},${q.y.toFixed(2)} ${d.toFixed(1)}m)`); };
  for (const a of C.actors) pr(a.key, [a.at[0], a.at[1] + a.S * 1.9, a.at[2]]);
  for (const [k, j] of Object.entries(C.st.jars)) pr("JAR" + k, [j.pos[0], j.pos[1] + 1.0, j.pos[2]]);
  if (C.st.cup) pr("CUP", C.st.cup.pos);
  console.log(f, C.st.place, out.join(" "));
}
if (process.env.CUP) for (const f of frames) { const c = cast(f).st.cup; console.log("cup", f, c?.pos.map((x) => x.toFixed(3)).join(","), view(f).slice(0, 3).map((x) => x.toFixed(2)).join(",")); }
if (process.env.LADLE) for (const f of frames) { const s = cast(f).st; console.log("ladle", f, JSON.stringify(s.ladle), JSON.stringify(s.pours)); }
