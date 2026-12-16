"""Foto de perfil de ZUNARA: el narrador del kit (cabeza redonda, tinta ciruela, ojos y cejas a pincel)
mirando por una lupa, sobre un cielo de atardecer. Genera HTML/SVG y lo fotografía con el Chrome de Remotion.

Uso: python marca/logo.py            -> marca/zunara_perfil.png, marca/zunara_icono.png y marca/vista_previa.png
Las medidas de la cara salen de kit/character/paint.ts (drawFace): todo va en D = diámetro de la cabeza.
"""
import math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "marca")
CHROME = os.path.join(ROOT, "node_modules", ".remotion", "chrome-headless-shell", "win64",
                      "chrome-headless-shell-win64", "chrome-headless-shell.exe")
FONT = "C:/Windows/Fonts/ariblk.ttf"

INK = "#321D26"        # paint.ts INK
FACE_INK = "#2B1820"   # paint.ts FACE_INK
HAND_INK = "#2E1415"   # paint.ts HAND_INK
TITLE_INK = "#2A1420"  # tinta de los títulos de las miniaturas (42,20,32)
YELLOW = "#FFD23A"     # amarillo de las miniaturas (255,210,58)


def f(v):
    return f"{v:.2f}"


def pen(ax, ay, cx, cy, bx, by, w, col=FACE_INK):
    """penStroke del kit: trazo con presión, grueso al centro y fino en las puntas."""
    nx, ny = -(by - ay), bx - ax
    l = math.hypot(nx, ny) or 1
    nx, ny = nx / l, ny / l
    d = (f"M{f(ax)},{f(ay)} Q{f(cx + nx * w)},{f(cy + ny * w)} {f(bx)},{f(by)} "
         f"Q{f(cx - nx * w)},{f(cy - ny * w)} {f(ax)},{f(ay)} Z")
    c = f"M{f(ax)},{f(ay)} Q{f(cx)},{f(cy)} {f(bx)},{f(by)}"
    return (f'<path d="{d}" fill="{col}"/>'
            f'<path d="{c}" fill="none" stroke="{col}" stroke-width="{f(w * 0.45)}" stroke-linecap="round"/>')


def brow(x, y, D, ang_deg):
    """Ceja del kit: penStroke(-0.085,0.004 / 0,-0.014 / 0.085,0.004, 0.027) girada."""
    s = D
    g = pen(-0.085 * s, 0.004 * s, 0, -0.014 * s, 0.085 * s, 0.004 * s, 0.027 * s)
    return f'<g transform="translate({f(x)},{f(y)}) rotate({f(ang_deg)})">{g}</g>'


def eye_O(x, y, D, k=1.0, skin="#FFFFFF"):
    """Ojo 'O' del kit: óvalo alto y estrecho, trazo fino y pupila grande y baja. k = aumento."""
    s = D * k
    return (f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(0.068 * s)}" ry="{f(0.098 * s)}" fill="{skin}" '
            f'stroke="{FACE_INK}" stroke-width="{f(0.015 * s)}"/>'
            f'<ellipse cx="{f(x)}" cy="{f(y + 0.018 * s)}" rx="{f(0.036 * s)}" ry="{f(0.046 * s)}" fill="{FACE_INK}"/>'
            f'<circle cx="{f(x - 0.012 * s)}" cy="{f(y + 0.002 * s)}" r="{f(0.011 * s)}" fill="#FFFFFF"/>')


def sparkle(x, y, r, op=1.0):
    p = (f"M{f(x)},{f(y - r)} Q{f(x + r * 0.16)},{f(y - r * 0.16)} {f(x + r)},{f(y)} "
         f"Q{f(x + r * 0.16)},{f(y + r * 0.16)} {f(x)},{f(y + r)} Q{f(x - r * 0.16)},{f(y + r * 0.16)} {f(x - r)},{f(y)} "
         f"Q{f(x - r * 0.16)},{f(y - r * 0.16)} {f(x)},{f(y - r)} Z")
    return f'<path d="{p}" fill="#FFF1C2" opacity="{op}"/>'


