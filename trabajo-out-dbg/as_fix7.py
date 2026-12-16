exec(open('out/dbg/as_fix4.py',encoding='utf-8').read().split("ed('play.ts'")[0])
ed('play.ts',[('(F >= 9000 ? null : F < 111 ? 1 :','(F >= 9000 || F < 111 ? 1 :'),('if (!on || F >= 9000) return null;','if (F >= 9000) return { p: handW(sellerAt(F), "R"), d: SWORD_DIR }; if (!on) return null;'),('if (F >= CUT.tap || F >= 9000) return null; const rest: P3 = [0.5, 0.73, -0.14]; if (F < 69)','const rest: P3 = [0.5, 0.73, -0.14]; if (F >= 9000) return { p: rest, s: 1 }; if (F >= CUT.tap) return null; if (F < 69)')])
ed('world.ts',[('(FA || p === "toast") && F < 9000 && (','(FA || p === "toast") && (')])
import json,re
t=open(D+'shots.ts',encoding='utf-8').read(); s=re.search(r'SWEEPS = (\[\[.*?\]\])\.map',t).group(1)
m=json.load(open(D+'flaw_meta.json')); m['planned']=json.loads(s); json.dump(m,open(D+'flaw_meta.json','w')); print(m)
