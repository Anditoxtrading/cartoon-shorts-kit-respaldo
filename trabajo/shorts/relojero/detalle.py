from pathlib import Path
d=Path(__file__).parent
s=(d/'film.ts').read_text(encoding='utf-8-sig')
s=s.replace("'#ffad47',4.5","'#ffad47',2.3").replace("3.4,'#ffac35',.67","3.05,'#ffac35',.39").replace("6.7,'#ffad4e',.32","6.7,'#ffad4e',.24")
s=s.replace("1.05))",".91))").replace("1.67,2.8","1.48,2.8").replace("4.15,3.9","3.25,3.9")
s=s.replace("const path=new T.CatmullRomCurve3", """for(let side of [-1,1]){
 let stand=group(p,side*.112,1.06,1.686)
 cyl(stand,'#6c3e2a',0,.014,0,.087,.028,.094,'desk')
 cyl(stand,gold,0,.026,0,.084,.006,.09,'metal')
 box(stand,brass,0,.045,0,.028,.07,.035,'metal',side*-.25,.24)
 orb(stand,gold,0,.063,.028,.042,.047,.04,'metal')
 }
 for(let i=0;i<4;i++)rim(w,0,0,-.116+i*.028,1.061,i%2?brass:gold,true)
 const path=new T.CatmullRomCurve3""")
s=s.replace("b.scale.z=.051;b.scale.y=.014","b.scale.z=.059;b.scale.y=.015")
s=s.replace("i%2?'#a35634':'#96422b'","i%2?'#91472e':'#77341d'")
s=s.replace("cyl(lens,cream,0,0,0,.277,.022,.277,'glass')","obj(lens,new T.SphereGeometry(.5,56,18),cream,0,0,0,.277,.044,.277,'glass')")
s=s.replace("for(let i=0;i<115;i++)glow","for(let i=0;i<180;i++)glow").replace(".011+rnd()*.036,'.",".011+rnd()*.036,'.")
s=s.replace("0,1.659,.58,.29","0,1.68,.64,.36")
s=s.replace("const w=clock(q,0,0,0,.278,1)","const w=clock(q,0,0,0,.278,1)")
s=s.replace('360,.57,.086','360,.535,.068').replace('min/30,.76,.061','min/30,.649,.044').replace('[.88,.85,.014','[.88,.714,.012').replace('w*2,w*2,.031','w*1.56,w*1.56,.031')
(d/'film.ts').write_text(s,encoding='utf8')
p=d/'player.ts'
x=p.read_text(encoding='utf-8-sig')
if "from './lente'" not in x:x="import {lens} from './lente'\n"+x.replace(' const loop=', ' const renderLens=lens(gl,scene,cam)\n const loop=').replace("draw(f);gl.render(scene,cam)","draw(f);renderLens()")
p.write_text(x,encoding='utf8')