def skyline():
    """Siluetas lejanas de lugares de las historias: pagoda, cúpula, torre del reloj y faro."""
    c = 'fill="#3A2350"'
    s = ['<g opacity="0.55">']
    # pagoda (izquierda)
    s.append(f'<rect x="150" y="700" width="70" height="300" {c}/>')
    for i, (y, w) in enumerate([(690, 150), (625, 124), (565, 100), (512, 78)]):
        s.append(f'<path d="M{185 - w / 2},{y} Q185,{y - 34} {185 + w / 2},{y} L{185 + w / 2 - 16},{y + 10} '
                 f'L{185 - w / 2 + 16},{y + 10} Z" {c}/>')
        s.append(f'<rect x="{185 - w / 2 + 20}" y="{y + 8}" width="{w - 40}" height="{56 - i * 4}" {c}/>')
    s.append(f'<rect x="182" y="455" width="6" height="40" {c}/>')
    # cúpula (izquierda, delante)
    s.append(f'<path d="M40,1000 L40,800 L70,800 Q70,700 140,690 Q210,700 210,800 L240,800 L240,1000 Z" {c}/>')
    s.append(f'<rect x="135" y="655" width="10" height="40" {c}/>')
    # torre del reloj (derecha)
    s.append(f'<rect x="770" y="600" width="90" height="400" {c}/>')
    s.append(f'<path d="M760,602 L815,500 L870,602 Z" {c}/>')
    s.append(f'<circle cx="815" cy="650" r="26" fill="#E9A36A"/>')
    # faro (derecha, más lejos)
    s.append(f'<path d="M885,1000 L900,700 L940,700 L955,1000 Z" {c}/>')
    s.append(f'<rect x="893" y="668" width="54" height="34" {c}/>')
    s.append(f'<path d="M888,670 L920,640 L952,670 Z" {c}/>')
    s.append('</g>')
    return "".join(s)


def build(cx, cy, R, text, scenery=True):
    D = 2 * R
    g = []
    # cielo de atardecer de los sets
    g.append('<rect width="1000" height="1000" fill="url(#sky)"/>')
    for x, y, r, o in [(175, 205, 22, 0.95), (835, 165, 17, 0.9), (870, 330, 9, 0.8), (128, 385, 10, 0.75),
                       (262, 112, 8, 0.7), (720, 95, 7, 0.65), (905, 470, 6, 0.6)]:
        g.append(sparkle(x, y, r, o))
    for x, y, r in [(330, 80, 3), (640, 60, 2.5), (90, 290, 2.5), (950, 250, 2.5), (560, 130, 2)]:
        g.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#FFF1C2" opacity="0.7"/>')
    g.append(f'<circle cx="{cx}" cy="{cy}" r="{f(R * 1.75)}" fill="url(#glow)"/>')
    if scenery:
        g.append(skyline())
    g.append(character(cx, cy, R))
    if text:
        g.append(text)
    return "".join(g)


