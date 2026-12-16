"""Captions: the words the user approved (voice_es.txt), timed with the whisper words. The text is always the approved one."""
import json, re, difflib, pathlib
here = pathlib.Path(__file__).parent
norm = lambda s: re.sub(r"[^a-z0-9áéíóúñü]", "", s.lower())
txt = re.findall(r"\S+", (here / "voice_es.txt").read_text(encoding="utf-8")); txt = [t for t in txt if norm(t)]
W = json.loads((here / "words_es.json").read_text(encoding="utf-8"))
a, b = [norm(t) for t in txt], [norm(w["w"]) for w in W]; T = [None] * len(a)
for op, i0, i1, j0, j1 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if op == "equal":
        for k in range(i1 - i0): T[i0 + k] = (W[j0 + k]["a"], W[j0 + k]["b"])
    elif i1 > i0:
        lo = W[j0]["a"] if j1 > j0 else W[max(0, j0 - 1)]["b"]; hi = W[j1 - 1]["b"] if j1 > j0 else (W[j0]["a"] if j0 < len(W) else lo + .3)
        L = [len(x) + 1 for x in a[i0:i1]]; s = sum(L); c = 0
        for k, l in enumerate(L): T[i0 + k] = (lo + (hi - lo) * c / s, lo + (hi - lo) * (c + l) / s); c += l
clean = lambda t: re.sub(r"[.,:;«»\"“”—]", "", t)
out = [{"t": clean(t), "f0": round(x * 30), "f1": max(round(x * 30) + 2, round(y * 30))} for t, (x, y) in zip(txt, T)]
(here / "captions_es.ts").write_text("// made by make_captions.py: the approved script with the times of the voice\nexport const CAPTIONS: { t: string; f0: number; f1: number }[] = " + json.dumps(out, ensure_ascii=False) + ";\n", encoding="utf-8")
print(len(txt), "words;", sum(x != y for x, y in zip(a, b)) , "raw diffs; first", out[:3], "last", out[-2:]); assert all(p["f0"] <= q["f0"] for p, q in zip(out, out[1:]))
