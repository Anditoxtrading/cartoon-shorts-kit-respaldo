from pathlib import Path
d=Path(__file__).parent
def edit(file,*pairs):
 s=(d/file).read_text(encoding='utf-8-sig')
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 (d/file).write_text(s,encoding='utf8')
edit('cine.ts',('tufts:4,amp:.088','tufts:3,amp:.045'),('tufts:4,amp:.1','tufts:3,amp:.053'),('let X=.79','let X=.729'),('cover?1.57:1','cover?1.28:.87'),('cover?1.175:X+.218,(cover?.872:.945+.156*lift)','cover?1.216:X+.307,(cover?.814:.897+.122*lift)'),('cover?.431:.31','cover?.334:.278'),('family?-.344:shop?-.359:-.242','family?-.402:shop?-.39:car?-.31:-.334'),('toy.position.set(car?.03:0','toy.scale.setScalar(.807);toy.position.set(car?.03:shop||family?0:.026'),('toy.rotation.z=tilt','toy.rotation.z=tilt'),('reach(a,\'L\',toy.localToWorld(new T.Vector3(-.142,.233,.033)).toArray(),.93)',"""reach(a,'L',[X-.248,.887+.038*sin(f*.139),.072])
 if(lab&&f<438){
 let q=on(f,317,353)*(1-on(f,396,425))
 reach(a,'R',toy.localToWorld(new T.Vector3(-.04,.328,.16+.133*(1-on(f,364,403)))).toArray(),q)
 }
 if(end)reach(a,'R',toy.localToWorld(new T.Vector3(-.066+.12*cos(2.09*on(f,1623,1652)),.325,.114+.12*sin(2.09*on(f,1623,1652)))).toArray(),1-on(f,1655,1674))
 """),('family?3:5,.372','family?3:5,.392'),("if(family)a.pose.head!", "if(family)a.pose.head!"))
edit('juguetes.ts',('group(root,.114,.325,-.068)','group(root,-.16,.325,-.009)'),('let lever=','b(a,gold,-.113,.325,0,.106,.025,.025,M)\n let lever='),('b(a,gold,-.113','b(root,gold,-.113'),('b(root,gold,-.113,.325,0,.106,.025,.025,M)','c(leverDummy(),gold,-.113,.325,0,.025,.106,.025,M).rotation.z=A').__class__ if False else ('c(lever,oak,.092','c(lever,oak,-.092'),('b(lever,gold,.042','b(lever,gold,-.042'),('new T.Vector3(.092','new T.Vector3(-.092'),('const lid=group','bake(lever);const lid=group'),('b(root,gold,-.113,.325,0,.106,.025,.025,M)','let shaft=group(root);b(shaft,gold,-.113,.325,0,.106,.025,.025,M);bake(shaft)'),('wheel.rotation.x=crank(f)*.59','wheel.rotation.x=crank(f)*.59+.13*on(f,1200,1309)+.049*force'),('arm.position.set(f<1438?-.18','arm.position.set(f<1438?-.18'),('-.016*force,0)','-.016*force+.018*(1-on(f,1200,1235)),0)'))
edit('tomas.ts',('[1.4,1.76,5.55,1,1.61,3.62,54]','[1.06,1.72,5.89,1.013,1.677,3.62,54]'),('[1.62,1.62,5.16,.96,1.56,3.7,52]','[1.57,1.63,5.6,.986,1.58,3.7,53]'),('[1.13,1.51,5.25,.98,1.48,3.68,49]','[.72,1.55,5.87,1.02,1.65,3.66,51]'),('[1.61,1.55,5.48,.95,1.57,3.6,48]','[1.66,1.85,6.11,.986,1.6,3.6,48]'),('[.24,1.24,1.39,.015,1.11,.09,44]','[-.084,1.31,1.64,-.106,1.13,.09,48]'),('[.06,1.35,1.59,-.067,1.14,.05,45]','[.018,1.38,1.92,-.113,1.145,.05,45]'),('1.71,-.08,1.16','1.89,-.115,1.16'),('1.096,.46,.03,1.087','1.036,.49,.03,1.027'),('-.18,1.34,2.71','-.18,1.44,2.71'))
edit('salas.ts',('x,1.83,-.68','x,2.022,-.68'),('x,1.93,-.68','x,2.12,-.68'),('x,1.81,-.5','x,2.016,-.5'),('if(car){','if(car){'),('b(p,red,0,.23,-.44,3.55,.17,.75','b(p,red,0,.23,-.98,3.55,.17,.32'))

