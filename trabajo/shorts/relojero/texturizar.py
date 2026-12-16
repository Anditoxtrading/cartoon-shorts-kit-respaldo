from pathlib import Path
d=Path(__file__).parent
s=(d/'vista_original.ts').read_text(encoding='utf-8-sig')
s="import {superficies,crystal,shade,books} from './acabados'\n"+s
s=s[:s.index(' mats.metal=new')]+s[s.index(' for(let n=0;n<3;n++)mats'):];s=s.replace("function city(p:T.Group){","function fondo(){").replace(" box(p,'#ffffff',0,9,-52","}\nfunction city(p:T.Group){\n box(p,'#ffffff',0,9,-52")
s=s.replace("paint();enamel()","paint();enamel();fondo();await superficies(scene,gl)")
s=s.replace(" return q\n}\nfunction cog"," crystal(q)\n return q\n}\nfunction cog")
s=s.replace("4.2,.198,.259,'wood'","4.2,.198,.259,'desk'").replace("i===1?'metal':'lime'","i===1?'metal':i===2?'linen':'leather'").replace("#0e5254","#14605b")
s=s[:s.index(" for(let j=0;j<3;j++){let r=.327")]+""" shade(q)
"""+s[s.index(" }else{\n for(let i=0;i<4;i++){"):]
s=s.replace(".59,.015,.416,'wood')",".59,.015,.416,'leather')\n books(v,i)")
s=s.replace("mats.glass=new T.MeshBasicMaterial({color:0x8bdbff,transparent:true,opacity:.31});","")
s=s.replace("2.56,11.95,2.52,'lime'","2.56,11.95,2.52,'masonry'").replace("box(q,brass,0,y,0,3.03,.195,3.04)","box(q,'#986548',0,y,0,3.03,.195,3.04,'stone')")
s=s.replace("cone(q,i===1?'#167077':'#153857',0,3.5+i*.69,0,r,2.1)","cone(q,i===1?'#1c606b':'#234365',0,3.5+i*.69,0,r,2.1,r,'roof')")
s=s.replace(" clock(q,0,0,1.34,1.025,0)", """ for(let x of [-1.05,-.89,-.72,-.55,-.38,-.21,0,.21,.38,.55,.72,.89,1.05]){
 cyl(q,gold,x,1.77,1.39,.038,.51,.038,'metal')}
 for(let y of [1.585,2.014])box(q,gold,0,y,1.39,2.56,.045,.06,'metal')
 for(let x of [-1.12,0,1.12]){
 for(let y of [1.6,2.4])cyl(q,brass,x,y,1.14,.293,.13,.293,'metal')
 for(let y of [-1.44,-3.82])box(q,'#b17b50',x,y,1.41,.14,.35,.32,'stone',0,-.35)}
 for(let x of [-1.04,1.04])for(let y of [-.94,.94])box(q,gold,x,y,1.35,.165,.165,.08,'metal',PI/4)
 clock(q,0,0,1.34,1.025,0)""")
s=s.replace("1.3,.3)","1.3,.3,'masonry')").replace("'#906db2',.029","'#a18caa',.034")
s=s.replace("mats['dial'+n]=new T.MeshBasicMaterial","mats['dial'+n]=new T.MeshBasicMaterial")
s=s.replace(" const ink=night?", """ for(let j=0;j<145;j++){c.strokeStyle=j%2?'#facc7414':'#27112b17';c.lineWidth=1.4;c.beginPath();c.arc(0,0,19+j*3.18,0,7);c.stroke()}
 const ink=night?""")
s=s.replace("1.15))","1.05))").replace("'#ffdcac',2.03","'#ffddb4',1.56").replace("key.position.set(-4,7,3)","key.position.set(-5,5,3.5)").replace("key.shadow.normalBias=.007","key.shadow.radius=3.0;key.shadow.normalBias=.003")
s=s.replace("light(-.72,1.82,1.13,'#ffac49',3,2.7);glow(scene,-.72,1.85,1.19,1.32,'#ffab45',.66)","""light(-.66,1.815,1.18,'#ffb658',1.67,2.8);glow(scene,-.69,1.857,1.3,1.36,'#ffab45',.46)
 const fill=new T.SpotLight('#ffdb90',4.15,3.9,1.02,.82,2);fill.position.set(-.631,1.838,1.128);fill.target.position.set(-.17,1.052,1.61);fill.castShadow=true;fill.shadow.mapSize.set(1024,1024);fill.shadow.camera.near=.062;fill.shadow.normalBias=.0015;fill.shadow.bias=-.00032;fill.shadow.radius=2.1;scene.add(fill,fill.target)
 light(.18,5.04,-9.67,'#ffad47',4.5,3.9)
 glow(scene,.19,5.04,-9.5,3.4,'#ffac35',.67)
 glow(scene,-1.85,2.6,-6.34,6.7,'#ffad4e',.32)""")
s=s.replace("light(.71,1.98,2,'#fca046',.76,1.5)","light(.71,1.98,2,'#fcd9ab',.59,1.5)")
s=s.replace("0,1.658,.67,.35","0,1.659,.58,.29").replace(".45,1.597,.39,.35",".45,1.597,.34,.32")
s=s.replace("const gold='#ffbb50'","const gold='#ffd177'").replace("0,1.342,1.65","0,1.342,1.65")
(d/'film.ts').write_text(s,encoding='utf-8')