def character(cx, cy, R, bottom=1010):
    """La mascota de ZUNARA (cuerpo, cabeza, cara, lupa, boina y brazo); el cuerpo baja hasta 'bottom'."""
    D = 2 * R
    g = []
    # cuerpo: casaca turquesa abierta, camisa blanca y botones amarillos (como el relojero)
    bw, top = 0.36 * D, cy + 0.36 * D
    body = (f"M{f(cx - bw)},{bottom} L{f(cx - bw)},{f(top + 0.3 * D)} Q{f(cx - bw)},{f(top)} {f(cx - bw + 0.3 * D)},{f(top)} "
            f"L{f(cx + bw - 0.3 * D)},{f(top)} Q{f(cx + bw)},{f(top)} {f(cx + bw)},{f(top + 0.3 * D)} L{f(cx + bw)},{bottom} Z")
    g.append(f'<path d="{body}" fill="url(#coat)" stroke="{INK}" stroke-width="{f(0.027 * D)}" stroke-linejoin="round"/>')
    sw = 0.095 * D
    shirt = (f"M{f(cx - sw)},{f(top - 5)} L{f(cx + sw)},{f(top - 5)} Q{f(cx + sw * 0.75)},{f(cy + 0.9 * D)} {f(cx + sw * 0.9)},{bottom} "
             f"L{f(cx - sw * 0.9)},{bottom} Q{f(cx - sw * 0.75)},{f(cy + 0.9 * D)} {f(cx - sw)},{f(top - 5)} Z")
    g.append(f'<path d="{shirt}" fill="#FBF8F2" stroke="{INK}" stroke-width="{f(0.022 * D)}" stroke-linejoin="round"/>')
    for i in range(2):
        by = cy + 0.64 * D + i * 0.2 * D
        for sx in (-1, 1):
            g.append(f'<circle cx="{f(cx + sx * 0.2 * D)}" cy="{f(by)}" r="{f(0.034 * D)}" fill="{YELLOW}" '
                     f'stroke="{INK}" stroke-width="{f(0.014 * D)}"/>')

    # cabeza: esfera blanca con borde de tinta
    g.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="url(#head)" stroke="{INK}" stroke-width="{f(0.025 * D)}"/>')

    # cara (paint.ts drawFace): ojos a 0.285 D, boca 'o' a 0.158 D bajo los ojos
    ey = cy + 0.05 * D
    sep = 0.285 * D
    exL, exR = cx - sep / 2, cx + sep / 2
    g.append(eye_O(exL, ey, D))
    g.append(brow(exL, ey - 0.118 * D - 0.006 * D, D, 8))   # ceja izquierda baja hacia dentro: escéptica
    mw = 0.07 * D
    g.append(f'<ellipse cx="{f(cx - 0.06 * D)}" cy="{f(ey + 0.185 * D)}" rx="{f(mw / 2)}" ry="{f(0.045 * D)}" '
             f'fill="#5C2027" stroke="{FACE_INK}" stroke-width="{f(0.024 * D)}"/>')

    # lupa delante del ojo derecho
    lr, rim = 0.175 * D, 0.034 * D
    lx, ly = exR, ey
    a = math.radians(40)
    ux, uy = math.cos(a), math.sin(a)
    h0, h1, hw = lr + rim + 1, lr + rim + 0.4 * D, 0.064 * D
    p0 = (lx + ux * h0, ly + uy * h0)
    p1 = (lx + ux * h1, ly + uy * h1)
    fist = (lx + ux * (h1 - 0.1 * D), ly + uy * (h1 - 0.1 * D))
    h1 -= 0.07 * D
    # mango de madera con virola de latón (por detrás del puño)
    ang = math.degrees(a)
    g.append(f'<g transform="translate({f(p0[0])},{f(p0[1])}) rotate({f(ang)})">'
             f'<rect x="-4" y="{f(-hw / 2)}" width="{f(h1 - h0 + 4)}" height="{f(hw)}" rx="{f(hw * 0.22)}" fill="url(#wood)" '
             f'stroke="{INK}" stroke-width="{f(0.02 * D)}"/>'
             f'<rect x="-6" y="{f(-hw * 0.62)}" width="{f(0.07 * D)}" height="{f(hw * 1.24)}" rx="{f(hw * 0.16)}" fill="url(#brass)" '
             f'stroke="{INK}" stroke-width="{f(0.018 * D)}"/></g>')
    # cristal: dentro se ve el ojo aumentado
    g.append(f'<clipPath id="lens"><circle cx="{f(lx)}" cy="{f(ly)}" r="{f(lr)}"/></clipPath>')
    g.append(f'<g clip-path="url(#lens)"><circle cx="{f(lx)}" cy="{f(ly)}" r="{f(lr)}" fill="#FBF9F8"/>'
             f'{eye_O(exR, ey + 0.004 * D, D, 1.5, "#FFFFFF")}'
             f'<circle cx="{f(lx)}" cy="{f(ly)}" r="{f(lr)}" fill="url(#glass)"/>'
             f'<path d="M{f(lx - lr * 0.72)},{f(ly - lr * 0.22)} A{f(lr * 0.75)},{f(lr * 0.75)} 0 0 1 {f(lx - lr * 0.2)},{f(ly - lr * 0.72)}" '
             f'fill="none" stroke="#FFFFFF" stroke-opacity="0.85" stroke-width="{f(0.022 * D)}" stroke-linecap="round"/>'
             f'<circle cx="{f(lx - lr * 0.62)}" cy="{f(ly - lr * 0.52)}" r="{f(0.009 * D)}" fill="#FFFFFF" opacity="0.85"/></g>')
    g.append(f'<circle cx="{f(lx)}" cy="{f(ly)}" r="{f(lr + rim / 2)}" fill="none" stroke="url(#brass)" stroke-width="{f(rim)}"/>')
    g.append(f'<circle cx="{f(lx)}" cy="{f(ly)}" r="{f(lr + rim)}" fill="none" stroke="{INK}" stroke-width="{f(0.016 * D)}"/>')
    g.append(f'<circle cx="{f(lx)}" cy="{f(ly)}" r="{f(lr)}" fill="none" stroke="{INK}" stroke-width="{f(0.012 * D)}"/>')
    # ceja derecha muy levantada, asomando sobre el aro: la cara de "¿en serio?"
    g.append(brow(lx + 0.005 * D, ly - lr - rim - 0.055 * D, D * 1.1, -3))

    # sombrero: boina granate ladeada
    def P(u, v):
        return f"{f(cx + u * R)},{f(cy + v * R)}"
    beret = (f"M{P(-0.76, -0.64)} Q{P(0, -0.52)} {P(0.76, -0.64)} "
             f"C{P(1.02, -0.86)} {P(0.78, -1.34)} {P(0.04, -1.32)} "
             f"C{P(-0.72, -1.3)} {P(-1.2, -0.98)} {P(-0.98, -0.7)} "
             f"Q{P(-0.88, -0.62)} {P(-0.76, -0.64)} Z")
    band = (f"M{P(-0.76, -0.64)} Q{P(0, -0.52)} {P(0.76, -0.64)} L{P(0.8, -0.76)} Q{P(0, -0.66)} {P(-0.82, -0.77)} Z")
    stem = "M" + P(0.0, -1.33) + " L" + P(0.02, -1.45)
    g.append(f'<path d="{stem}" stroke="{INK}" stroke-width="{f(0.05 * D)}" stroke-linecap="round"/>')
    g.append(f'<path d="{stem}" stroke="#8E2229" stroke-width="{f(0.022 * D)}" stroke-linecap="round"/>')
    g.append(f'<path d="{beret}" fill="url(#beret)" stroke="{INK}" stroke-width="{f(0.025 * D)}" stroke-linejoin="round"/>')
    g.append(f'<path d="{band}" fill="#6E1A22" stroke="{INK}" stroke-width="{f(0.016 * D)}" stroke-linejoin="round"/>')
    g.append(f'<path d="M{P(-0.5, -1.12)} Q{P(-0.2, -1.24)} {P(0.18, -1.22)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.28" '
             f'stroke-width="{f(0.028 * D)}" stroke-linecap="round"/>')

    # brazo del kit: trazo fino de tinta y puño redondo blanco
    sh = (cx + bw - 0.012 * D, top + 0.17 * D)
    el = (fist[0] + 0.17 * D, sh[1] + 0.1 * D)
    g.append(f'<path d="M{f(sh[0])},{f(sh[1])} C{f(sh[0] + 0.13 * D)},{f(sh[1] + 0.13 * D)} {f(fist[0] + 0.11 * D)},{f(fist[1] + 0.26 * D)} {f(fist[0])},{f(fist[1])}" fill="none" '
             f'stroke="{INK}" stroke-width="{f(0.03 * D)}" stroke-linecap="round"/>')
    g.append(f'<circle cx="{f(fist[0])}" cy="{f(fist[1])}" r="{f(0.078 * D)}" fill="url(#fist)" stroke="{HAND_INK}" '
             f'stroke-width="{f(0.02 * D)}"/>')

    return "".join(g)


