// CHECKER · a canvas that paints nothing, so that a set with painted textures can be built in node (no browser, no render). Import it BEFORE the set.
const px = { data: new Uint8ClampedArray(4) }, image = (w: number, h: number) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h });
const ctx: unknown = new Proxy({}, { set: () => true, get: (_t, k) => (k === "createLinearGradient" || k === "createRadialGradient" ? () => ({ addColorStop: () => 0 }) : k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => image(w, h) : k === "createImageData" ? image : k === "measureText" ? () => ({ width: 10 }) : () => px) });
const G = globalThis as unknown as Record<string, unknown>;
G.document ??= { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }), createElementNS: () => ({ style: {}, addEventListener: () => 0, removeEventListener: () => 0 }) };
G.Image ??= class { onload = null; onerror = null; src = ""; };
export {};
