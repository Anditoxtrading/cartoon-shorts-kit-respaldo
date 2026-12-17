"""Word times without the whisper prompt (it made whisper invent the first 7 s), spelled as in script_es.txt."""
import difflib
import json
import re
import sys

import numpy as np
from scipy import signal

sys.path.insert(0, "../../audio")
from loudness import read_audio  # noqa: E402
from faster_whisper import WhisperModel  # noqa: E402

key = lambda t: re.sub(r"[^\wáéíóúñü]", "", t.lower())

y, _ = read_audio("voice_es.wav", 48000)
a16 = signal.resample_poly(y.mean(axis=0).astype(np.float32), 1, 3)
segs, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(a16, word_timestamps=True, language="es")
heard = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words if key(w.word)]

script = [t for t in open("script_es.txt", encoding="utf-8").read().split() if key(t)]
out = [None] * len(script)
sm = difflib.SequenceMatcher(None, [key(t) for t in script], [key(h[0]) for h in heard], autojunk=False)
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == "equal":
        for k in range(i2 - i1):
            out[i1 + k] = (heard[j1 + k][1], heard[j1 + k][2])
    elif op == "replace" or op == "delete":
        if j2 > j1:  # spread the heard span over the script words
            a, b = heard[j1][1], heard[j2 - 1][2]
            n = i2 - i1
            for k in range(n):
                out[i1 + k] = (a + (b - a) * k / n, a + (b - a) * (k + 1) / n)
        print(f"{op}: guion «{' '.join(script[i1:i2])}» | oído «{' '.join(h[0] for h in heard[j1:j2])}»")
    elif op == "insert":
        print(f"extra oído (sin guion): «{' '.join(h[0] for h in heard[j1:j2])}» @ {heard[j1][1]:.2f}")

for i, o in enumerate(out):  # a swallowed short word ("Subió a") takes the second half of the word before it
    if o is None and i > 0 and out[i - 1]:
        a, b = out[i - 1]
        nxt = out[i + 1][0] if i + 1 < len(out) and out[i + 1] else b
        if nxt - b >= 0.08:
            out[i] = (b, nxt)
        else:
            out[i - 1], out[i] = (a, (a + b) / 2), ((a + b) / 2, b)
miss = [script[i] for i, o in enumerate(out) if o is None]
if miss:
    raise SystemExit(f"FAIL sin tiempo: {miss}")
words = [{"w": w, "a": round(a, 3), "b": round(b, 3)} for w, (a, b) in zip(script, out)]
for p, q in zip(words, words[1:]):
    q["a"] = max(q["a"], p["b"]) if q["a"] < p["b"] - 0.02 else q["a"]
json.dump(words, open("words_es.json", "w", encoding="utf-8"), indent=0, ensure_ascii=False)
short = sum(1 for w in words if w["b"] - w["a"] < 0.05)
mono = all(q["a"] >= p["a"] for p, q in zip(words, words[1:]))
print(f"{len(words)} palabras, {words[0]['a']:.2f}-{words[-1]['b']:.2f} s, <50 ms: {short}, orden {'PASS' if mono else 'FAIL'}")
