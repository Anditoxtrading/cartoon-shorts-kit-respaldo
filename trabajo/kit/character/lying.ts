// KIT · CHARACTER · LYING: a card that falls like a plank and still shows its face. Unit D (one head width), like the rest of the character.
// The trap: the card is DRAWN towards the lens and then turned on the ground, so the face turns away with it (eyes on the edge of the head, or none).
// The cure: draw the card for a lens turned back by the same angle (`lyingLens`), then turn the finished group (`layDown`).
//   const eye = lyingLens(camD, feet, tip, slide);  const g = buildCharacter(pose, style, { ...env, cam: eye });  layDown(group, feet, tip, slide);
import * as THREE from "three";
import type { V3 } from "./skeleton";
/** lens (D) to draw with. tip = turn round the feet in the picture plane (rad); slide = how far the whole body moves (D) */
export const lyingLens = (cam: V3, feet: V3, tip: number, slide: V3 = [0, 0, 0]): V3 => {
  const v = new THREE.Vector3(...feet), c = new THREE.Vector3(...cam).sub(new THREE.Vector3(...slide)).sub(v).applyAxisAngle(new THREE.Vector3(0, 0, 1), -tip).add(v); return [c.x, c.y, c.z]; };
/** turns the finished group (body AND hat together) round the feet. Use `slide` to rest it on the ground and away from kerbs and walls */
export const layDown = (group: THREE.Object3D, feet: V3, tip: number, slide: V3 = [0, 0, 0]) => {
  const v = new THREE.Vector3(...feet), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), tip);
  group.quaternion.copy(q); group.position.copy(v).sub(v.clone().applyQuaternion(q)).add(new THREE.Vector3(...slide)); };
