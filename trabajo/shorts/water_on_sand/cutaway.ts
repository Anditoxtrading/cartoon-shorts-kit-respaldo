// water_on_sand · PLACE D: THE CUTAWAY OF THE SAND (rows 12-15). Built once; update(F) places every grain as a pure function of the frame.
// A slice of grains seen from the side (front face at z = 0; the deep sand below is a painted cross-section), a sledge runner on top,
// a warm painted background. Dry (f1150-1300): grains hop loose, the runner tugs and plows them into a WALL. Wet (f1301-1488): drops
// darken the grains, water bridges glue them, the surface flattens into a road and the runner glides on top; the pull arrow halves.
// Comments inside code lines are /* */ only.
import * as THREE from "three";
import { inkOutline } from "../../kit/ink";
import { mt, COL } from "./props";
import { CUT, GRAIN_R as R, GRAIN_DY as DY, CUT_TOP as TOP, TUGS, RUNNER_X0, runnerFront } from "./layout";

const DZ = 1.732 * R, SURF = TOP + R, X0 = -2.9, NX = 58, NZ = 28;
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const c01 = (t: number) => Math.min(1, Math.max(0, t));
const ss = (t: number) => { const u = c01(t); return u * u * (3 - 2 * u); };
const G = 0.006;                                                   /* gravity, m/f² (stylised, slower than real) */

type Grain = { p: THREE.Vector3; j: number; k: number; col: THREE.Color; wet: THREE.Color; s: THREE.Vector3; q: THREE.Quaternion;
  bump: number; hop: number; hopH: number; band: boolean; under: boolean; slot: number; seed: number };
type Loose = { t: number; x: number; z: number; vx: number; col: THREE.Color; q: THREE.Quaternion; s: number };

/** wetness 0..1 of a grain (wet phase): rings that spread from where each drop lands, plus a slow soak of the whole top */
const DROPS = [{ f: 1303, x: 0.9, z: -0.22 }, { f: 1309, x: 0.68, z: -0.46 }, { f: 1315, x: 1.1, z: -0.56 }, { f: 1320, x: 0.8, z: -0.08 }];
const FALL_H = 0.75, FALL_F = Math.sqrt((2 * FALL_H) / G);
const DEPTH_WET = [0, 0, 0, 0.45, 0.9, 1];
const wetness = (F: number, x: number, z: number, j: number) => {
  if (F < CUT.wet || DEPTH_WET[j] === 0) return 0;
  let w = c01((F - 1345) / 45);
  for (const d of DROPS) { const land = d.f + FALL_F, dist = Math.hypot(x - d.x, z - d.z); w = Math.max(w, c01((F - land - dist / 0.025) / 6)); }
  return w * DEPTH_WET[j]; };

/** the wall's slots in front of the nose (per row of grains): filled in order of i + 0.55 j, so it rises steep against the runner */
const SLOTS = (() => { const s: { dx: number; dy: number; key: number }[] = [];
  for (let j = 0; j < 7; j++) for (let i = 0; i < 12; i++) s.push({ dx: 0.07 + R + 2 * R * i + R * j, dy: (0.6 + j * 0.95) * DY, key: i + 0.55 * j });
  return s.sort((a, b) => a.key - b.key); })();

