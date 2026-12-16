exec(open('out/dbg/as_fix4.py',encoding='utf-8').read().split("ed('play.ts'")[0])
ed('play.ts',[('(F < 1300 ? 1 : 0.2)','(1 - 0.8 * ramp(F, 1294, 1318))'),
 ('(F >= 114 && F < 238)','(F >= 188 && F < 238)'),
 ('p = second ? CROWD2[i] : CROWD[i], [f, h]','run = i === 8 && F < 238 ? ramp(F, 146, 186) : 0, p: [number, number] = second ? CROWD2[i] : run > 0 ? [mix(CROWD[i][0], 3.1, run), mix(CROWD[i][1], -3.6, run)] : CROWD[i], [f, h]'),
 ('  /* the lady faints onto','  /* the kid runs round the stage to offer his knee */\n  if (run > 0) { const q = F * 0.75, fr = a.pose.footR, fl = a.pose.footL; a.pose = { ...a.pose, hips: [a.pose.hips[0], a.pose.hips[1] + 0.1 * Math.abs(Math.sin(q)), a.pose.hips[2]], footR: { ...fr, p: [fr.p[0] + 0.45 * Math.sin(q), fr.p[1] + 0.35 * Math.max(0, Math.cos(q)), fr.p[2]] }, footL: { ...fl, p: [fl.p[0] - 0.45 * Math.sin(q), fl.p[1] + 0.35 * Math.max(0, -Math.cos(q)), fl.p[2]] } }; }\n  /* the lady faints onto')])
