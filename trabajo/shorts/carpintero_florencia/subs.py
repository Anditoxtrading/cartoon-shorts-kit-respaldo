# El carpintero que dejó de ser él · one-word captions (ASS) from words_es.json, at 70 % of the height (y 1350 of 1920).
#   python shorts/carpintero_florencia/subs.py  ->  out/carpintero/es.ass
import re, json
from pathlib import Path
from PIL import ImageFont
base = Path(__file__).parent; out = Path('out/carpintero')
words = json.loads((base / 'words_es.json').read_text(encoding='utf8'))
def fr(s): return round(s * 30)
def tc(f):
    a = (f * 100) // 30
    return f'0:{a // 6000:02}:{a // 100 % 60:02}.{a % 100:02}'
header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes
WrapStyle: 2
YCbCr Matrix: TV.709
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Palabra,Arial Black,124,&H00FFFFFF,&H00FFFFFF,&H00281316,&H68211113,0,0,0,0,100,100,0,0,1,9,5,5,32,32,20,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
font = 'C:/Windows/Fonts/ariblk.ttf'
# the words that carry the story: yellow
special = set('CARPINTERO GORDO OTRO HOMBRE PLANTÓN VOZ MATEO FURIOSO ALGUACIL DEUDAS JUEZ PAGARON ABRAZARON REGAÑARON CURA MANOS BEBIDA ALMOHADA SUEÑO VERDADERO SOÑÉ QUIÉN PREPARADO PAPEL CIUDAD OTRO RAZÓN BROMA VERGÜENZA HUNGRÍA'.split())
n = len(words); text = header; F = 1880
for i, x in enumerate(words):
    a = fr(x['a']); b = fr(x['b']) if i == n - 1 else fr(words[i + 1]['a'])
    if i < n - 1: b = min(max(b, a + 4), fr(words[i + 1]['a']))  # never overlaps the next word
    b = min(max(b, a + 1), F)
    w = re.sub(r'[.,:;«»"]', '', x['w'].upper().strip('¡!¿?.,:'))
    assert a < b and w, (i, x)
    color = '&H003BD8FF&' if w in special else '&H00FFFFFF&'
    size = 124
    while ImageFont.truetype(font, size).getlength(w) > 982: size -= 2
    tag = r'{\pos(540,1350)\fs%d\1c%s\fscx92\fscy92\t(0,56,\fscx100\fscy100)}' % (size, color)
    text += f'Dialogue: 0,{tc(a)},{tc(b)},Palabra,,0,0,0,,{tag}{w}\n'
(out / 'es.ass').write_text(text, encoding='utf-8-sig')
print('PASS', n, 'palabras, una a la vez, sin solapamiento')
