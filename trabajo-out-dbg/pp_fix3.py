def sub(f,prs):
    s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
sub('layout.ts',[('[BIRD_AT[0] - 0.06, BIRD_AT[1] + 0.185, BIRD_AT[2] + 0.2]','[BIRD_AT[0] - 0.085, BIRD_AT[1] + 0.2, BIRD_AT[2] + 0.225]')])
sub('bird.ts',[('o.paintCol ?? "#ffc400"','o.paintCol ?? "#ffb700"'),('"rgba(255,244,150,0.5)"','"rgba(255,226,80,0.55)"'),
 ('emissiveIntensity: 0.22, roughness: 0.62','emissiveIntensity: 0.1, roughness: 0.62')])
sub('props.ts',[('g.font = `900 ${Math.round(c.height * 0.62)}px "Arial Black", Arial, sans-serif`;','let fs = Math.round(c.height * 0.62); const ft = (n: number) => `900 ${n}px "Arial Black", Arial, sans-serif`; g.font = ft(fs); while (g.measureText(text).width > c.width * 0.86 && fs > 12) g.font = ft(--fs);')])
sub('cast.ts',[('lid: 0.12, mouth: "smile", mouthTilt: 0.16, mouthScale: 1.25, brows: { ang: 0.16, height: 0.07 }','lid: 0.7, mouth: "smile", mouthTilt: 0.14, mouthScale: 1.35, brows: { ang: -0.14, height: 0.06 }')])
