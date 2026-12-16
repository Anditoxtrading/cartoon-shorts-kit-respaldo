"""Portada de Facebook de ZUNARA (1640x924): la misma mascota, cielo y nombre que la foto de perfil,
con un horizonte de lugares de las historias (cúpula de Florencia, pagoda de Edo, catedral de Lichfield,
pabellón de la campana china, torre del reloj y faro).

Uso: python marca/portada.py   -> marca/zunara_portada.png y marca/vista_portada.png
Escritorio muestra la franja central 1640x624 (y 150-774); el móvil muestra la imagen entera.
"""
import math, os
from PIL import Image, ImageDraw, ImageFont
import logo
from logo import f, sparkle, character, TITLE_INK, YELLOW, FONT, OUT

W, H = 1640, 924
SAFE = (150, 774)   # franja visible en escritorio
C = 'fill="#3A2350"'


def at(x, base, s, inner, ox, oy):
    """Coloca una silueta dibujada con centro ox y suelo oy en (x, base) a escala s."""
    return f'<g transform="translate({f(x - ox * s)},{f(base - oy * s)}) scale({s})">{inner}</g>'


def pagoda(x, base, s):
    p = [f'<rect x="150" y="700" width="70" height="300" {C}/>']
    for i, (y, w) in enumerate([(690, 150), (625, 124), (565, 100), (512, 78)]):
        p.append(f'<path d="M{185 - w / 2},{y} Q185,{y - 34} {185 + w / 2},{y} L{185 + w / 2 - 16},{y + 10} '
                 f'L{185 - w / 2 + 16},{y + 10} Z" {C}/>')
        p.append(f'<rect x="{185 - w / 2 + 20}" y="{y + 8}" width="{w - 40}" height="{56 - i * 4}" {C}/>')
    p.append(f'<rect x="182" y="455" width="6" height="40" {C}/>')
    return at(x, base, s, "".join(p), 185, 1000)


def dome(x, base, s):
    p = (f'<path d="M40,1000 L40,800 L70,800 Q70,700 140,690 Q210,700 210,800 L240,800 L240,1000 Z" {C}/>'
         f'<rect x="128" y="652" width="24" height="44" {C}/><rect x="137" y="630" width="6" height="26" {C}/>')
    return at(x, base, s, p, 140, 1000)


def clock_tower(x, base, s):
    p = (f'<rect x="770" y="600" width="90" height="400" {C}/><path d="M760,602 L815,500 L870,602 Z" {C}/>'
         f'<circle cx="815" cy="650" r="26" fill="#E9A36A"/>')
    return at(x, base, s, p, 815, 1000)


def lighthouse(x, base, s):
    p = (f'<path d="M885,1000 L900,700 L940,700 L955,1000 Z" {C}/><rect x="893" y="668" width="54" height="34" {C}/>'
         f'<path d="M888,670 L920,640 L952,670 Z" {C}/><rect x="902" y="676" width="36" height="16" fill="#F2C27A"/>')
    return at(x, base, s, p, 920, 1000)


def cathedral(x, base, s):
    """Lichfield: nave con dos agujas al oeste y una al centro."""
    p = (f'<rect x="-170" y="-170" width="340" height="170" {C}/><path d="M-170,-168 L0,-222 L170,-168 Z" {C}/>'
         f'<rect x="-30" y="-300" width="60" height="140" {C}/><path d="M-32,-298 L0,-470 L32,-298 Z" {C}/>'
         f'<rect x="-175" y="-262" width="48" height="262" {C}/><path d="M-177,-260 L-151,-390 L-125,-260 Z" {C}/>'
         f'<rect x="127" y="-262" width="48" height="262" {C}/><path d="M125,-260 L151,-390 L177,-260 Z" {C}/>')
    return at(x, base, s, p, 0, 0)


