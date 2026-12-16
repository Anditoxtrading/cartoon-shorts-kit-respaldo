def sub(f,prs):
    f='shorts/pajaro_pintado/'+f; s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
sub('PajaroPintado.tsx',[
 ('{xf && <AbsoluteFill style={{ opacity: xf.k }}><Frame><FilmInner map={map} index={xf.prev} hold={xf.hold} /></Frame></AbsoluteFill>}','{/* the outgoing shot is a still of its last frame (out/dbg/pp_xf.sh makes them): a second live canvas frees the shared wood textures and turns floors black */ xf && !noFade && <AbsoluteFill style={{ opacity: xf.k }}><Img src={staticFile(`pajaro_pintado/xf_${xf.hold}.png`)} style={{ width: WIDTH, height: HEIGHT }} /></AbsoluteFill>}'),
 ('AbsoluteFill, Audio, continueRender','AbsoluteFill, Audio, Img, continueRender'),
 ('map?: number[] };\nexport const Film','map?: number[]; noFade?: boolean };\nexport const Film'),('audio = true, map })','audio = true, map, noFade = false })'),
 ('{ p: [h.hips[0]','{ p: [h.hips[0]') if False else ('r = 0.028 + 0.075 *','r = 0.022 + 0.05 *')])
# the tip never goes round the far side of the bird
sub('acting.ts',[('feather(b, frontier(paint),','feather(b, Math.min(0.42, frontier(paint)),')])
