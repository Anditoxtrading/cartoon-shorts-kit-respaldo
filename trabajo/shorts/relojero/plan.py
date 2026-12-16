from pathlib import Path
import json
d=Path(__file__).parent
plan="""vendió|Mostrador, reloj de bolsillo abierto sobre la palma. Sonrisa|Macro a medio, 60°, retirada. Cadena y tic. Sembrar esfera
rieron|Dos clientes se doblan y señalan el reloj. Ceja arriba|Corte al hombro, 74°, risa y muelle
hospital|La mujer deja moneda y señala la cruz del hospital. Angustia|Deslizar a la derecha, moneda contra madera
retrocedieron|Gira la corona. Esfera y torre retroceden diez marcas. Sorpresa|Subir a la ventana y volar a la torre, clics inversos
escondidas|El relojero baja la persiana y mira de reojo|Corte al taller nocturno con lámpara, listones
cinco|Comerciante desliza monedas, sonrisa pícara|Acercamiento al cajón, metal
quince|Estudiante cambia libros de brazo y recoge el reloj. Alivio|Corte en la mano, golpe de libros
hora|Alcalde impaciente. Aguja da una vuelta completa|Órbita 65° a esfera, cuerda en aumento
extraño|El péndulo se frena, alarma del relojero|Plano frontal, cae el tic
vacías|Persianas abiertas, adoquines vacíos|Corte amplio a calle, viento
caliente|Vapor de la taza en mesa de terraza|Descenso, tintineo
bicicleta|Rueda al aire, cuadro tumbado|Desplazamiento al suelo, radios
plaza|Echa llave y corre, se le vuela el sombrero. Pánico|Seguimiento hasta la plaza, pasos y llave
inmóviles|Los vecinos miran al cielo, el relojero frena|Ascenso sobre hombro, silencio de voces
allí|Mirada del relojero sigue las otras|Contrapicado por la torre, aire
tiempo|Cristal se llena con la luz de los minutos|Corte al mecanismo, trinquete
vivido|Silueta futura camina delante de un vecino, se desprende|Travelling lateral, eco de pasos
perdía|Corona gira, las siluetas viajan hacia la torre|Volar con la estela, succión
guardarlos|Los destellos entran por la cerradura|Acercamiento, grave
puerta|El relojero empuja las dos hojas, abre los ojos|Entrar a su lado, bisagras
cristal|Galería de esferas con dobles en movimiento. Asombro|Vuelo descendente a un cristal, tics y pasos
uno|Un soporte está vacío. El relojero palidece|Frenar en el hueco, silencio
vez|Dedos del alcalde dan otra vuelta|Corte de forma, crujido
golpeando|El relojero alza el reloj. Un doble golpea por dentro|Sobre hombro y macro, tres golpes
mismo|El doble ofrece los diez minutos con idéntica sonrisa|Atravesar el cristal, repetir encuadre inicial y tic""".splitlines()
script=(d/'script_es.txt').read_text(encoding='utf-8-sig').splitlines()
w=json.loads((d/'audio/captions_es.json').read_text(encoding='utf8'))
assert len(plan)==len(script)
s="""# El relojero que vendía minutos
Ficción. Voz original, 30 fps. Diseño previo a la animación. Subtítulos de una palabra al 71 % de altura. Mantener libres los ojos y el objeto de la frase.

## Escenario y luz
Taller de nogal y turquesa a la hora azul. Primer plano con herramientas, cadena, latón pulido y tapete cosido. Zona de acción entre mostrador y ventanal. Al fondo, arco con molduras, colección de relojes, cajones y lámparas. A través del vidrio, tejados de pizarra, ventanas de ámbar y torre de cobre recortada contra el cielo malva. Separar bruma fría exterior y luz local cálida. Detalle con geometría, juntas, veta y reflejos. Plaza con terraza y bicicleta. Galería interior de la torre con balcones y esferas luminosas. Motivo recurrente de estrella en el reloj y en la torre.

## Control propuesto
Conservar trazo y proporciones originales. Medir por fotograma distancia entre esfera y rostro durante la entrega y el cierre, además del control de manos del pueblo. Objetivo de giro fuera de cortes menor que 2,24 grados por fotograma. Comprobar el paso de la lente por cada marco. Las figuras tras el cristal son dobles de los vecinos.

|F inicial|Frase|Ancla|Acción y gesto|Cámara y sonido|
|---|---|---|---|---|
"""
i=0
for a,b in zip(script,plan):
 j=i+len(a.split())
 anchor=b.split('|')[0]
 k=next(x for x in w[i:j] if anchor in x['text'].lower())
 s+=f"|{w[i]['start']}|{a}|{anchor} · {k['start']}|{b.split('|',1)[1]}|\n"
 i=j
assert i==len(w) and all(a['start']<a['endExclusive'] for a in w)
(d/'PRODUCCION.md').write_text(s,encoding='utf8')
print(len(w),len(plan))

