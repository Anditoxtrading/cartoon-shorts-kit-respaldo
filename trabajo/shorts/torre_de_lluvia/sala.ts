// La lluvia que nadie le pagó · THE COUNCIL ROOM (place E): wood panelling, a long table with green baize, three green
// banker's lamps, a ceiling fan, a window to the hills (sunny or streaming with rain), the flag, papers, pen and inkwell,
// the $10,000 contract and, at the end, the LAWSUIT and its stamp. Origin = ROOM (x, 0, z); the table runs along x,
// the council sits behind it (−z) facing the camera side (+z). Real textures, no ink on the room; ink only on what the cast touches.
import * as THREE from "three";
import { real } from "../../kit/real_materials";
import { inkOutline } from "../../kit/ink";
import { ROOM } from "./layout";
import { sign } from "./carteles";

export const TABLE = { z: -1.2, w: 5.2, d: 1.25, h: 0.78 };
export const SEATS: [number, number][] = [[-1.7, -2.0], [0, -2.05], [1.7, -2.0]]; // navy, chairman, clerk (room coords x, z)
export const HERO_SPOT: [number, number] = [-1.6, 0.55];

const paper = (lines: { t: string; size: number; color?: string; y: number; font?: string }[], w: number, h: number, stamp?: string) => {
  const c = document.createElement("canvas"), S = 1024; c.width = S; c.height = Math.round((S * h) / w); const x = c.getContext("2d")!;
  x.fillStyle = "#f3ead6"; x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(120,90,50,${0.02 + 0.03 * Math.random()})`; x.fillRect(Math.random() * S, Math.random() * c.height, 2 + 6 * Math.random(), 1 + 3 * Math.random()); }
  x.strokeStyle = "rgba(80,60,40,.5)"; x.lineWidth = 6; x.strokeRect(30, 30, S - 60, c.height - 60);
  x.textAlign = "center";
  for (const l of lines) { x.fillStyle = l.color ?? "#2a2018"; x.font = `${l.font ?? "bold"} ${l.size * S}px Georgia, serif`; x.fillText(l.t, S / 2, l.y * c.height); }
  for (let k = 0; k < 9; k++) { const y = (0.62 + k * 0.035) * c.height; x.fillStyle = "rgba(60,45,30,.35)"; x.fillRect(110, y, S - 220 - (k % 3) * 80, 6); }
  x.strokeStyle = "#2a2018"; x.lineWidth = 3; x.beginPath(); x.moveTo(S * 0.58, c.height * 0.94); x.lineTo(S * 0.9, c.height * 0.94); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), m); mesh.castShadow = false; mesh.receiveShadow = true;
  if (stamp) { // the red stamp mark, hidden until it lands
    const sc = document.createElement("canvas"); sc.width = 512; sc.height = 256; const s = sc.getContext("2d")!;
    s.strokeStyle = "#c0262b"; s.lineWidth = 22; s.strokeRect(20, 20, 472, 216); s.fillStyle = "#c0262b"; s.font = "bold 150px Arial Black, Arial"; s.textAlign = "center"; s.fillText(stamp, 256, 185);
    s.globalCompositeOperation = "destination-out"; for (let i = 0; i < 400; i++) s.fillRect(Math.random() * 512, Math.random() * 256, 4 + 8 * Math.random(), 2 + 4 * Math.random());
    const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.62, w * 0.31).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: st, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }));
    mark.position.set(0, 0.002, h * 0.12); mark.rotation.y = 0.12; mark.name = "mark"; mesh.add(mark); }
  return mesh;
};

export const room = () => {
  const root = new THREE.Group(); root.name = "room"; root.position.set(ROOM.x, 0, ROOM.z);
  const W = 10, Dp = 8, H = 3.6;
  const floor = real("floor", { metres: 1.6, stain: 0.3, tint: "#c89a6a" }), panel = real("plank", { metres: 1.1, stain: 0.25, tint: "#9a6440" });
  const plaster = real("plaster", { metres: 2, stain: 0.35, tint: "#efe0c2" }), wood = real("wood", { metres: 1.2, own: true, stain: 0.3, tint: "#8a5636" });
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; root.add(b); return b; };
  box(W, 0.1, Dp, floor, 0, -0.05, 0);
  box(W, 0.1, Dp, plaster, 0, H + 0.05, 0);
  // walls: panelled to 1.25 m, plaster above, a cornice and a skirting; the back wall has the window
  const wall = (len: number, x: number, z: number, ry: number, hole?: [number, number, number, number]) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g);
    const seg = (x0: number, x1: number, y0: number, y1: number, m: THREE.Material, t = 0.12) => { if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return; const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, t), m); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); b.receiveShadow = b.castShadow = true; g.add(b); };
    const [hx0, hx1, hy0, hy1] = hole ?? [0, 0, 0, 0];
    for (const [y0, y1, m] of [[0, 1.25, panel], [1.25, H, plaster]] as [number, number, THREE.Material][]) {
      if (hole && hy1 > y0 && hy0 < y1) { seg(-len / 2, hx0, y0, y1, m); seg(hx1, len / 2, y0, y1, m); seg(hx0, hx1, y0, Math.max(y0, hy0), m); seg(hx0, hx1, Math.min(y1, hy1), y1, m); }
      else seg(-len / 2, len / 2, y0, y1, m); }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.06), wood); rail.position.set(0, 1.27, 0.08); g.add(rail);
    const cor = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 0.14), wood); cor.position.set(0, H - 0.08, 0.08); g.add(cor);
    const sk = new THREE.Mesh(new THREE.BoxGeometry(len, 0.14, 0.04), wood); sk.position.set(0, 0.07, 0.08); g.add(sk);
    // vertical panel stiles below the rail
    for (let u = -len / 2 + 0.6; u < len / 2; u += 0.9) { if (hole && u > hx0 - 0.1 && u < hx1 + 0.1 && hy0 < 1.25) continue; const st = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.03), wood); st.position.set(u, 0.68, 0.075); g.add(st); }
    return g; };
  const back = wall(W, 0, -Dp / 2, 0, [-0.85, 0.85, 1.0, 2.9]);
  wall(W, 0, Dp / 2, Math.PI, [-0.6, 0.6, 0, 2.3]);
  wall(Dp, -W / 2, 0, Math.PI / 2); wall(Dp, W / 2, 0, -Math.PI / 2, [-1.6, -0.2, 1.0, 2.8]);
  // the window: a frame, mullions and a painted view whose sky and rain the film sets
  const winU = { uStorm: { value: 0 }, uT: { value: 0 }, uRain: { value: 0 }, uFlash: { value: 0 } };
  const view = new THREE.ShaderMaterial({ uniforms: winU, vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: `varying vec2 vU; uniform float uStorm, uT, uRain, uFlash;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec2 u = vU;
        vec3 sky = mix(vec3(0.78, 0.86, 0.95), vec3(0.46, 0.66, 0.9), u.y); sky = mix(sky, mix(vec3(0.36, 0.42, 0.5), vec3(0.24, 0.29, 0.37), u.y), uStorm);
        float hill = 0.32 + 0.07 * sin(u.x * 5.0 + 1.0) + 0.04 * sin(u.x * 13.0); vec3 land = mix(vec3(0.76, 0.62, 0.38), vec3(0.42, 0.44, 0.33), 0.35); land = mix(land, land * 0.5, uStorm);
        vec3 c = u.y < hill ? land * (0.8 + 0.2 * u.y / hill) : sky;
        float st = step(0.985, h(vec2(floor(u.x * 90.0), floor(u.y * 6.0 + uT * 0.5 + h(vec2(floor(u.x * 90.0), 1.0)) * 7.0)))) * uRain;
        c = mix(c, vec3(0.85, 0.9, 0.95), st * 0.6) + uFlash * 0.6;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.9), view); glass.position.set(0, 1.95, -Dp / 2 - 0.03); root.add(glass);
  const fr = (w: number, h: number, x: number, y: number) => box(w, h, 0.1, wood, x, y, -Dp / 2 + 0.06);
  fr(1.9, 0.1, 0, 1.0); fr(1.9, 0.1, 0, 2.9); fr(0.1, 2.0, -0.9, 1.95); fr(0.1, 2.0, 0.9, 1.95); fr(0.05, 1.9, 0, 1.95); fr(1.7, 0.05, 0, 1.95);
  const sill = box(2.1, 0.06, 0.28, wood, 0, 0.98, -Dp / 2 + 0.16); void sill;
  // the plaque over the window
  const plaque = sign(["CITY COUNCIL"], 1.9, 0.34, "#2b1d14", "#e9c46a"); plaque.position.set(0, 3.2, -Dp / 2 + 0.09); root.add(plaque);
  // portraits of old mayors: dark frames with a lighter oval
  for (const x of [-3.2, 3.2]) { const f = box(0.9, 1.1, 0.06, wood, x, 2.2, -Dp / 2 + 0.1); void f;
    const c = document.createElement("canvas"); c.width = 128; c.height = 160; const g = c.getContext("2d")!; g.fillStyle = "#3a2c22"; g.fillRect(0, 0, 128, 160); g.fillStyle = "#6b5440"; g.beginPath(); g.ellipse(64, 80, 40, 56, 0, 0, 7); g.fill(); g.fillStyle = "#2a1f18"; g.fillRect(34, 110, 60, 50);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.92), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); p.position.set(x, 2.2, -Dp / 2 + 0.135); root.add(p); }
  // the flag in the corner (1916: 48 stars), hanging from a pole
  { const c = document.createElement("canvas"); c.width = 380; c.height = 200; const g = c.getContext("2d")!;
    for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4efe6" : "#b8333a"; g.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); }
    g.fillStyle = "#2c3a6b"; g.fillRect(0, 0, 152, 108); g.fillStyle = "#f4efe6"; for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(12 + k * 18, 11 + r * 17, 3.4, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const fg = new THREE.PlaneGeometry(1.15, 0.62, 16, 8); const p = fg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 0.575) / 1.15; p.setZ(i, 0.05 * Math.sin(u * 9) * u); p.setY(i, p.getY(i) - 0.18 * u * u); } fg.computeVertexNormals();
    const flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); flag.position.set(3.9, 2.45, -3.3); flag.rotation.y = -0.6; root.add(flag);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.9, 8), wood); pole.position.set(3.38, 1.45, -3.0); root.add(pole); }
  // the table: green baize top, a wooden apron and turned legs
  const baizeT = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; g.fillStyle = "#2f6448"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5000; i++) { const v = Math.random(); g.fillStyle = `rgba(${v > 0.5 ? "90,140,100" : "20,50,34"},0.25)`; g.fillRect(Math.random() * 256, Math.random() * 256, 1, 1); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 2); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const T = TABLE;
  box(T.w + 0.12, 0.06, T.d + 0.12, wood, 0, T.h - 0.03, T.z);
  const top = new THREE.Mesh(new THREE.BoxGeometry(T.w - 0.2, 0.012, T.d - 0.2), new THREE.MeshStandardMaterial({ map: baizeT, roughness: 0.95 })); top.position.set(0, T.h + 0.006, T.z); top.receiveShadow = true; root.add(top);
  box(T.w, 0.2, 0.05, wood, 0, T.h - 0.16, T.z + T.d / 2 - 0.04); // front apron hides the legs of the seated council
  const front = box(T.w - 0.1, T.h - 0.1, 0.04, wood, 0, (T.h - 0.1) / 2, T.z + T.d / 2 - 0.06); front.name = "modesty"; // a modesty panel: the council's legs are not drawn under the table
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.09, T.h - 0.06, 0.09, wood, sx * (T.w / 2 - 0.12), (T.h - 0.06) / 2, T.z + sz * (T.d / 2 - 0.12));
  // chairs behind the table: high backs
  for (const [x, z] of SEATS) { box(0.5, 0.06, 0.48, wood, x, 0.47, z - 0.05); box(0.5, 1.0, 0.06, wood, x, 1.0, z - 0.3); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.05, 0.47, 0.05, wood, x + sx * 0.21, 0.235, z - 0.05 + sz * 0.19); }
  // three banker's lamps with green glass shades and warm light
  const brass = new THREE.MeshStandardMaterial({ color: "#c9a24a", roughness: 0.3, metalness: 0.8 }), shadeM = new THREE.MeshStandardMaterial({ color: "#1f7a4a", emissive: "#2f9a5a", emissiveIntensity: 0.35, roughness: 0.2 });
  const lamps: THREE.PointLight[] = [];
  for (const x of [-2.3, 0.85, 2.3]) { const g = new THREE.Group(); g.position.set(x, T.h, T.z - 0.32); root.add(g);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 20), brass); b.position.y = 0.02; g.add(b);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), brass); s.position.y = 0.2; g.add(s);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.4, 20, 1, true, 0, Math.PI), shadeM); sh.rotation.z = Math.PI / 2; sh.rotation.y = Math.PI / 2; sh.position.set(0, 0.4, 0.04); sh.material.side = THREE.DoubleSide; g.add(sh);
    const L = new THREE.PointLight("#ffcf8a", 3.2, 5, 1.6); L.position.set(0, 0.32, 0.12); g.add(L); lamps.push(L); }
  // a warm ceiling light and the fan
  const ceil = new THREE.PointLight("#ffd9a8", 9, 12, 1.4); ceil.position.set(0, H - 0.5, 0.5); root.add(ceil);
  const fan = new THREE.Group(); fan.position.set(0, H - 0.55, 0.3); root.add(fan);
  { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), brass); rod.position.y = 0.3; fan.add(rod);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.14, 16), brass); fan.add(hub);
    for (let k = 0; k < 4; k++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.015, 0.16), wood); bl.position.set(Math.cos((k * Math.PI) / 2) * 0.48, 0, Math.sin((k * Math.PI) / 2) * 0.48); bl.rotation.y = -(k * Math.PI) / 2; bl.rotation.x = 0.12; fan.add(bl); } }
  // things on the table: papers, the inkwell and pen, a gavel
  for (const [x, z, r] of [[-1.9, -0.95, 0.2], [-1.4, -1.05, -0.15], [1.5, -0.95, 0.3], [2.0, -1.1, -0.1]]) { const p = paper([{ t: "MINUTES", size: 0.1, y: 0.16 }], 0.3, 0.4); p.position.set(x, T.h + 0.014, T.z + z + 1.2); p.rotation.y = r; root.add(p); }
  const ink = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.07, 16), new THREE.MeshStandardMaterial({ color: "#1b2433", roughness: 0.1, metalness: 0.3 })); ink.position.set(0.55, T.h + 0.04, T.z - 0.05); root.add(ink);
  const pen = new THREE.Group(); { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.004, 0.2, 8), new THREE.MeshStandardMaterial({ color: "#2a1a12", roughness: 0.4 })); q.position.y = 0.1; pen.add(q); const nib = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.03, 8), brass); nib.rotation.x = Math.PI; nib.position.y = -0.012; pen.add(nib); }
  pen.name = "pen"; root.add(pen); inkOutline(pen, { width: 0.004, min: 1.2, max: 3 });
  const gavel = new THREE.Group(); { const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 14), wood); hd.rotation.z = Math.PI / 2; gavel.add(hd); const hn = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.26, 8), wood); hn.position.set(0, 0, 0.13); hn.rotation.x = Math.PI / 2; gavel.add(hn); }
  gavel.position.set(-0.75, T.h + 0.045, T.z - 0.25); gavel.rotation.y = 0.4; root.add(gavel);
  // the contract and the lawsuit (moved by the film)
  const contract = paper([{ t: "CONTRACT", size: 0.12, y: 0.13 }, { t: "RAIN for the city reservoir", size: 0.055, y: 0.22, font: "italic" }, { t: "$10,000", size: 0.21, y: 0.43, color: "#1f4d2e" }, { t: "if the reservoir overflows", size: 0.055, y: 0.53, font: "italic" }], 0.32, 0.44);
  contract.name = "contract"; root.add(contract);
  const lawsuit = paper([{ t: "LAWSUIT", size: 0.16, y: 0.15, color: "#5a1414" }, { t: "THE CITY v. THE RAINMAKER", size: 0.055, y: 0.24 }, { t: "for damages by the rain", size: 0.05, y: 0.31, font: "italic" }], 0.32, 0.44, "SUED");
  lawsuit.name = "lawsuit"; root.add(lawsuit);
  const stamp = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.09), wood); stamp.add(b); const r = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.015, 0.08), new THREE.MeshStandardMaterial({ color: "#7a1a1c", roughness: 0.7 })); r.position.y = -0.03; stamp.add(r); const k = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), wood); k.position.y = 0.11; stamp.add(k); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.08, 10), wood); s.position.y = 0.06; stamp.add(s); }
  stamp.name = "stamp"; root.add(stamp); inkOutline(stamp, { width: 0.004, min: 1.2, max: 3 });
  return { root, winU, fan, contract, lawsuit, stamp, pen, lamps, glass };
};
/** a room point (x, y, z in room coords) in world space */
export const R = (x: number, y: number, z: number) => new THREE.Vector3(ROOM.x + x, y, ROOM.z + z);
