def sub(f,prs):
    s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
sub('layout.ts',[('[BIRD_AT[0] - 0.085, BIRD_AT[1] + 0.215, BIRD_AT[2] + 0.178]','[BIRD_AT[0] - 0.06, BIRD_AT[1] + 0.185, BIRD_AT[2] + 0.2]'),('BRUSH_LEN = 0.27','BRUSH_LEN = 0.25')])
sub('acting.ts',[('const d = [-0.9, 0.1, 0.42]','const d = [-0.86, -0.34, 0.36]')])
sub('world.ts',[('add(0.009, 0.013, -0.1, L - 0.085, "#b5482e")','add(0.008, 0.013, -0.045, L - 0.1, "#b5482e")'),('add(0.015, 0.017, L - 0.085, L - 0.05, "#e8d9b8"); add(0.02, 0.005, L - 0.052, L, color)','add(0.015, 0.018, L - 0.1, L - 0.068, "#f2f2f2"); add(0.024, 0.006, L - 0.07, L, color)')])
sub('bird.ts',[('o.paintCol ?? "#ffdc1e"','o.paintCol ?? "#ffc400"'),('"rgba(255,255,235,0.42)" : "rgba(190,110,0,0.2)"','"rgba(255,244,150,0.5)" : "rgba(214,120,0,0.22)"'),('multiplyScalar(0.72);','multiplyScalar(0.5);')])
sub('street.ts',[('["TEA", "#ffe9b0", "#1f6b46", -1, 3.5, -7.2, 0.85]','["TEA", "#ffe9b0", "#1f6b46", -1, 4.15, -6.9, 0.85]')])
sub('cast.ts',[('lid: 0.25, mouth: "smile"','lid: 0.12, mouth: "smile"')])
sub('PajaroPintado.tsx',[('saturate(0.82)','saturate(0.78)')])