def wordmark(min_base=858, rmax=474, top_min=0):
    """'ZUNARA' en Arial Black amarillo con borde y sombra de tinta, como los títulos de las miniaturas.
    Busca el tamaño mayor cuyas esquinas (borde y sombra incluidos) caben en el círculo de radio rmax."""
    t = "ZUNARA"
    em = ImageFont.truetype(FONT, 1000).getlength(t) / 1000
    for size in range(160, 60, -1):
        ls, sw = size * 0.01, size * 0.205
        half = (em * size + ls * (len(t) - 1)) / 2 + sw / 2
        for base in range(940, min_base - 1, -2):
            y0, y1 = base - 0.716 * size - sw / 2, base + 0.075 * size + sw * 0.55
            if all(math.hypot(half, y - 500) <= rmax for y in (y0, y1)) and y0 >= top_min:
                print("nombre:", size, "px, base", base, "de", f(y0), "a", f(y1))
                style = (f'font-family:ZB;font-size:{size}px;text-anchor:middle;letter-spacing:{f(ls)}px;'
                         f'paint-order:stroke fill;stroke-linejoin:round')
                return (f'<text x="500" y="{f(base + size * 0.075)}" style="{style}" fill="{TITLE_INK}" stroke="{TITLE_INK}" '
                        f'stroke-width="{f(sw * 1.1)}">{t}</text>'
                        f'<text x="500" y="{base}" style="{style}" fill="{YELLOW}" stroke="{TITLE_INK}" stroke-width="{f(sw)}">{t}</text>')
    raise SystemExit("el nombre no cabe")


