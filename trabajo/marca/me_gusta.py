"""El aviso de "me gusta": la columna de botones de un video corto (me gusta, comentar, guardar, compartir) aparece a la
izquierda a mitad del video; un toque pulsa el corazón (se pone rojo y salta) y luego compartir; la columna se va. Sin pausa.
Iconos dibujados aquí (no los oficiales de ninguna plataforma) y sin cifras: solo los nombres de los botones.

Uso: python marca/me_gusta.py   ->  marca/me_gusta/000.png ... (RGBA, 200x760, 104 fotogramas = 3,5 s) y marca/me_gusta_hoja.png
Se pone encima del video en la codificación (entrega.py de cada corto) en x = 14 (izquierda; 866 con SIDE = 1), y = ME_GUSTA_Y (820 por defecto, a la altura de los botones reales: la
columna acaba en y 1580, por encima de los subtítulos de y 1350). El corto elige ME_GUSTA_F, el fotograma donde empieza:
un momento a mitad del video con ese lado libre (cielo, mar, techo).
"""
import math, os, subprocess, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import logo
from logo import f, CHROME

W, H, N = 200, 760, 104
OUT = os.path.join(logo.OUT, "me_gusta")
CX, R = 100, 50
SIDE = -1                                 # -1: a la izquierda del video (entra y sale por la izquierda); 1: a la derecha
ROWS = [(170, "heart", "Me gusta"), (320, "comment", "Comentar"), (470, "save", "Guardar"), (620, "share", "Compartir")]
TAPS = {"heart": 20, "comment": 42, "save": 62, "share": 80}   # la mascota cae en cada botón (mezcla.py usa los mismos)
KEEP = {"heart", "share"}                  # los que se quedan pulsados
RED = "#FF2D55"
ICON = {  # dibujados en una caja de 24 x 24
    "heart": "M12 20.5S3.2 15.2 2.3 9.6C1.7 6 4.2 3.6 7.1 3.6c2.1 0 3.8 1.2 4.9 3 1.1-1.8 2.8-3 4.9-3 2.9 0 5.4 2.4 4.8 6C20.8 15.2 12 20.5 12 20.5z",
    "comment": "M5 4.5h14a2.5 2.5 0 0 1 2.5 2.5v8.5a2.5 2.5 0 0 1-2.5 2.5h-8l-4.6 3.4V18H5a2.5 2.5 0 0 1-2.5-2.5V7A2.5 2.5 0 0 1 5 4.5z",
    "save": "M6.5 3.5h11v17l-5.5-4.2-5.5 4.2z",
    "share": "M13.5 5l7.5 6.5-7.5 6.5v-3.6c-5 0-8.2 1.4-10.5 4.6.8-5.2 3.8-9.2 10.5-10z",
}


def clamp(x): return max(0.0, min(1.0, x))
def ramp(t, a, b): return clamp((t - a) / (b - a))
def smooth(x): return x * x * (3 - 2 * x)


def frame(t):
    show = smooth(ramp(t, 0, 10)) * (1 - smooth(ramp(t, 92, 103)))
    g = [f'<g opacity="{f(show)}" transform="translate({f(SIDE * 30 * (1 - show))},0)">']
    for y, kind, label in ROWS:
        tap = TAPS.get(kind)
        on = tap is not None and t >= tap + 3 and kind in KEEP
        press = math.sin(math.pi * ramp(t, tap, tap + 5)) if tap is not None else 0
        pop = math.sin(math.pi * ramp(t, tap + 3, tap + 13)) * (0.28 if kind in KEEP else 0.1) if tap is not None else 0
        s = 1 - 0.15 * press + pop
        fill = RED if (on and kind == "heart") else "#FFFFFF" if on else "none"
        stroke = RED if (on and kind == "heart") else "#FFFFFF"
        g.append(f'<g transform="translate({CX},{y})"><circle r="{R}" fill="#14141A" fill-opacity="0.55"/>'
                 f'<g transform="scale({f(s)}) scale(2.2) translate(-12,-12)"><path d="{ICON[kind]}" fill="{fill}" stroke="{stroke}" '
                 f'stroke-width="1.9" stroke-linejoin="round"/></g></g>')
        g.append(f'<text x="{CX}" y="{y + R + 30}" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="24" fill="#FFFFFF" '
                 f'stroke="#000000" stroke-opacity="0.55" stroke-width="4" paint-order="stroke">{label}</text>')
        if tap is not None:
            # el toque: un círculo blanco que se abre y se borra, como el toque de una grabación de pantalla
            k = ramp(t, tap - 2, tap + 12)
            if 0 < k < 1:
                g.append(f'<circle cx="{CX}" cy="{y}" r="{f(22 + 52 * smooth(k))}" fill="#FFFFFF" fill-opacity="{f(0.35 * (1 - k))}" '
                         f'stroke="#FFFFFF" stroke-opacity="{f(0.9 * (1 - k))}" stroke-width="4"/>')
            if kind == "heart":   # corazoncitos que suben
                h = ramp(t, tap + 3, tap + 24)
                if 0 < h < 1:
                    for i, (dx, sp) in enumerate([(-34, 1.0), (0, 1.25), (34, 0.9), (-14, 1.1), (18, 0.8)]):
                        yy = y - 20 - 95 * sp * smooth(h); xx = CX + dx * (0.6 + 0.6 * h) + 6 * math.sin(h * 9 + i)
                        g.append(f'<g transform="translate({f(xx)},{f(yy)}) scale({f(0.75 * (1 - 0.4 * h))}) translate(-12,-12)" opacity="{f(1 - h)}">'
                                 f'<path d="{ICON["heart"]}" fill="{RED}"/></g>')
    g.append(mascot(t))
    g.append('</g>')
    return "".join(g)


