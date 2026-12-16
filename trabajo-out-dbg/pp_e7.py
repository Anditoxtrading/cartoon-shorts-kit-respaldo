f='shorts/pajaro_pintado/world.ts'; s=open(f,encoding='utf-8').read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
sub('const CROWD_N = 15;','''/** the small levels of every painted texture, made here: this graphics card sometimes leaves the ones it makes itself black (the parlour floor, f616-860) */
const ownMips = (root: THREE.Object3D, gl: THREE.WebGLRenderer) => { const seen = new Set<THREE.Texture>(); root.traverse((o) => { const m = (o as THREE.Mesh).material; (Array.isArray(m) ? m : m ? [m] : []).forEach((q) => { const s = q as THREE.MeshStandardMaterial; [s.map, s.bumpMap].forEach((t) => t && seen.add(t)); }); });
  seen.forEach((t) => { const c = t.image as HTMLCanvasElement; if (!(c instanceof HTMLCanvasElement) || t.mipmaps!.length || c.width < 256 || !t.generateMipmaps || Math.log2(c.width) % 1 || Math.log2(c.height) % 1) return;
    const l: HTMLCanvasElement[] = [c]; let a = c; while (a.width > 1 || a.height > 1) { const b = document.createElement("canvas"); b.width = Math.max(1, a.width >> 1); b.height = Math.max(1, a.height >> 1); const g = b.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(a, 0, 0, b.width, b.height); l.push(b); a = b; }
    t.mipmaps = l as unknown as THREE.Texture["mipmaps"]; t.generateMipmaps = false; t.dispose(); t.needsUpdate = true; gl.initTexture(t); }); };

const CROWD_N = 15;''')
sub('await texturesReady(); },','await texturesReady(); ownMips(S.root, gl); ownMips(C.root, gl); },')
open(f,'w',encoding='utf-8').write(s)
