// La lluvia que nadie le pagó · SIGNS of the world (English, bold, emissive so the light does not wash them out).
import * as THREE from "three";

export const signTex = (lines: string[], bg: string, fg: string, w = 512, h = 256, border = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d")!;
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  if (border) { x.strokeStyle = fg; x.lineWidth = h * 0.05; x.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); }
  x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle";
  const fs = Math.min((h * 0.7) / lines.length, (w * 0.84) / Math.max(...lines.map((l) => l.length)) * 1.7);
  x.font = `900 ${fs}px "Arial Black", Impact, sans-serif`;
  lines.forEach((l, i) => x.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.08));
  // a little wear
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(80,60,40,${0.04 + 0.06 * Math.random()})`; x.fillRect(Math.random() * w, Math.random() * h, 2 + 10 * Math.random(), 1 + 3 * Math.random()); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

/** a painted board on two stubs; the front faces +z of the group */
export const sign = (lines: string[], w: number, h: number, bg: string, fg: string) => {
  const g = new THREE.Group();
  const t = signTex(lines, bg, fg, 512, Math.round(512 * h / w));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.8 }));
  face.position.z = 0.031; g.add(face);
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.06), new THREE.MeshStandardMaterial({ color: "#5a4030", roughness: 0.9 })); back.castShadow = true; g.add(back);
  return g;
};
