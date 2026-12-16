"""Bakes tileable colour + normal maps (1024 px) for kit/real_materials.ts: real CC0 photos plus procedural relief (blocks, tiles, cobbles).

    python scripts/bake_textures.py --photos my_photos --out public/my_short/tex      -> <name>_col.jpg, <name>_nor.jpg and out/baked.jpg (look at it once)

--photos: one folder per Poly Haven texture (CC0, polyhaven.com), each with Diffuse.jpg and, where marked *, Displacement.jpg:
    white_plaster_rough_01  rocky_trail*  rough_wood  weathered_planks*  reed_roof_04  leafy_grass*  sparse_grass
Makes: ashlar trim cobble clay slate lead plaster beam plank thatch grass dirt. For another place change the colour ramps in `paint`,
the number of courses and the block sizes; keep the method (photo detail without its stains + drawn relief + soot). Needs opencv-python and scipy.
"""
import argparse, os
import numpy as np, cv2
ap=argparse.ArgumentParser(); ap.add_argument('--photos',required=True); ap.add_argument('--out',required=True); ap.add_argument('--seed',type=int,default=1643); ARG=ap.parse_args()
A=ARG.photos.rstrip('/')+'/'; OUT=ARG.out.rstrip('/')+'/'; N=1024; os.makedirs(OUT,exist_ok=True); os.makedirs('out',exist_ok=True)
rng=np.random.default_rng(ARG.seed)
def ph(n,f='Diffuse',k=1):
    im=cv2.imread(f'{A}{n}/{f}.jpg'); assert im is not None, f'missing photo {A}{n}/{f}.jpg'; im=im.astype(np.float32)/255; im=im[...,::-1]
    if k>1: im=np.tile(cv2.resize(im,(N//k,N//k),interpolation=cv2.INTER_AREA),(k,k,1))
    return im
lum=lambda x: x@np.array([.3,.59,.11],np.float32)
def detail(n,k=1,s=40):  # photo luminance without its big stains, mean 0
    l=lum(ph(n,k=k)); t=np.tile(l,(3,3)); b=cv2.GaussianBlur(t,(0,0),s)[N:2*N,N:2*N]; d=l-b; return d/ (d.std()+1e-6)
def blur(x,s): return cv2.GaussianBlur(np.tile(x,(3,3)),(0,0),s)[N:2*N,N:2*N]
def fbm(sizes=(256,128,64,32)):  # tileable noise 0..1
    o=np.zeros((N,N),np.float32)
    for i,s in enumerate(sizes):
        n=N//s; g=rng.random((n,n)).astype(np.float32); g=np.tile(g,(3,3)); g=cv2.resize(g,(3*N,3*N),interpolation=cv2.INTER_CUBIC)[N:2*N,N:2*N]; o+=g/(1.7**i)
    return (o-o.min())/(o.max()-o.min())
def nor(h,s):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*s; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*s; n=np.dstack([-dx,dy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return n*.5+.5
def save(name,c,h,s):
    cv2.imwrite(f'{OUT}{name}_col.jpg',(np.clip(c,0,1)*255).astype(np.uint8)[...,::-1],[1,90]); cv2.imwrite(f'{OUT}{name}_nor.jpg',(np.clip(nor(h,s),0,1)*255).astype(np.uint8)[...,::-1],[1,92])
rgb=lambda h: np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
def paint(cols,t): # t 0..1 -> ramp
    c=np.array([rgb(x) for x in cols]); f=np.clip(t,0,1)*(len(cols)-1); i=np.minimum(f.astype(int),len(cols)-2); k=(f-i)[...,None]; return c[i]*(1-k)+c[i+1]*k
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
pl,rk,pk=detail('white_plaster_rough_01'),detail('rocky_trail',2),detail('rough_wood')
# ---- ashlar: 8 courses, blocks of different length
H=np.zeros((N,N),np.float32); V=np.zeros((N,N),np.float32); rows=8; rh=N/rows
wob=3*(fbm((128,64))-.5)
for j in range(rows):
    cuts=np.cumsum(rng.uniform(.75,1.3,5)); cuts=cuts/cuts[-1]*N; off=rng.uniform(0,N); ed=np.concatenate([[0],cuts])
    m=(yy//rh==j); u=(xx+off+wob)%N; i=np.clip(np.searchsorted(ed,u,'right')-1,0,4); a=np.minimum(u-ed[i],ed[i+1]-u); b=np.minimum(yy%rh,rh-yy%rh); d=np.minimum(a,b)+wob
    H[m]=np.clip((d[m]-2.5)/7,0,1); V[m]=rng.random(5).astype(np.float32)[i[m]]
st=fbm(); chip=np.clip((fbm((64,32,16))-.72)*5,0,1); H=H*(1-.5*chip)
c=paint(['#9c5a48','#b56a52','#c47c5e','#cf9070','#b97258'],V*.75+.25*st); c=c*(1+.05*pl+.035*rk)[...,None]; c=c*(1-.25*(1-H))[...,None]*1; mortar=rgb('#a08470'); c=c*(H[...,None]*.85+.15)+mortar*((1-H)[...,None]*.85)
soot=np.clip((fbm((256,128,32))-.5)*2.2,0,1); c=c*(1-.22*soot)[...,None]; save('ashlar',c,blur(H+.07*pl+.05*rk,.7),3.0)
# ---- trim: pale dressed sandstone
t=fbm(); c=paint(['#b98a6c','#cfa584','#dcb898'],t)*(1+.05*pl+.03*rk)[...,None]; c*=(1-.2*soot)[...,None]; save('trim',c,blur(.1*pl+.07*rk,.8),2.4)
# ---- cobbles: jittered voronoi
n=13; pts=np.array([[(i+.5+rng.uniform(-.3,.3)+(j%2)*.5)/n*N,(j+.5+rng.uniform(-.28,.28))/n*N] for j in range(n) for i in range(n)]); P=np.vstack([pts+[a*N,b*N] for a in(-1,0,1) for b in(-1,0,1)]); from scipy.spatial import cKDTree
w=8*(fbm((64,32))-.5); D,I=cKDTree(P).query(np.dstack([xx+w,yy+w]),k=2); e=D[...,1]-D[...,0]; I0=I[...,0]%(n*n); H=np.clip((e-3)/22,0,1).astype(np.float32); H=np.sqrt(1-(1-H)**2)
v=rng.random(n*n).astype(np.float32)[I0]; c=paint(['#6f675f','#8d8172','#a2937d','#8a7f78','#b3a48c'],v)*(1+.07*rk+.04*pl)[...,None]; g=ph('rocky_trail',k=2)*.62; g[...,1]*=1.06; c=c*(.55+.45*H)[...,None]; k=np.clip(H*3,0,1)[...,None]; c=c*k+g*(1-k); save('cobble',c,blur(H*1.2+.04*rk,1.0),5.0)
# ---- roof tiles (clay) and slates: overlapping courses with a curved lower edge
def tiles(name,cols,n,rows,rad,moss):
    tw,th=N/n,N/rows; H=np.full((N,N),0,np.float32); V=np.zeros((N,N),np.float32); E=np.ones((N,N),np.float32)
    jit=rng.uniform(-.06,.06,(rows,n)); tone=rng.random((rows,n)).astype(np.float32)
    for j in range(rows+1):   # later rows sit under earlier (upper rows overlap lower ones): paint from bottom to top
        r=(rows-j)%rows; y0=(rows-j-1)*th; off=(r%2)*tw/2; u=(xx-off)%N; i=(u//tw).astype(int)%n; ux=(u%tw)/tw; y=(yy-y0)%N; L=th*(1.28+jit[r][i])-rad*th*(2*np.abs(ux-.5))**2.4
        m=(y<L); s=y/(th*1.28); hh=.35+.65*s+.16*np.sin(np.pi*np.clip(ux,0,1)); side=np.minimum(ux,1-ux)*tw; hh=hh*np.clip(side/2.5,0,1)
        H[m]=hh[m]; V[m]=tone[r][i][m]; E[m]=np.clip((L-y)/5,0,1)[m]
    sh=np.ones((N,N),np.float32); up=np.roll(H,7,0); sh-=.5*np.clip((up-H-.18)*2.2,0,1)
    c=paint(cols,V*.8+.2*st)*(1+.06*pl+.04*rk)[...,None]*sh[...,None]*(1-.15*soot)[...,None]; mm=np.clip((fbm((128,64,32,16))-.6)*4,0,1)*moss; c=c*(1-mm[...,None])+rgb('#7d8448')*(1+.1*rk)[...,None]*mm[...,None]; save(name,c,blur(H+.04*rk,.9),4.5)
tiles('clay',['#8a3f2c','#a9523a','#bd6a48','#c88058','#9c4a38'],12,10,.28,.55); tiles('slate',['#59636f','#6d7884','#7f8a92','#8c8f90','#626a78'],13,10,.04,.45)
# ---- lead roof with standing seams
u=(xx%(N/5))/(N/5); seam=np.exp(-((u-.5)*28)**2); lay=((yy+ (xx//(N/5))*211)%N)<6; H=seam*1.0+.05*pl-.3*lay; c=paint(['#75828f','#8f9ca6','#a9b3b8'],st)*(1+.05*pl)[...,None]*(1-.3*lay+.12*seam)[...,None]; streak=np.clip((blur(rng.random((N,N)).astype(np.float32),2)-.5)*9,-.5,.5); save('lead',c,blur(H,1.1),4)
# ---- plaster, oak beams, planks, thatch, grass
l=lum(ph('white_plaster_rough_01')); l=l/blur(l,120); big=np.clip((fbm((256,128))-.45)*1.8,0,1); c=paint(['#d9c6a0','#ece0c4','#f4ecd8'],.5+.5*(st-.5)+.12*pl)*(1+.035*pl)[...,None]*(1-.1*big)[...,None]; save('plaster',c,blur(.1*pl,.8),2.2)
c=lum(ph('rough_wood')); c=paint(['#1f1511','#4a3226','#6f4f3a','#8f6d50'],(c-.12)*1.9); save('beam',c,pk*.12,2.2)
c=ph('weathered_planks'); c=paint(['#1a0f0a','#5a3622','#8a5a36','#b5824f'],(lum(c)-.05)*2.5); save('plank',c,blur(lum(ph('weathered_planks','Displacement')),.8),7)
c=ph('reed_roof_04')[90:,:]; c=cv2.resize(c,(N,N)); fade=np.clip(yy/90,0,1)[...,None]; c=c*fade+np.roll(c,90,0)*(1-fade); c=np.clip(c*np.array([1.18,1.08,.86])*1.15,0,1); save('thatch',c,detail('reed_roof_04')*.12,2.6)
g=ph('leafy_grass'); s2=ph('sparse_grass'); c=paint(['#2f4a1c','#557a2c','#83a342','#b3bf62'],.12+lum(g)*1.05+.18*(fbm((256,128,64))-.5))*.9+.1*g; save('grass',c,lum(ph('leafy_grass','Displacement')),5)
c=ph('rocky_trail')*np.array([1.08,.98,.84]); save('dirt',c,lum(ph('rocky_trail','Displacement')),8)
n=['ashlar','trim','cobble','clay','slate','lead','plaster','beam','plank','thatch','grass','dirt']; S=np.zeros((2*300,6*300,3),np.uint8)
for i,k in enumerate(n): S[(i//6)*300:(i//6)*300+296,(i%6)*300:(i%6)*300+296]=cv2.resize(cv2.imread(f'{OUT}{k}_col.jpg'),(296,296),interpolation=cv2.INTER_AREA)
cv2.imwrite('out/baked.jpg',S); print('baked',len(n),'textures in',OUT)
