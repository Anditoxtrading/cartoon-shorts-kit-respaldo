import * as THREE from "three";

/** RULES.md R1: every character is seen standing IN the world.
 *  1. the kit's contact blob is lifted 3 cm (world) above the floor it stands on, with polygon offset, so it never
 *     flickers nor hides under mud or paving;
 *  2. every opaque piece of the card casts a real shadow-map shadow (the silhouette falls on the floor/wall);
 *     transparent planes (the painted face, smoke) do not, or they would cast a rectangle.
 *  Returns the blobs so checks.ts can measure them. */
export function grounded(ch: THREE.Object3D, worldScale: number, lift = 0.03): THREE.Mesh[] {
  const blobs: THREE.Mesh[] = [];
  ch.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const mt = m.material as THREE.MeshBasicMaterial;
    const isBlob = m.parent === ch && mt.transparent && mt.depthWrite === false && m.renderOrder <= 0 && Math.abs(m.position.y) < 0.02 && (m.geometry as THREE.BufferGeometry).type === "PlaneGeometry";
    if (isBlob) {
      m.position.y += lift / worldScale; mt.polygonOffset = true; mt.polygonOffsetFactor = -2; mt.polygonOffsetUnits = -4;
      m.castShadow = false; m.receiveShadow = false; m.userData.blob = true; blobs.push(m); return;
    }
    m.castShadow = !mt.transparent; m.receiveShadow = false;
  });
  return blobs;
}

/** shadow strength per light mode: darker by day (hard sun), a little softer at night (torches + moon) */
export const SHADOW = {
  night: { color: "#0c1020", strength: 0.62, length: 1.0 },
  dawn: { color: "#2a1830", strength: 0.6, length: 1.7 },
  day: { color: "#2a1c14", strength: 0.66, length: 1.0 },
} as const;