DEFS = f"""
<defs>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#271A45"/><stop offset="0.42" stop-color="#5E3A74"/>
  <stop offset="0.74" stop-color="#C86A6E"/><stop offset="1" stop-color="#F5B05C"/></linearGradient>
 <radialGradient id="glow"><stop offset="0" stop-color="#FFD29A" stop-opacity="0.55"/>
  <stop offset="0.55" stop-color="#FFB27A" stop-opacity="0.22"/><stop offset="1" stop-color="#FFB27A" stop-opacity="0"/></radialGradient>
 <radialGradient id="head" cx="0.4" cy="0.36" r="0.72"><stop offset="0" stop-color="#FFFFFF"/>
  <stop offset="0.6" stop-color="#F8F4F3"/><stop offset="1" stop-color="#D8CCD6"/></radialGradient>
 <radialGradient id="fist" cx="0.38" cy="0.34" r="0.75"><stop offset="0" stop-color="#FFFFFF"/>
  <stop offset="0.65" stop-color="#F3EEEC"/><stop offset="1" stop-color="#C9BCC4"/></radialGradient>
 <linearGradient id="coat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#17616F"/>
  <stop offset="0.35" stop-color="#33AFC1"/><stop offset="0.7" stop-color="#2896A8"/><stop offset="1" stop-color="#145867"/></linearGradient>
 <linearGradient id="beret" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D6493D"/>
  <stop offset="0.6" stop-color="#A62E2E"/><stop offset="1" stop-color="#7E1F26"/></linearGradient>
 <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9A0"/>
  <stop offset="0.38" stop-color="#E2B23A"/><stop offset="0.72" stop-color="#A9761F"/><stop offset="1" stop-color="#F1C94E"/></linearGradient>
 <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B27A4E"/>
  <stop offset="0.5" stop-color="#7E4A2A"/><stop offset="1" stop-color="#4A2614"/></linearGradient>
 <radialGradient id="glass" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#E8F7FB" stop-opacity="0.05"/>
  <stop offset="1" stop-color="#8FD6E4" stop-opacity="0.32"/></radialGradient>
</defs>"""


def html(body, w=2048, h=2048, vb="0 0 1000 1000"):
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: ZB; src: url("file:///C:/Windows/Fonts/ariblk.ttf"); }}
html,body {{ margin:0; padding:0; background:transparent; overflow:hidden; }}
</style></head><body><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">
{DEFS}{body}</svg></body></html>"""


def shoot(name, body, w=2048, h=2048, vb="0 0 1000 1000"):
    page = os.path.join(OUT, f"_{name}.html")
    png = os.path.join(OUT, f"{name}.png")
    open(page, "w", encoding="utf-8").write(html(body, w, h, vb))
    subprocess.run([CHROME, "--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    f"--window-size={w},{h}", "--virtual-time-budget=2000", f"--screenshot={png}",
                    "file:///" + page.replace("\\", "/")], check=True, capture_output=True)
    im = Image.open(png).convert("RGB")
    assert im.size == (w, h), im.size
    im.save(png)
    os.remove(page)
    return im


def preview(images):
    """Cómo se verá en Facebook: círculo grande, en la página (170 px) y en comentarios (40 px), en modo claro y oscuro."""
    W = 1400
    P = Image.new("RGB", (W, 620), "#F0F2F5")
    P.paste(Image.new("RGB", (W // 2, 620), "#18191A"), (W // 2, 0))
    for half in (0, W // 2):
        for k, im in enumerate(images):
            x = half + 25 + k * 340
            for s, y in [(300, 25), (170, 350), (40, 545)]:
                m = Image.new("L", (s * 4, s * 4), 0)
                ImageDraw.Draw(m).ellipse((0, 0, s * 4 - 1, s * 4 - 1), fill=255)
                P.paste(im.resize((s, s), Image.LANCZOS), (x, y), m.resize((s, s), Image.LANCZOS))
    P.save(os.path.join(OUT, "vista_previa.png"))


if __name__ == "__main__":
    scen = "--sin-siluetas" not in sys.argv
    a = shoot("zunara_perfil", build(500, 360, 192, wordmark(), scen))
    b = shoot("zunara_icono", build(500, 478, 232, "", scen))
    preview([a, b])
    print("ok")
