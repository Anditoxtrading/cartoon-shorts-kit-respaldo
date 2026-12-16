from pathlib import Path
import json
d=Path(__file__).parent
c=json.loads((d/'audio/captions_es.json').read_text(encoding='utf8'))
rows="""ordenó|Señal del inventor, cuerda tensa|Subir de sus ojos a la polea|Firmeza, crujido
Abajo|Espectadores levantan la vista|Picado desde el borde|Sorpresa, pasos
cargas|Cajas de taller pasan ante los obreros|Barrido a la zona de carga|Esfuerzo, torno
caía|Ejemplo con una caja que se precipita|Seguir caja hasta el suelo|Susto, madera
vida|Un operario retira el pie|Acercamiento al zapato|Duda, roce
mecanismo|Inventor coloca cubierta sobre el freno|Viaje a la mesa|Concentración, metal
demostrarla|Comprador cruza los brazos|De la mesa al rostro|Escepticismo, papel
subir|Entra y asciende por el pabellón|Órbita desde el suelo|Confianza, poleas
pequeña|Público se encoge en perspectiva|Picado desde el borde|Vértigo, aire
cortaran|Señal hacia el ayudante|Subida al travesaño|Decisión, silencio
fibras|El ayudante corta la cuerda|Detalle de fibras separándose|Tensión, golpe
detuvo|Baja solo unos centímetros, sombreros saltan en cadena|Descenso con la base|Sobresalto, clac
sujetando|Punta floja sobre la viga|Entrada al mecanismo|Intriga, roce
resorte|Resorte liberado y seguros hacia los dos rieles|Vista frontal sin cubierta|Revelación, clics
dientes|Peso sobre el diente de la guía|Macro lateral|Alivio, metal
firme|Alejarse hasta ver al inventor todavía arriba|Vuelo por el patio|Asombro, palmas
romperlo|Cuerda cortada a cuerda intacta|Empatar encuadre inicial|Sonrisa, crujido""".splitlines()
lines=[x for x in (d/'script_es.txt').read_text(encoding='utf-8-sig').splitlines() if x.strip()]
assert len(lines)==len(rows)
out="""# El ascensor que debía caer
Pabellón de exposición con bóveda de vidrio azul, cerchas de hierro verde, balcones, banderines carmín y lámparas de latón. Sol lateral y relleno frío. Piso de losas con alfombra, galerías y taller de carga. Elevador de roble, abrazaderas remachadas, polea y guías dentadas. Figuras del kit. Única exageración prevista en los sombreros. Subtítulo de una palabra en la franja del 67 al 75 %. Los tiempos de los gestos se ajustan a la palabra ancla.

| Frase | Fotograma | Ancla | Acción | Cámara | Reacción y sonido |
|---|---:|---|---|---|---|
"""
i=0
for n,(l,r) in enumerate(zip(lines,rows)):
 a=r.split('|')[0]
 j=next(k for k in range(i,i+len(l.split())) if a.lower() in c[k]['text'].lower())
 out+=f"|{n+1}|{c[j]['start']}|{r}|\n"
 i+=len(l.split())
assert i==len(c)
(d/'PRODUCCION.md').write_text(out,encoding='utf8')
print(len(c),c[-1])