def bell_pavilion(x, base, s):
    """Pabellón chino de la campana: tejados de aleros levantados."""
    p = (f'<rect x="-120" y="-40" width="240" height="40" {C}/><rect x="-92" y="-152" width="184" height="114" {C}/>'
         f'<path d="M-170,-146 Q-112,-156 -84,-206 L84,-206 Q112,-156 170,-146 L118,-150 L-118,-150 Z" {C}/>'
         f'<rect x="-62" y="-246" width="124" height="44" {C}/>'
         f'<path d="M-112,-240 Q-72,-248 -54,-284 L54,-284 Q72,-248 112,-240 L80,-244 L-80,-244 Z" {C}/>'
         f'<rect x="-4" y="-312" width="8" height="30" {C}/>'
         f'<path d="M-26,-138 Q0,-150 26,-138 L30,-70 L-30,-70 Z" fill="#E9A36A" opacity="0.55"/>')
    return at(x, base, s, p, 0, 0)


def houses(x0, x1, base, seed, hmin=60, hmax=120):
    """Fila de casas con tejado a dos aguas."""
    out, x, k = [], x0, seed
    while x < x1:
        k = (k * 1103515245 + 12345) % 2 ** 31
        w = 70 + k % 60
        h = hmin + (k // 64) % (hmax - hmin)
        out.append(f'<path d="M{x},{base} L{x},{base - h} L{x + w / 2},{base - h - w * 0.42} L{x + w},{base - h} L{x + w},{base} Z" {C}/>')
        x += w - 4
    return "".join(out)


def title(t, x, base, size, fill, sw_k=0.205, ls_k=0.01):
    """Texto con el estilo de las miniaturas: Arial Black, borde de tinta y sombra abajo."""
    sw = size * sw_k
    style = (f'font-family:ZB;font-size:{f(size)}px;text-anchor:middle;letter-spacing:{f(size * ls_k)}px;'
             f'paint-order:stroke fill;stroke-linejoin:round')
    return (f'<text x="{f(x)}" y="{f(base + size * 0.075)}" style="{style}" fill="{TITLE_INK}" stroke="{TITLE_INK}" '
            f'stroke-width="{f(sw * 1.1)}">{t}</text>'
            f'<text x="{f(x)}" y="{f(base)}" style="{style}" fill="{fill}" stroke="{TITLE_INK}" stroke-width="{f(sw)}">{t}</text>')


def width(t, size, ls_k=0.01):
    return ImageFont.truetype(FONT, 1000).getlength(t) / 1000 * size + size * ls_k * (len(t) - 1)


def cover():
    g = [f'<rect width="{W}" height="{H}" fill="url(#sky)"/>']
    for x, y, r, o in [(95, 120, 20, 0.95), (380, 70, 12, 0.8), (720, 150, 9, 0.7), (905, 60, 16, 0.9),
                       (1050, 250, 10, 0.75), (1460, 110, 22, 0.95), (1590, 300, 10, 0.7), (1010, 470, 7, 0.6),
                       (60, 420, 9, 0.7), (250, 250, 7, 0.6)]:
        g.append(sparkle(x, y, r, o))
    for x, y, r in [(200, 40, 3), (560, 40, 2.5), (640, 230, 2), (1150, 60, 2.5), (1340, 230, 2.5), (1600, 40, 2.5),
                    (30, 260, 2), (840, 300, 2)]:
        g.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#FFF1C2" opacity="0.7"/>')

    # horizonte: capa lejana (colinas y tejados) y capa cercana (lugares de las historias)
    far = (f'<path d="M0,{H} L0,780 Q160,730 330,770 Q520,812 700,760 Q900,705 1080,758 Q1260,808 1440,752 '
           f'Q1560,722 1640,744 L1640,{H} Z" {C}/>' + houses(0, 1640, 880, 7, 30, 60))
    g.append(f'<g opacity="0.3">{far}</g>')
    near = (dome(115, H, 1.0) + pagoda(318, H, 0.72) + cathedral(560, H, 0.72) + bell_pavilion(930, H, 0.92)
            + clock_tower(1500, H, 0.9) + lighthouse(1598, H, 0.8))
    g.append(f'<g opacity="0.55">{near}</g>')

    # brillo detrás del nombre y de la mascota
    g.append('<ellipse cx="600" cy="450" rx="560" ry="300" fill="url(#glow)"/>')
    cx, cy, R = 1262, 458, 172
    g.append(f'<circle cx="{cx}" cy="{cy}" r="{f(R * 1.8)}" fill="url(#glow)"/>')
    g.append(character(cx, cy, R, bottom=H + 10))

    # nombre y lema, del mismo ancho
    tx, maxw = 590, 840
    big = maxw / width("ZUNARA", 1)
    base = 462
    g.append(title("ZUNARA", tx, base, big, YELLOW))
    tag = "HISTORIAS REALES Y MISTERIOS"
    ts = width("ZUNARA", big) / width(tag, 1, 0.02)
    tb = base + big * 0.075 + big * 0.205 * 0.55 + 22 + ts * 0.716 + ts * 0.15
    g.append(title(tag, tx, tb, ts, "#FFFFFF", 0.24, 0.02))
    top = base - big * 0.716 - big * 0.1
    bot = tb + ts * 0.075 + ts * 0.15
    print(f"nombre {big:.0f} px, lema {ts:.0f} px; bloque de texto y {top:.0f}-{bot:.0f} (visible en escritorio {SAFE})")
    assert SAFE[0] + 20 < top and bot < SAFE[1] - 20
    return "".join(g)


def mock(im):
    """Vista aproximada: escritorio (820x312, perfil abajo a la izquierda) y móvil (640x360)."""
    prof = Image.open(os.path.join(OUT, "zunara_perfil.png")).convert("RGB")

    def circ(s):
        m = Image.new("L", (s * 4, s * 4), 0)
        ImageDraw.Draw(m).ellipse((0, 0, s * 4 - 1, s * 4 - 1), fill=255)
        ring = Image.new("RGB", (s + 12, s + 12), "white")
        rm = Image.new("L", ((s + 12) * 4, (s + 12) * 4), 0)
        ImageDraw.Draw(rm).ellipse((0, 0, (s + 12) * 4 - 1, (s + 12) * 4 - 1), fill=255)
        return prof.resize((s, s), Image.LANCZOS), m.resize((s, s), Image.LANCZOS), ring, rm.resize((s + 12, s + 12), Image.LANCZOS)

    P = Image.new("RGB", (1560, 560), "#F0F2F5")
    d = ImageDraw.Draw(P)
    font = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 22)
    # escritorio
    desk = im.crop((0, SAFE[0], W, SAFE[1])).resize((820, 312), Image.LANCZOS)
    P.paste(desk, (30, 60))
    pi, pm, ring, rm = circ(168)
    P.paste(ring, (30 + 16 - 6, 60 + 312 - 90 - 6), rm)
    P.paste(pi, (30 + 16, 60 + 312 - 90), pm)
    d.text((30 + 200, 60 + 330), "Zunara", fill="#050505", font=ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 30))
    d.text((30, 20), "Computadora (aprox.)", fill="#333", font=font)
    # móvil
    mob = im.resize((640, 360), Image.LANCZOS)
    P.paste(mob, (890, 60))
    pi, pm, ring, rm = circ(130)
    P.paste(ring, (890 + 16 - 6, 60 + 360 - 70 - 6), rm)
    P.paste(pi, (890 + 16, 60 + 360 - 70), pm)
    d.text((890 + 16, 60 + 360 + 70), "Zunara", fill="#050505", font=ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 30))
    d.text((890, 20), "Celular (aprox.)", fill="#333", font=font)
    P.save(os.path.join(OUT, "vista_portada.png"))


if __name__ == "__main__":
    im = logo.shoot("_portada_2x", cover(), W * 2, H * 2, f"0 0 {W} {H}")
    out = im.resize((W, H), Image.LANCZOS)
    out.save(os.path.join(OUT, "zunara_portada.png"))
    os.remove(os.path.join(OUT, "_portada_2x.png"))
    mock(out)
    print("ok")
