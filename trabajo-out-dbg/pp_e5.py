def sub(f,prs):
    f='shorts/pajaro_pintado/'+f; s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
sub('acting.ts',[('[-0.1, 1.52, 0.46], raise)','[-0.12, 1.47, 0.42], raise)'),('[932, [0.27, 0.1]], [982, [-0.12, -0.05], 3]','[932, [0.34, 0.12]], [954, [0.2, 0.08]], [982, [-0.06, 0.02], 3]'),('[361, [0.2, 0.08]], [411, [0.02, 0.0]]','[361, [0.26, 0.09]], [411, [0.02, 0.0]]')])
sub('extras.ts',[('hipY: gone ? 1.06 : 1.12, lean: gone ? [0.1, -0.04] : [-0.04, 0.06], head: { turn: -0.2, tilt: gone ? 0.14','hipY: mix(1.12, 1.07, back), lean: [mix(-0.04, 0.08, back), mix(0.06, -0.02, back)], head: { turn: -0.2, tilt: gone ? 0.14'),
 ('handL: gone ? [-0.4, 1.0, 0.6] : [-0.3, 0.6, 0.55]','handL: [mix(-0.3, -0.4, back), mix(0.6, 1.0, back), 0.57]')])
