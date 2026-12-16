from pathlib import Path
import json
p=Path(__file__).parent
rows="""barcazas|1 Ras de agua → general|Inventor resuelto abre las tomas, espuma y gaviotas|Chorro, rueda
carcajada|2 Corte a cubierta, acercamiento|Capitán alza el sombrero, marineros se vuelven|Roce de fieltro
sombrero|2 Detalle inclinado|Señala el ala, barco sobre tejados en su imaginación|Silbido ascendente
océano|3 Vuelo continuo desde 20 m junto a la vela, baja por proa|Vigía agotado baja el catalejo, velas y espuma|Viento
tejados|3 Mismo vuelo, sale de proa y revela tejados al f520|Sonríe y apunta al molino y muelles|Campana
encallado|4 Corte al fondo, lateral|Sombra de quilla casi roza arena, peces huyen|Graves
barriles|5 Corte a cubierta, sigue carga|Dos hombres tensos bajan barril, inventor señala los cajones|Polea
subirlos|5 Acerca a manos|Incrédulos invierten el torno, barril vuelve|Trinquete
compuertas|6 Corte frontal a proa|Inventor gira las ruedas, se ven ambos costados|Clac
borde|6 Descenso al agua|Bordes se sumergen, piloto abre los ojos|Borboteo
tenedor|7 Corte a mesa, primer plano|Capitán sonríe y extiende palma, cocinero entrega cubiertos|Tintineo
levantar|7 Desliza hacia borda|Marinero duda y se asoma, sombrero queda en mesa|Crujido
cuerdas|8 Corte sumergido, órbita corta|Ambas cajas unidas bajo la quilla, burbujas y peces|Bajo acuático
bombas|9 Corte interior cálido, detalle|Marineros hacen fuerza, palancas y pistones echan agua|Bomba
hamaca|10 Corte al agua, sube con casco|Cajas ascienden y tensan sogas, la quilla gana altura|Tensión
medio|10 Sigue a superficie|Rostro asombrado sobre regala, escala de la subida|Salpicadura
sombrero|11 Corte mesa, retroceso|Remolque detrás, capitán resignado sala el ala y mira el tenedor|Salero""".splitlines()
h="""# Los camellos que levantaban barcos · 07
30 fps · vertical 9:16 · diez transiciones · lente vertical 87,7° salvo detalles a 74°. Una palabra en pantalla, reservar 67–75 % de altura. Reacción a +4 f, entorno a +6 f.
## Escenario
Bocana de Ámsterdam estilizada. Velero de roble con franjas bermellón y verde, lino crema, driza y bandera tricolor. Dos cajones de madera color miel con costillas, aros de hierro, válvulas rojas y cabos. Muelle con postes, barriles, rollos y herrajes. Al fondo fachadas escalonadas de ladrillo, ventanas con parteluces, molino, aves. Luz exterior de tarde con relleno azul, subsuelo acuático turquesa y sala de bombas ámbar. El plano de aprobación muestra la geografía del puerto sin reparto. Objetivo frente al 06, tres ambientes de luz frente a uno y diez cortes frente a doce. Revisar caminatas ampliadas y revisión externa.
## Desglose
|Frase y fotogramas|Ancla y efecto (f)|Plano y cámara|Actuación y entorno|Sonido|
|---|---|---|---|---|
"""
a=p/'audio'
words=json.loads((a/'words_es.json').read_text(encoding='utf8'))
sent=json.loads((a/'sentences_es.json').read_text(encoding='utf8'))
assert len(words)==213 and len(sent)==len(rows)
i=0
for s,r in zip(sent,rows):
 w,rest=r.split('|',1); j=i+len(s['text'].split())
 k=next(x for x in words[i:j] if w in x['w'].lower())
 h+=f"|{s['f0']}–{s['f1']} · {s['text']}|{w} · {round(k['a']*30)}|{rest}|\n"
 i=j
(p/'PRODUCCION.md').write_text(h+'|Bucle|Tras sombrero|Prolongar plano 1 hacia atrás 21 f|Cristales de sal enlazan con espuma de la toma, mismo encuadre y velocidad que f0|Chorro|\n',encoding='utf8')

