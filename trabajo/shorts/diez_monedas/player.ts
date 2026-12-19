// Las diez monedas · the page that draws frames and posts them to run.cjs (from elefantes_metelo/player.ts). Frames ≥ 9000 are the set stills (fija.ts).
import * as T from "three";
import { film as stills } from "./fija";
import { film } from "./film";
const cfg = (window as any).cfg;
const send = (key: string | number, v: any) => fetch("/" + cfg.token + "/" + key, { method: "POST", body: v });
async function start() {
  const W = cfg.width, H = Math.round((W * 16) / 9);
  const gl = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
  const ctx = gl.getContext(), ext = ctx.getExtension("WEBGL_debug_renderer_info");
  await send("info", ext ? ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "gpu");
  gl.setSize(W, H); gl.shadowMap.enabled = true; gl.outputColorSpace = T.SRGBColorSpace;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const d = c.getContext("2d", { alpha: false })!;
  const vign = d.createRadialGradient(W * 0.5, H * 0.48, W * 0.5, W * 0.5, H * 0.48, H * 0.68);
  vign.addColorStop(0, "rgba(20,24,40,0)"); vign.addColorStop(1, "rgba(20,24,40,.22)");
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 9 / 16, 0.05, 3000);
  const isStill = cfg.frames[0] >= 9000 && cfg.frames[0] < 9999;
  const draw = isStill ? await stills(scene, gl, cam) : await film(scene, gl, cam);
  for (let k = 0; k < 3; k++) { draw(cfg.frames[0]); gl.render(scene, cam); }
  for (const f of cfg.frames) {
    draw(f); gl.render(scene, cam);
    if (ctx.isContextLost()) throw Error("Context lost at " + f);
    d.filter = "saturate(108%) contrast(104%)"; d.drawImage(gl.domElement, 0, 0); d.filter = "none"; d.fillStyle = vign; d.fillRect(0, 0, W, H);
    if ((window as any).report) await send("info", (window as any).report);
    const blob = await new Promise<Blob>((resolve) => c.toBlob(resolve as any, "image/jpeg", 0.95));
    await send(f, blob);
  }
  await send("end", "ok");
}
start().catch((e) => send("error", String(e) + " " + e.stack));
