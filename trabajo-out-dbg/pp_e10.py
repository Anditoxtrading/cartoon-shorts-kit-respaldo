def sub(f,prs):
    f='shorts/pajaro_pintado/'+f; s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
sub('acting.ts',[('[lx, lz, hy, tilt] = laugh ? L3[ph]','lk = ramp(F, 98 + Math.floor((F - 98) / 6) * 6 - 1, 98 + Math.floor((F - 98) / 6) * 6 + 2), [lx, lz, hy, tilt] = laugh ? (F < 104 ? L3[ph] : L3[(ph + 2) % 3].map((v, j) => mix(v, L3[ph][j], lk)))')])
sub('world.ts',[('sweep: F >= 704 ? 0.1 : ph * 2 - 1','sweep: ((ph + 0.45) % 1) * 2 - 1')])
