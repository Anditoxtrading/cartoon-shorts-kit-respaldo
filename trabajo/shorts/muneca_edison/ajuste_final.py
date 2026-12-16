from pathlib import Path
d=Path(__file__).parent
def change(k,a,b):
 p=d/(k+'.ts');s=p.read_text(encoding='utf-8-sig');assert a in s;p.write_text(s.replace(a,b),encoding='utf8')
change('tomas','[.31,1.49,1.79,.304,1.26,-.17,44]','[.224,1.49,2.07,.207,1.22,-.17,46]')
change('tomas','[-.06,1.36,2.48,-.024,1.124,0,45]','[-.06,1.36,2.79,-.024,1.124,0,46]')
change('cine','1.55*(1-t)','1.15*(1-t)')
change('cine','X-.248,.887','X-.175,.887')
change('cine','if(car)a.pose.hips[1]+=shake',"""if(car){
 a.pose.hips[1]+=shake
 reach(a,'L',[-.078,.845,.091])
 }""")
change('cine',"reach(a,'L',[X-.175","if(!car)reach(a,'L',[X-.175")
change('juguetes','let open=f>=1616','let open=f>=1170&&f<1200?on(f,1170,1193):f>=1616')
change('juguetes','bake(scar)',"""bake(scar)
 const flecks=Array.from({length:16},(_,i)=>{
 let g=group(p);ball(g,i%2?'#ffeba0':'#ffc562',0,0,0,.016,.03,.009);bake(g);return g
 })
 const glint=glow(p,0,.294,.217,.28,'#ffde8c',.22)""")
change('juguetes','const force=pulse(f)',"""const force=pulse(f)
 glint.position.x=f<1438?-.48+.81*on(f,1200,1309):.08+.042*force
 glint.material.opacity=f<1438?.21+.073*sin(f*.1):.13+.41*force
 flecks.forEach((g,i)=>{
 const t=(f-1449-i*9.5)%38/38
 g.visible=t>=0&&t<.87
 g.position.set(.08+sin(i*19)*t*.38,.239+.36*t-1.16*t*t,.225+t*.39)
 g.rotation.set(3*t,i*t,6*t);g.scale.setScalar(1.35-1.5*t)
 })""")
change('juguetes','+.13*on(f,1200,1309)','+.18*on(f,1200,1309)')
change('cine','cover?1.216','cover?1.162')
change('tomas','[1.57,1.63,5.6,.986,1.58,3.7,53]','[1.53,1.68,5.81,.976,1.64,3.7,53]')
change('player','gl.shadowMap.needsUpdate=now!==last','gl.shadowMap.needsUpdate=now!==last')

