from pathlib import Path
d=Path(__file__).parent
def change(name,subs):
 p=d/(name+'.ts')
 s=p.read_text(encoding='utf-8-sig')
 for a,b in subs:
  if a not in s:print('Missing',a[:50])
  s=s.replace(a,b)
 p.write_text(s,encoding='utf-8')
change('set',[('s*.697,1.06,1.03','s*(s>0?.986:.806),1.06,1.03'),('s*1.13,1.17','s*1.13,1.17')])
change('film',[
("styles[0].mark={t:'mustache'}","""styles[0].mark={t:'mustache'}
styles[0].hair={color:'#54271b',theta:1.07,tufts:5,vol:.12,amp:.097}
styles[2].mark={t:'mustache'}"""),
("let a of actors)disposeCharacter(a)","let a of actors){a.traverse((o:any)=>{if(o.material?.userData.spectral)o.material.dispose()});disposeCharacter(a)}"),
('1.22,tufts:7','1.39,tufts:3'),
('pend.position.set(.365,2.08,.204)','pend.position.set(.262,2.079,.139)'),
('pend.rotation.z=.52','pend.rotation.z=.294'),
("const flare=glow", """const sparks=[-1,1].map(i=>glow(handClock,i*.249,.32,.88,.59,'#fff8b6',.95))
 const flare=glow"""),
("const right=mayor||woman&&f>=227||student","const right=mayor||woman&&f>=218||student"),
("let anchor=right?'R':'L' as 'R'|'L'","let anchor=right?'R':'L' as 'R'|'L'"),
("reach(owner,anchor as any,[px,py-.89*rad,.241])","""reach(owner,anchor as any,[px,py-1.052*rad,.225])
 if(woman){let other=right?a:b;reach(other,right?'L':'R',[px,py-1.052*rad,.225],on(f,194,214)*(1-on(f,220,239)))}"""),
("position.y+=rad*.89","position.y+=rad*1.052"),
("lid.visible=woman&&f<265;lid.rotation.y=PI*.91*on(f,226,254)","lid.visible=woman;lid.rotation.y=PI*1.48*on(f,226,254)"),
("let turn=woman?on(f,251,278):mayor?on(f,632,682)+on(f,1314,1341)+on(f,1754,1799):0","let turn=woman?on(f,251,278):mayor?on(f,632,682)+on(f,1314,1341)+on(f,1754,1799):0"),
("let dark=gear", """sparks.forEach((g,i)=>{g.visible=ending&&f>=1900&&f<1941;g.material.opacity=Math.pow(Math.max(0,cos((f-1906)*PI/6)),5)*.93})
 let dark=gear"""),
("'#073448'","'#136589'"),
("h=.063*rise+.0001","h=.063*rise+.0001"),
("pt.z+.097,h,f,'fear'","pt.z+.097,h,f,f>=1952?'shock':'fear'"),
("h*.704,py+h*(.74+.338*tap),pt.z+.097+h*.49","h*.72,py+h*(.464+.323*tap),pt.z+.097+h*(.414+.22*tap)"),
("reach(b,'L',[px+.071+.054*cos(turn*PI*4),py+.18+.026*sin(turn*PI*4),.242],g)","""reach(b,'L',[px+.057+.036*cos(turn*PI*4),py+.162+.018*sin(turn*PI*4),.291],g)
 b.pose.elbowPoleL=[1,-.9,.84]"""),
("1.259-.128*k","1.254-.105*k"),(".303-.283*k",".367-.192*k"),
("c.rotation.x=-k*1.18","c.rotation.x=-k*.44"),
("if(f>=400&&f<466)reach","if(woman&&f>=218&&f<241)coins[0].visible=false; if(f>=400&&f<466)reach"),
("0,1.342","0,1.342"),
("if(f>=110&&f<137)handClock.visible=false","if(f>=110&&f<137)handClock.visible=false"),
("a.pose.head!.tilt=.07*sin(f*.08)+.15*on(f,1832,1873)","a.pose.head!.tilt=.07*sin(f*.08)+.15*on(f,1832,1873);if(opening&&!thumb)a.pose.face={eyes:'O',mouth:'smile',brows:{ang:.12,height:.025},blink:on(f,58,61)*(1-on(f,61,65))}")
])
change('vuelo',[
('212,.52,1.6,1.98,.28,1.306,-.11,56','212,.198,1.6,2.23,.206,1.389,-.11,58'),
('720,.11,1.581,1.63,-.247,1.433,-.17,52','720,.11,1.581,2.114,-.031,1.33,-.17,58'),
('746,.07,1.558,1.207,-.273,1.493,-.16,50','746,.07,1.558,1.651,-.157,1.394,-.16,57'),
('1085,-.7,.812,3.98','1085,.239,1.63,3.29'),
('1190,-1,1.13,3.92','1190,-.296,1.33,3.118'),
('1975,.062,1.444,.518,.061,1.413,.337,58','1975,.067,1.466,.62,.069,1.431,.337,57'),
('[-118,.12,1.575,2.488,-.047,1.262,.19,61,1]','[-118,-.258,1.535,1.794,-.234,1.416,.038,57,1]'),
('970,','970,'),
('974,2.48,1.62,6.2','974,1.82,1.8,5.1'),
('1012,-.4,3.34,5.64','1012,.089,3.34,5.12'),
('1052,-2.2,1.5,4.32','1052,-1.548,1.674,3.117'),
('822,-1.12,1.302,4.056','822,-.978,1.302,4.182'),
('841,-.067,1.72,3.734','841,.256,1.921,3.734'),
('1.37,2.25','1.37,2.25'),
('1477,-.02,1.28,-5.136','1477,-.02,1.28,-4.842'),
('1530,.135,1.411,-5.18','1530,.135,1.411,-4.94')])
change('lugares',[
("box(p,'#ffffff',0,8,-31,57,34,.08,'sky')","box(p,'#ffffff',0,16,-31,119,67,.08,'sky')"),
("box(p,'#ffffff',0,22,-30,63,29,.08,'sky')",""),
("box(b,'#071622',0,1.597,1.843,2.642,3.29,.087)","""box(b,'#175268',0,1.597,1.843,2.642,3.29,.087,'lit')
 for(let j=0;j<3;j++)for(let i=-1;i<2;i++){clock(b,i*.853,.552+j*.926,1.893,.369,(j+i+3)%3)}"""),
("let g=place(add(j,x,y,z,d,f,'shock',f*.088,1,.21),0)","let g=place(add(j,x,y,z,d,f,'shock',f*.088,1,.21),0)"),
("m.opacity=.44;m.depthWrite=false;m.blending=T.AdditiveBlending;m.color?.set('#68fcff')","m.opacity=.72;m.depthWrite=true;m.color?.set('#5cffff')"),
("let k=on(f,920,978),x=-2.275+2.044*k,z=-1.692+.825*k","let k=on(f,920,974),x=-2.275+2.08*k,z=-1.692+2.44*k"),
("k*5.734","k*8.336"),
("a.pose.turn=.84*on(f,920,932)","a.pose.turn=.61*on(f,920,932);a.pose.head!.turn=Math.atan2(cam.position.x-x,cam.position.z-z)"),
("1.37,.506","1.003,.506"),
("if(f>=974&&f<1119&&i===17)continue","if(i===17||i===18||i===13)continue"),
("mats,canvas","mats,canvas"),
("const coffee=group(p","const coffee=group(root"),
("const steam=Array","bake(coffee);const steam=Array"),
("doors.forEach((o,i)=>","coffee.visible=f<907;bike.visible=f<907;doors.forEach((o,i)=>"),
("steam.forEach((o,i)=>{let","steam.forEach((o,i)=>{o.visible=f<907;let"),
("const light=new T.PointLight","const cupLight=new T.PointLight('#ffda9c',4.36,5);root.add(cupLight);cupLight.position.set(-.01,2.39,3.973);const light=new T.PointLight"),
("for(let j=-1;j<4;j++)for(let i=-3;i<=3;i++){","for(let j=-1;j<4;j++)for(let i=-3;i<=3;i++){"),
("if(f>=1478){let k=on(f,1493,1530),a=add(0,-.59-k*.53","if(f>=1478){let k=on(f,1493,1530),a=add(0,-.546-k*.61"),
("let k=((f+11*i)%60)/60","let k=f>1415?on(f,1415+(i%10),1461+i%14):((f+11*i)%60)/60")])

