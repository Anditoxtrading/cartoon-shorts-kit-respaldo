"""Can a listener still understand every word under the effects? Whisper hears the voice alone and the mix; both are compared with the script.

    python audio/word_check.py --text voice_es.txt --voice voice_es.wav --mix mix_es.wav --lang es

Words that only fail in the MIX are printed with their second: lower the effect or the music there (3-5 dB), mix again, and run this on the final .mp4 too.
Words that also fail in the clean voice are the recogniser's fault or the take's, not the mix's. It takes minutes on the CPU; never run it next to a render.
Needs faster-whisper (the same as voice_prep.py) and ffmpeg.
"""
import argparse, difflib, re, subprocess, unicodedata


def norm(s): return re.sub(r"[^a-z0-9 ]", "", unicodedata.normalize("NFD", s.lower())).split()


def lost(script, heard):
    """script words that were not heard. Two words written as one ("una orden" / "unaorden") count as heard"""
    bad = []
    for op, a, b, c, d in difflib.SequenceMatcher(None, script, [w for w, _ in heard], False).get_opcodes():
        if op in ("equal", "insert") or "".join(script[a:b]) == "".join(w for w, _ in heard[c:d]): continue
        t = heard[min(c, len(heard) - 1)][1] if heard else 0.0
        bad.append((" ".join(script[a:b]), " ".join(w for w, _ in heard[c:d]), t))
    return bad


if __name__ == "__main__":
    import numpy as np
    from faster_whisper import WhisperModel
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for k in ("--text", "--voice", "--mix", "--lang"): ap.add_argument(k, required=True)
    ap.add_argument("--model", default="medium"); o = ap.parse_args()
    script = norm(open(o.text, encoding="utf-8").read()); model = WhisperModel(o.model, device="cpu", compute_type="int8")

    def hear(path):
        y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
        return [(n, w.start) for s in model.transcribe(y, language=o.lang, beam_size=5, word_timestamps=True)[0] for w in s.words for n in norm(w.word)]
    clean = lost(script, hear(o.voice)); mix = lost(script, hear(o.mix)); known = {w for w, _, _ in clean}; new = [m for m in mix if m[0] not in known]
    print(f"{len(script)} words; not understood: {len(clean)} places in the voice, {len(mix)} in the mix")
    for w, h, t in new: print(f"  only in the mix, {t:.1f} s (f{t * 30:.0f}): '{w}' heard as '{h or '-'}'")
    print("PASS every word survives the mix" if not new else f"FAIL {len(new)} places hidden by the mix")