const paintedBackdrop = () => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#f0c690"); g.addColorStop(0.45, "#df9d5e"); g.addColorStop(0.62, "#c97f45"); g.addColorStop(1, "#6e3c22");
  x.fillStyle = g; x.fillRect(0, 0, 512, 512); const r = rnd(11);
  for (let i = 0; i < 40; i++) { const px = r() * 512, py = 60 + r() * 260, rad = 30 + r() * 70, gr = x.createRadialGradient(px, py, 0, px, py, rad);
    gr.addColorStop(0, r() > 0.5 ? "rgba(255,226,176,0.22)" : "rgba(170,92,48,0.16)"); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

/** the deep sand under the grains: a painted cross-section of packed grains (2 m per tile) */
const deepSandTex = () => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const x = c.getContext("2d")!, r = rnd(5);
  x.fillStyle = "#b8864f"; x.fillRect(0, 0, 512, 512);
  const cols = ["#d9ad6c", "#cf9f5f", "#e3bb7e", "#c08a50", "#d6a868", "#bfae96"];
  for (let i = 0; i < 2300; i++) { const px = r() * 512, py = r() * 512, rad = 8 + r() * 5;
    for (const [ox, oy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { x.beginPath(); x.arc(px + ox, py + oy, rad, 0, Math.PI * 2);
      x.fillStyle = cols[i % cols.length]; x.fill(); x.lineWidth = 1.5; x.strokeStyle = "rgba(90,52,26,0.45)"; x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); return t; };

const arrow = (color: string, ghost = false) => {
  const m = ghost ? new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, depthWrite: false }) : mt(color);
  const g = new THREE.Group(), shaft = new THREE.Mesh(new THREE.BoxGeometry(1, 0.09, 0.03).translate(0.5, 0, 0), m);
  const hs = new THREE.Shape(); hs.moveTo(0, -0.11); hs.lineTo(0.17, 0); hs.lineTo(0, 0.11); hs.closePath();
  const head = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.03, bevelEnabled: false }).translate(0, 0, -0.015), m);
  g.add(shaft, head); if (ghost) g.userData.noInk = true;
  /** tail at (x, y), pointing +x (dir 1) or −x (dir −1), total length L */
  const set = (x: number, y: number, L: number, dir: 1 | -1, scale = 1) => { g.visible = scale > 0.01 && L > 0.05; g.position.set(x, y, 0.12); g.scale.set(dir * scale, scale, scale);
    shaft.scale.x = Math.max(0.01, L - 0.17); head.position.x = L - 0.17; };
  return { g, set };
};

