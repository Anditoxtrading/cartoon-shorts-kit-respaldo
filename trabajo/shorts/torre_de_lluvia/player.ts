// La lluvia que nadie le pagó · the page that draws frames and posts them to run.cjs (from pueblo/player.ts).
// Frames ≥ 9000 are the set stills (fija.ts); the rest is the film. Fades: a still of the outgoing frame dissolves into the new shot.
import * as T from "three";
import { film } from "./film";
import { film as stills } from "./fija";
import { SHOTS, LOOP0 } from "./pistas";
const cfg = (window as any).cfg;
const send = (key: string | number, v: any) => fetch("/" + cfg.token + "/" + key, { method: "POST", body: v });
/** [first frame, length, still frame] */
const FADES: [number, number, number][] = [...SHOTS.filter((s) => s[2] === "fade").map((s) => [s[0], 6, s[0] - 1] as [number, number, number])]; // the loop needs no dissolve: the camera and the climb run on into f0 (a still dissolve showed two heads)
async function start() {
  const W = cfg.width, H = Math.round((W * 16) / 9);
  const gl = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
  const ctx = gl.getContext(), ext = ctx.getExtension("WEBGL_debug_renderer_info");
  await send("info", ext ? ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "gpu");
  gl.setSize(W, H); gl.shadowMap.enabled = true; gl.outputColorSpace = T.SRGBColorSpace;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const d = c.getContext("2d", { alpha: false })!;
  const vign = d.createRadialGradient(W * 0.5, H * 0.48, W * 0.5, W * 0.5, H * 0.48, H * 0.68);
  vign.addColorStop(0, "rgba(30,24,36,0)"); vign.addColorStop(1, "rgba(30,24,36,.2)");
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(80, 9 / 16, 0.05, 4000);
  const isStill = cfg.frames[0] >= 9000;
  const draw = isStill ? await stills(scene, gl, cam) : await film(scene, gl, cam);
  const held = new Map<number, HTMLCanvasElement>();
  const grab = (f: number) => { let k = held.get(f); if (k) return k; draw(f); gl.render(scene, cam); k = document.createElement("canvas"); k.width = W; k.height = H; k.getContext("2d")!.drawImage(gl.domElement, 0, 0); held.set(f, k); return k; };
  let pending: Promise<any> | undefined;
  for (let k = 0; k < 3; k++) { draw(cfg.frames[0]); gl.render(scene, cam); } // warm-up: the first frames of a tab come out with a different light (shader and shadow warm-up)
  for (const f of cfg.frames) {
    const fade = isStill ? undefined : FADES.find(([a, n]) => f >= a && f < a + n);
    const still = fade ? grab(fade[2]) : undefined;
    draw(f); gl.render(scene, cam);
    if (ctx.isContextLost()) throw Error("Context lost at " + f);
    d.filter = "saturate(108%) contrast(104%)"; d.globalAlpha = 1; d.drawImage(gl.domElement, 0, 0);
    if (still && fade) { d.globalAlpha = 1 - (f - fade[0] + 1) / (fade[1] + 1); d.drawImage(still, 0, 0); d.globalAlpha = 1; }
    d.filter = "none"; d.fillStyle = vign; d.fillRect(0, 0, W, H);
    const blob = await new Promise<Blob>((resolve) => c.toBlob(resolve as any, "image/jpeg", 0.95));
    await pending; pending = send(f, blob);
  }
  await pending; await send("end", "ok");
}
start().catch((e) => send("error", String(e) + " " + e.stack));
