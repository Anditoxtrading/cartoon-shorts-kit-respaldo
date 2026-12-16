def sub(f,prs):
    f='shorts/pajaro_pintado/'+f; s=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8').write(s)
sub('extras.ts',[('right = k % 2 === 0, u','right = k % 2 === 0 || k === 3, u'),('h: 0.42, turn: g + 0.1','h: k < 4 && mad ? 0.48 : 0.42, turn: g + 0.1')])
sub('acting.ts',[('[830, [0.42, 0.86, 0.62], 6]','[830, [0.36, 0.56, 0.78], 6]')])
sub('PajaroPintado.tsx',[('r = 0.022 + 0.05 *','r = 0.02 + 0.042 *'),
 ('export type FilmProps','''/** the finished film: the caption-free master (out/pajaro_pintado_master.mp4, copied to public) + the captions of one language */
export const Final: React.FC = () => <AbsoluteFill><OffthreadVideo src={staticFile("pajaro_pintado/master.mp4")} muted /><Captions /></AbsoluteFill>;

export type FilmProps'''),('Audio, Img,','Audio, Img, OffthreadVideo,')])
sub('shots.ts',[('[713, [P + 0.4, 1.46, 0.22], [P + 0.39, 0.96, -0.33], 88], [748, [P + 0.4, 1.42, 0.12], [P + 0.39, 0.97, -0.33], 88]','[713, [P + 0.35, 1.46, 0.24], [P + 0.35, 0.96, -0.33], 88], [748, [P + 0.35, 1.42, 0.15], [P + 0.35, 0.97, -0.33], 88]'),
 ('[839, [P + 0.72, 1.4, 1.9], [P + 0.84, 1.2, -0.1]], [859, [P + 0.78, 1.4, 1.82], [P + 0.9, 1.2, -0.1]]','[839, [P + 0.8, 1.4, 2.0], [P + 0.92, 1.2, -0.1]], [859, [P + 0.95, 1.4, 1.95], [P + 1.07, 1.2, -0.1]]')])
sub('Root.tsx',[('</>);','  <Composition id="Final" component={Final} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />\n</>);'),('import { Film, type','import { Film, Final, type')])
