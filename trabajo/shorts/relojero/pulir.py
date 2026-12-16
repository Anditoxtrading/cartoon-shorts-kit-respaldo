from pathlib import Path
d=Path(__file__).parent
def edit(n,a,b):
 p=d/n
 s=p.read_text(encoding='utf-8-sig')
 assert a in s,a
 p.write_text(s.replace(a,b),encoding='utf-8')
edit('lugares.ts','0,16,-31,119,67','0,41,-31,142,159')
edit('lugares.ts','coin(b,-s*1.146,1.238','if(s<0){coin(b,-s*1.146,1.238')
edit('lugares.ts',".088,.012,'lit');bake(b)",".088,.012,'lit')}bake(b)")
edit('lugares.ts','a.pose.face.eyesY=.086','a.pose.face.eyesY=.128;a.pose.head!.dy=.042;a.pose.lean=[.034*sin(i),-.138]')
edit('lugares.ts','1.535,.191,.252', '1.486,.191,.252')
edit('lugares.ts','a.pose.head!.tilt=.106','a.pose.footL.p[0]+=.074;a.pose.footR.p[0]-=.074;a.pose.head!.tilt=.106')
edit('lugares.ts','const glow1=glow',"""const foot=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:'#142532',transparent:true,opacity:.51}))
 root.add(foot);foot.position.set(0,1.49,.107);foot.scale.set(.238,.023,1)
 const glow1=glow""")
edit('lugares.ts','place(a,0);glow1','foot.position.x=a.x;place(a,0);glow1')
edit('lugares.ts','let k=f>1415?on(f,1415+(i%10),1461+i%14):((f+11*i)%60)/60','let k=f>1415?lerp(((1415+11*i)%60)/60,1,on(f,1415,1461+i%14)):((f+11*i)%60)/60')
edit('lugares.ts','if(f>=974&&f<1119||f>=1190','if(f>=907&&f<1119||f>=1190')
edit('lugares.ts','if(f<1119){let a=add','if(f>=974&&f<1119){let a=add')
edit('lugares.ts','if(i===17||i===18||i===13)continue','if([5,6,10,11,12,13,15,16,17,18].includes(i))continue')
edit('lugares.ts','const crowd=Array.from({length:19}', 'const crowd=Array.from({length:30}')
edit('lugares.ts','-2.37+Math.floor(i/5)*1.21','i>=20?-3.48-Math.floor((i-20)/5)*1.02:-2.37+Math.floor(i/5)*1.21')
edit('lugares.ts','if(f>=1347&&Math.abs(x)<.49)continue','if(f>=1347&&(Math.abs(x)<.49||i>=20))continue')
edit('lugares.ts','sky=glow(root,0,9.23','sky=glow(root,0,9.23')
edit('vuelo.ts','1714,1.63,2.061,2.19,1.68,1.829,0,63,1],[1734,1.85,1.951,1.473,1.68,1.89,0,61,0','1714,1.41,2.061,2.96,1.39,1.829,0,69,1],[1734,1.69,1.951,2.553,1.53,1.89,0,69,0')
edit('vuelo.ts','[1477,-.02,1.28,-4.842,0','[1477,-.09,1.28,-4.842,-.103')
edit('film.ts',"if(woman&&f>=218&&f<241)coins[0].visible=false;", """if(woman&&f>=218){let k=on(f,218,232);coins[0].visible=true;coins[0].position.set(.181,1.149-.092*k,.221+.143*k);coins[0].rotation.x=-.44-k*1.13}
 """)
edit('film.ts','S.p.visible=f<312||f>=400','S.p.visible=true')
edit('film.ts','if(f<304||f>=400)place(a)','place(a)')
edit('film.ts','c.position.x+=i*.064','c.position.x+=i*.053')
edit('film.ts','if(mayor||woman&&right)','if(mayor||woman&&right)')
edit('film.ts','[px+.057+.036*cos(turn*PI*4),py+.162+.018*sin(turn*PI*4),.291]','[px+.036+.027*cos(turn*PI*4),py+.171+.018*sin(turn*PI*4),.277]')
edit('film.ts','b.pose.elbowPoleL=[1,-.9,.84]','b.pose.elbowPoleL=[1,-.9,1.4]')
edit('film.ts','let rise=on(f,1857,1876),h=.063*rise+.0001','let rise=on(f,1857,1876),h=.063*rise+.002')
edit('film.ts','turn=woman?on(f,251,278)','turn=woman?on(f,251,278)')
edit('lente.ts','samples:4','samples:2')
edit('player.ts','  const blob=',"""  if(f>=1961&&f<1976||f>=1530&&f<1543){
    let t=f<1961?(f-1531)/12:(f-1968)/8
    d.globalAlpha=(f<1961?.58:.88)*Math.max(0,1-Math.abs(t));d.fillStyle=f<1961?'#ffd28b':'#b6f6ff';d.fillRect(0,0,W,H);d.globalAlpha=1}
  const blob=""")

