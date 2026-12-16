"""contact sheets of a film: every n frames, several pages + loop strip. python pp_sheets.py video outprefix step cols rows w"""
import sys,subprocess,os,glob,shutil
from PIL import Image,ImageDraw
v,o,n,c,r,w=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7]); t=o+'_tmp'; shutil.rmtree(t,ignore_errors=True); os.makedirs(t); h=w*16//9
subprocess.run(['ffmpeg','-v','error','-i',v,'-vf',f"select='not(mod(n\\,{n}))',scale={w}:{h}",'-fps_mode','passthrough','-q:v','3',t+'/c_%04d.jpg'],check=True)
f=sorted(glob.glob(t+'/c_*.jpg'))
for p in range(0,len(f),c*r):
    q=f[p:p+c*r]; S=Image.new('RGB',(c*w,((len(q)+c-1)//c)*h)); D=ImageDraw.Draw(S)
    for i,x in enumerate(q): X,Y=i%c*w,i//c*h; S.paste(Image.open(x),(X,Y)); D.rectangle([X,Y,X+38,Y+13],fill='black'); D.text((X+2,Y+1),f'f{(p+i)*n}',fill='yellow')
    S.save(f'{o}_p{p//(c*r)+1}.jpg',quality=86)
subprocess.run(['ffmpeg','-v','error','-i',v,'-vf',f"select='gte(n\\,1922)+lte(n\\,5)',scale=150:-1",'-fps_mode','passthrough',t+'/l_%03d.jpg'],check=True)
l=sorted(glob.glob(t+'/l_*.jpg')); l=l[6:]+l[:6]; S=Image.new('RGB',(150*9,267*2))
for i,x in enumerate(l): S.paste(Image.open(x).resize((150,267)),(i%9*150,i//9*267))
S.save(o+'_loop.jpg',quality=88); print(len(f),len(l)); shutil.rmtree(t)
