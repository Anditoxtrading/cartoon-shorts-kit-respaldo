from pathlib import Path
import time,subprocess as sp,json,shutil,sys
p=Path('out/muneca_edison');d=Path(__file__).parent
def wait(f):
 for i in range(400):
  if f.exists() and f.stat().st_size>1000000:return
  time.sleep(1)
 raise RuntimeError(f)
movie=Path('deliver/La_muneca_que_perdio_la_voz.mp4')
wait(movie)
with open(d/'avisos.log','w') as out:
 code=sp.call([sys.executable,'checkers/flaw_scan.py',str(p/'revision.mp4'),str(p/'flaws'),'--meta',str(d/'flaw_meta.json'),'--sheets','6','--print','4'],stdout=out,stderr=sp.STDOUT)
print('Resultado detector',code,flush=True)
sp.run([sys.executable,str(d/'revision.py'),'avisos'],check=True)
wait(p/'version2.mp4')
shutil.copyfile(p/'version2.mp4',movie)
print('verificando versión final',flush=True)
with open(d/'niveles.log','w') as out:
 sp.run(['ffmpeg','-hide_banner','-nostats','-v','info','-i',str(movie),'-vn','-af','ebur128=peak=true:framelog=verbose','-f','null','-'],stderr=out,check=True)
sp.run([sys.executable,str(d/'revision.py')],check=True)
print('revision terminada')
