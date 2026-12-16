import json,re,unicodedata
r=json.load(open('audio/toma.json',encoding='utf8'))
cuts=json.load(open('audio/cortes.json'))
def t(x):return round(x-sum(max(0,min(x,b/100)-a/100) for a,b in cuts),3)
def n(w):return re.sub(r'\W','',w.lower())
w=open('script_es.txt',encoding='utf-8-sig').read().split()
print([(a,b['w']) for a,b in zip(w,r) if n(a)!=n(b['w'])][:8])
for a in r:
 for k in 'ab':a[k]=t(a[k])
json.dump(r,open('audio/voice_es.json','w'))
rows="""Viajero sonríe con muñeca, retroceso al andén, silbato
En casa gira manivela, gesto perplejo, acercamiento al crujido
Inventor orgulloso coloca fonógrafo, cenital a través del torso
Mano da vueltas, niña fascinada, giro con el eje
Vendedor levanta muñeca, travelling entre cajas
Cliente se inclina riendo, contraplano
Vendedor sonríe y repite, corte a la mano
Cliente alza caja, barrido con campana
Cajas regresan, vendedor boquiabierto, retroceso
Familia acerca el oído, voz decreciente, fundido al vagón
Viajero mira al bulto, acercamiento con traqueteo
Corte al pecho, macro del surco, reflejo de ojos
Órbita con aguja y cilindro, vibración musical
Vagón sacude al viajero, empalme a raspado de cera
Rostro incrédulo, zoom a marca de la aguja
Rueda ocupa cuadro y enlaza con andén, silbato""".splitlines()
with open('produccion.md','w',encoding='utf8') as f:
 print('# Estación de 1890\nAndén de piedra, marquesina de hierro con faroles, equipaje de cuero, locomotora verde petróleo con latón, vapor iluminado, fondo industrial y cielo de tarde. Sincronizar baches y roces a un fotograma.\n\nSegundo | Texto | Acción, cámara y sonido\n---|---|---',file=f)
 i=0
 for l,row in zip(open('script_es.txt',encoding='utf-8-sig').read().strip().split('\n\n'),rows):
  print(r[i]['a'],l,row,sep=' | ',file=f);i+=len(l.split())
 print(i,r[-1])
