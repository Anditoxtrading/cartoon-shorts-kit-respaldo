def sub(f,prs):
    f='shorts/pajaro_pintado/'+f; s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
sub('acting.ts',[('mixA(s, [0.1, 1.36, 0.6], k)','mixA(s, [-0.04, 1.34, 0.46], k)'),('[-0.25, 0.95, 0.55], [-0.1, 1.62, 0.6], a)','[-0.24, 1.08, 0.4], [-0.12, 1.5, 0.46], a)'),('[0.08, 1.4, 0.6], c)','[-0.04, 1.38, 0.46], c)'),
 ('[-0.02, 1.62, 0.62], raise)','[-0.1, 1.52, 0.46], raise)'),('[894, [0.2, 0.08]], [982,','[894, [0.2, 0.08]], [932, [0.27, 0.1]], [982,'),('0.74 - shake, 0.86))','0.7 - shake, 0.76))')])
sub('extras.ts',[('r[1] + 0.22, r[2]], back)','r[1] + 0.12, r[2]], back)')])