export const buildCutaway = () => {
  const root = new THREE.Group(); root.name = "cutaway";
  // ---- painted background (no light, no fog) and the deep painted cross-section
  const sky = new THREE.Mesh(new THREE.SphereGeometry(14, 32, 16), new THREE.MeshBasicMaterial({ map: paintedBackdrop(), side: THREE.BackSide, fog: false, toneMapped: false }));
  sky.position.set(0, 0.5, 0); sky.userData.noInk = true; root.add(sky);
  const deep = new THREE.Mesh(new THREE.BoxGeometry(14, 4, 3), new THREE.MeshStandardMaterial({ map: deepSandTex(), roughness: 0.95 }));
  deep.position.set(0, -2.0, -1.52); deep.receiveShadow = true; deep.userData.noInk = true; root.add(deep);
  const fill = new THREE.Mesh(new THREE.BoxGeometry(NX * 2 * R + 0.2, R + 3.6 * DY, NZ * DZ), mt("#a87b4a"));
  fill.position.set(X0 + NX * R, (R + 3.6 * DY) / 2, -0.14 - (NZ * DZ) / 2); fill.receiveShadow = true; fill.userData.noInk = true; root.add(fill);

  // ---- the grains (close packing; the front face shows all six layers, the rest only the top two)
  const r = rnd(42), sand = ["#e8c48a", "#d9ad6c", "#f0d4a0", "#c9965a", "#e0b878", "#d4a466", "#f4e6c8", "#b8b0a0"].map((c) => new THREE.Color(c));
  const grains: Grain[] = [];
  for (let j = 0; j < 6; j++) for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) {
    if (k > 1 && j < 4) continue;
    const p = new THREE.Vector3(X0 + 2 * R * i + R * ((k + j) % 2) + (r() - 0.5) * 0.24 * R, R + j * DY + (r() - 0.5) * 0.12 * R, -R - k * DZ + (r() - 0.5) * 0.24 * R);
    const col = sand[Math.floor(r() * (r() < 0.06 ? sand.length : sand.length - 2))].clone().offsetHSL(0, 0, (r() - 0.5) * 0.06);
    const wet = col.clone().multiplyScalar(0.56).lerp(new THREE.Color("#5f4636"), 0.25);
    const band = j >= 4 && k <= 5;
    grains.push({ p, j, k, col, wet, s: new THREE.Vector3(0.85 + r() * 0.3, 0.8 + r() * 0.3, 0.85 + r() * 0.3), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)),
      bump: j === 5 ? (r() - 0.35) * 0.5 * R : 0, hop: j === 5 || (k <= 1 && j === 4) ? (r() < 0.45 ? 1153 + r() * 58 : -1) : -1, hopH: (0.6 + r() * 0.8) * R,
      band, under: band && p.x < RUNNER_X0.dry - 0.02, slot: -1, seed: r() * 100 });
  }
  // the plowed grains of each row go to the wall's slots in the order the nose meets them
  for (let k = 0; k <= 5; k++) grains.filter((g) => g.k === k && g.band && !g.under).sort((a, b) => a.p.x - b.p.x || b.j - a.j).forEach((g, n) => { g.slot = n < SLOTS.length ? n : -1; });
  // loose grains that fall in and bounce (row 12, "granos sueltos")
  const loose: Loose[] = []; for (let n = 0; n < 34; n++) loose.push({ t: 1150 + r() * 50, x: 0.35 + r() * 0.6, z: -0.03 - r() * 0.35, vx: (r() - 0.5) * 0.012,
    col: sand[Math.floor(r() * 6)].clone(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)), s: 0.85 + r() * 0.3 });

  const gMat = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0, flatShading: true });
  const N = grains.length + loose.length, gMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(R, 1), gMat, N);
  gMesh.castShadow = true; gMesh.receiveShadow = true; gMesh.frustumCulled = false; root.add(gMesh);
  for (let i = 0; i < N; i++) gMesh.setColorAt(i, new THREE.Color("#fff"));

  // ---- water bridges between wet neighbours (a waisted tube along Y, centre to centre)
  const bridgeGeo = new THREE.LatheGeometry(Array.from({ length: 9 }, (_, n) => { const u = n / 8 - 0.5; return new THREE.Vector2(R * (0.34 + 1.9 * u * u), u); }), 10);
  const waterMat = new THREE.MeshStandardMaterial({ color: "#bfe4ff", emissive: new THREE.Color("#6fb6f0"), emissiveIntensity: 0.4, roughness: 0.08, transparent: true, opacity: 0.86 });
  const pairs: { a: number; b: number; t: number }[] = [];
  { const cell = new Map<string, number[]>(), key = (x: number, y: number, z: number) => `${Math.floor(x / (2.3 * R))},${Math.floor(y / (2.3 * R))},${Math.floor(z / (2.3 * R))}`;
    grains.forEach((g, i) => { if (g.j < 3 || g.k > 12 || g.p.x < -2.4 || g.p.x > 2.6) return; const kk = key(g.p.x, g.p.y, g.p.z); (cell.get(kk) ?? cell.set(kk, []).get(kk)!).push(i); });
    grains.forEach((g, i) => { if (g.j < 3 || g.k > 12 || g.p.x < -2.4 || g.p.x > 2.6) return; const cx = Math.floor(g.p.x / (2.3 * R)), cy = Math.floor(g.p.y / (2.3 * R)), cz = Math.floor(g.p.z / (2.3 * R));
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (const o of cell.get(`${cx + a},${cy + b},${cz + c}`) ?? []) {
        if (o <= i) continue; const h = grains[o]; if (g.p.distanceTo(h.p) > 2.3 * R) continue; if (g.j === 3 && h.j === 3) continue; if (g.k > 1 && (g.j < 5 || h.j < 5)) continue;
        // first frame both are wet enough, plus a little scatter: the bridges appear one by one (pega, f1326)
        let t = 9999; for (let F = CUT.wet; F < CUT.f1; F++) if (Math.min(wetness(F, g.p.x, g.p.z, g.j), wetness(F, h.p.x, h.p.z, h.j)) > 0.62) { t = F; break; }
        if (t < 9999) pairs.push({ a: i, b: o, t: t + 1 + r() * 6 }); } }); }
  const bMesh = new THREE.InstancedMesh(bridgeGeo, waterMat, Math.max(1, pairs.length)); bMesh.frustumCulled = false; bMesh.userData.noInk = true; root.add(bMesh);

  // ---- the water film of the road (rows 14-15) and the drops with their splash rings
  const film = new THREE.Mesh(new THREE.PlaneGeometry(NX * 2 * R, NZ * DZ), new THREE.MeshStandardMaterial({ color: "#7c5b44", roughness: 0.03, transparent: true, opacity: 0, depthWrite: false }));
  film.rotation.x = -Math.PI / 2; film.position.set(X0 + NX * R, TOP + 0.85 * R, -(NZ * DZ) / 2); film.userData.noInk = true; root.add(film);
  const drops = DROPS.map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), waterMat); d.scale.set(1, 1.35, 1); d.userData.noInk = true; root.add(d);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.6, 1, 32), new THREE.MeshBasicMaterial({ color: "#d8f0ff", transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.userData.noInk = true; root.add(ring); return { d, ring }; });

  // ---- the runner (side profile extruded across), two cross-beams and the stone base of the statue above; the tow rope
  const runner = new THREE.Group(); root.add(runner);
  const prof = new THREE.Shape(); prof.moveTo(-2.1, 0); prof.lineTo(-0.2, 0); prof.quadraticCurveTo(0.1, 0, 0.14, 0.34); prof.lineTo(0.04, 0.4); prof.quadraticCurveTo(-0.02, 0.3, -0.2, 0.3); prof.lineTo(-2.1, 0.3); prof.closePath();
  const rm = new THREE.Mesh(new THREE.ExtrudeGeometry(prof, { depth: 0.42, bevelEnabled: false, curveSegments: 10 }), mt(COL.wood)); rm.position.z = -0.46; runner.add(rm);
  for (const bx of [-0.55, -1.65]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 1.5), mt(COL.woodDark)); b.position.set(bx, 0.41, -0.8); runner.add(b); }
  const stone = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.5, 1.6), mt("#d9a868")); stone.position.set(-1.25, 0.77, -0.95); runner.add(stone);
  const band = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.07, 1.62), mt(COL.lapis)); band.position.set(-1.25, 0.9, -0.95); runner.add(band);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 3.6, 10).rotateZ(-Math.PI / 2).translate(1.8, 0, 0), mt(COL.rope)); rope.position.set(0.08, 0.24, -0.25); rope.rotation.z = 0.85; runner.add(rope);   /* it rises to the men's hands, out of the macro shots */
  runner.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
  const pull = arrow("#ffd23a"), resist = arrow(COL.red), ghost = arrow("#ffffff", true); root.add(pull.g, resist.g, ghost.g);

  inkOutline(root, { width: 0.012, min: 1.0, max: 2.2 });

  const M = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), C = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
  const pos: THREE.Vector3[] = grains.map(() => new THREE.Vector3());

  const update = (F: number) => {
    const wet = F >= CUT.wet, xf = runnerFront(F);
    /* how hard the runner was just jolted (decays over 8 f after each tug ends) */
    const jolt = wet ? 0 : TUGS.reduce((a, t) => a + Math.max(0, 1 - Math.abs(F - t - 6) / 8) * (F >= t + 2 ? 1 : 0), 0);
    const flat = 1 - ss((F - 1360) / 32);
    grains.forEach((g, i) => {
      let x = g.p.x, y = g.p.y + g.bump * (wet ? flat : 1), z = g.p.z, hidden = false;
      if (!wet) {
        if (g.hop > 0) { const u = (F - g.hop) / 8; if (u > 0 && u < 1) { y += g.hopH * 4 * u * (1 - u); x += 0.25 * R * Math.sin(g.seed) * u; } }
        if (g.under) hidden = true;
        else if (g.band) { const s = c01((xf - (g.p.x - 1.5 * R)) / (2 * R));
          if (s > 0) { if (g.slot < 0) hidden = true; else { const sl = SLOTS[g.slot], e = ss(s), sx = xf + sl.dx + 0.12 * R * Math.sin(g.seed * 3), sy = TOP + sl.dy + 0.1 * R * Math.cos(g.seed * 5);
            x = x + (sx - x) * e + 0.15 * R * jolt * Math.sin(F * 2.3 + g.seed); y = y + (sy - y) * e + 1.2 * R * Math.sin(Math.PI * s); } } }
      }
      pos[i].set(x, y, z);
      M.compose(V.set(x, y, z), g.q, S.copy(g.s).multiplyScalar(hidden ? 0 : 1)); gMesh.setMatrixAt(i, M);
      gMesh.setColorAt(i, C.copy(g.col).lerp(g.wet, wetness(F, g.p.x, g.p.z, g.j)));
    });
    // loose grains: fall, bounce twice and roll to rest on the surface (dry only)
    loose.forEach((l, n) => { const i = grains.length + n; let y = SURF + FALL_H * 0.8, vy = 0, x = l.x, vx = l.vx, rest = SURF + 0.55 * R;
      const steps = Math.floor(F - l.t); for (let s = 0; s < steps; s++) { vy -= G; y += vy; x += vx; if (y < rest) { y = rest; vy = -vy * 0.45; vx *= 0.6; if (Math.abs(vy) < 0.004) vy = 0; } }
      const on = !wet && F >= l.t; M.compose(V.set(x, y, l.z), Q.copy(l.q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -x * 12)), S.setScalar(on ? l.s : 0));
      gMesh.setMatrixAt(i, M); gMesh.setColorAt(i, l.col); });
    gMesh.instanceMatrix.needsUpdate = true; if (gMesh.instanceColor) gMesh.instanceColor.needsUpdate = true;
    gMat.roughness = wet ? 0.5 : 0.78;

    // bridges
    pairs.forEach((b, n) => { const k = wet ? ss((F - b.t) / 4) : 0, A = pos[b.a], B = pos[b.b], d = A.distanceTo(B);
      V.subVectors(B, A).normalize(); Q.setFromUnitVectors(UP, V); M.compose(V.addVectors(A, B).multiplyScalar(0.5), Q, S.set(k, k > 0 ? d : 0, k)); bMesh.setMatrixAt(n, M); });
    bMesh.count = pairs.length; bMesh.instanceMatrix.needsUpdate = true;
    (film.material as THREE.MeshStandardMaterial).opacity = wet ? 0.6 * ss((F - 1360) / 30) : 0;
    drops.forEach(({ d, ring }, n) => { const D = DROPS[n], t = F - D.f; d.visible = wet && t >= 0 && t < FALL_F; d.position.set(D.x, SURF + FALL_H - 0.5 * G * t * t, D.z);
      const u = (t - FALL_F) / 14; ring.visible = wet && u > 0 && u < 1; ring.position.set(D.x, SURF + 0.01, D.z); ring.scale.setScalar(0.04 + 0.22 * u); (ring.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - u); });

    // runner: dry, it digs into the top two layers and jolts on every tug; wet, it rides ON the road
    runner.position.set(xf, wet ? SURF - 0.005 : R + 3 * DY + R - 0.01 + 0.006 * jolt * Math.sin(F * 1.9), 0); runner.rotation.z = wet ? 0 : 0.012 * jolt * Math.sin(F * 1.3);
    // arrows: the pull (yellow) swells on each tug; the wall pushes back (red, from "muro"); wet, the pull halves on "mitad" (ghost = the old length)
    const tugPulse = wet ? 0 : TUGS.reduce((a, t) => a + Math.max(0, 1 - Math.abs(F - t - 3) / 4), 0), ay = SURF + 0.62;
    if (!wet) { pull.set(xf + 0.25, ay, 0.78 + 0.12 * tugPulse, 1, ss((F - 1216) / 4)); resist.set(xf + 1.3, SURF + 0.12, 0.42 + 0.06 * tugPulse, -1, ss((F - 1262) / 4)); ghost.set(0, 0, 0, 1, 0); }
    else { const half = ss((F - 1451) / 4); pull.set(xf + 0.25, ay, 0.78 * (1 - 0.5 * half), 1, ss((F - 1402) / 4)); resist.set(0, 0, 0, 1, 0); ghost.set(xf + 0.25, ay, 0.78, 1, half > 0.01 ? 1 : 0); }
  };
  return { root, update };
};
