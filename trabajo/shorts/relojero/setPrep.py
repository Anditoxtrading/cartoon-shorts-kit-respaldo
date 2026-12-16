from pathlib import Path
d=Path(__file__).parent
a=(d/'escenario.ts').read_text(encoding='utf-8-sig')
a=a.replace("function clock(","export function clock(").replace("function cog(","export function cog(").replace('const rim=','export const rim=').replace('const coin=','export const coin=')
a=a.replace('min=10){','min=10,moving:T.Group[]|null=null){').replace(' let b=group(q);b.rotation.z',' let b=group(q);if(moving) moving.push(b);b.rotation.z')
a=a.replace('function city(p:T.Group){','function city(p:T.Group,moving:T.Group[]){').replace('clock(q,0,0,1.34,1.025,0)','clock(q,0,0,1.34,1.025,0,10,10,moving)')
a=a[:a.index(' let q=group(p,0,1.342')]+a[a.index(' for(let s of [-1,1]){\n let q=group(p,s*.697'):]
a=a.replace('export async function film','export async function studio').replace(' const p=group(scene);city(p);room(p);table(p);bake(p)',''' const root=group(scene),env=group(root),p=group(root),moving:T.Group[]=[]
 city(env,moving);for(let b of moving){root.attach(b);bake(b)};bake(env)
 room(p);table(p);bake(p)
 const desk=group(root)
 for(let i=0;i<8;i++)box(desk,i%2?'#246577':'#184557',0,1.09+i*.42,-2.65,3.2,.407,.07,'wood')
 bake(desk)''').replace('[[0,1.68,.64,.36],','[['+'0,1.68,.001,.001],').replace('scene.add(shade)','root.add(shade)').replace('glow(scene','glow(root').replace('scene.add(l)}','root.add(l)}').replace('scene.add(fill,fill.target)','root.add(fill,fill.target)')
a=a.replace(' return (_f:number)=>{}',' return {root,env,p,moving,desk,key,fill}')
(d/'set.ts').write_text(a,encoding='utf8')
p=d/'player.ts'
a=p.read_text(encoding='utf-8-sig').replace('draw(f);renderLens()','renderLens(draw(f))')
p.write_text(a,encoding='utf8')