def mascot(t):
    """La mascota de ZUNARA en miniatura: cae del cielo sobre el corazón y salta de botón en botón; cada caída pulsa el botón."""
    r = 15                                  # radio de la cabeza
    tops = [y - R for y, _, _ in ROWS]      # donde apoya los pies
    lands = [TAPS[k] for _, k, _ in ROWS]
    if t < lands[0]:                        # cae desde arriba del cuadro
        k = ramp(t, 6, lands[0]); y = -60 + (tops[0] + 60) * k * k; air = 1
    else:
        i = max(j for j in range(len(lands)) if t >= lands[j]); y, air = tops[i], 0
        if i + 1 < len(lands) and t > lands[i + 1] - 13:   # salto al siguiente: 13 f de vuelo en arco
            k = ramp(t, lands[i + 1] - 13, lands[i + 1]); y = tops[i] + (tops[i + 1] - tops[i]) * k - 55 * math.sin(math.pi * k); air = 1
        elif i == len(lands) - 1 and t > 86:               # se despide con un saltito hacia la derecha
            k = ramp(t, 86, 98); y = tops[i] - 60 * math.sin(math.pi * k)
    land = min([abs(t - L) for L in lands]) if not air else 9
    sq = 1 - 0.22 * max(0, 1 - land / 3) if land < 3 else 1   # aplasta al caer
    x = CX + SIDE * 90 * smooth(ramp(t, 86, 98))
    cy = -(3.9 * r)                         # el dibujo va con los pies en 0
    body = logo.character(0, cy, r, bottom=f(-1.0 * r))
    legs = (f'<path d="M{f(-0.32 * r)},{f(-1.05 * r)} L{f(-0.38 * r)},0 M{f(0.32 * r)},{f(-1.05 * r)} L{f(0.38 * r)},0" stroke="{logo.INK}" '
            f'stroke-width="{f(0.16 * r)}" stroke-linecap="round" fill="none"/>'
            f'<ellipse cx="{f(-0.5 * r)}" cy="{f(-0.05 * r)}" rx="{f(0.26 * r)}" ry="{f(0.13 * r)}" fill="{logo.INK}"/>'
            f'<ellipse cx="{f(0.5 * r)}" cy="{f(-0.05 * r)}" rx="{f(0.26 * r)}" ry="{f(0.13 * r)}" fill="{logo.INK}"/>')
    return f'<g transform="translate({f(x)},{f(y)}) scale({f(1 + (1 - sq) * 0.6)},{f(sq)})">{legs}{body}</g>'


def shoot_all():
    os.makedirs(OUT, exist_ok=True)
    for old in os.listdir(OUT): os.remove(os.path.join(OUT, old))
    for t in range(N):
        page = os.path.join(OUT, "_f.html"); png = os.path.join(OUT, f"{t:03d}.png")
        open(page, "w", encoding="utf-8").write(logo.html(frame(t), W, H, f"0 0 {W} {H}"))
        subprocess.run([CHROME, "--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                        "--default-background-color=00000000", f"--window-size={W},{H}", "--virtual-time-budget=1000",
                        f"--screenshot={png}", "file:///" + page.replace("\\", "/")], check=True, capture_output=True)
        im = Image.open(png).convert("RGBA"); assert im.size == (W, H), im.size; im.save(png)
    os.remove(page)
    # hoja de prueba sobre un fondo de cielo
    pick = [8, 14, 20, 24, 34, 42, 46, 56, 62, 72, 80, 84, 92, 98]
    sheet = Image.new("RGB", (W * len(pick), H), "#5b86a8")
    for i, t in enumerate(pick):
        im = Image.open(os.path.join(OUT, f"{t:03d}.png")); sheet.paste(im, (i * W, 0), im)
    sheet.save(os.path.join(logo.OUT, "me_gusta_hoja.png"))


if __name__ == "__main__":
    shoot_all(); print("OK", N, "fotogramas en", OUT)
