from pathlib import Path
d=Path(__file__).parent
a=(d/'anden_original.ts').read_text(encoding='utf-8-sig')
a="import {cine} from './cine'\n"+a
a=a.replace('for(let f of cfg.frames){gl.render(s,cam)',"""const shoot=cine(s,cam,p,l,sun)
let pending=Promise.resolve()
let last=''
for(let f of cfg.frames){
 shoot(f)
 let now=f>=9000||f<128||f>=1741?'station':String([280,581,944,1124,1200,1616,1741].find(v=>f<v))
 gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=now!==last;last=now
 gl.render(s,cam)""")
a=a.replace("await send(f,await new Promise<Blob>(ok=>frame.toBlob(ok,'image/jpeg',.97)))","""const blob=await new Promise<Blob>(ok=>frame.toBlob(ok,'image/jpeg',.961))
await pending;pending=send(f,blob).then(()=>{})""").replace("await send('end'","await pending;await send('end'")
(d/'player.ts').write_text(a,encoding='utf8')

