# Receta 01 – water_on_sand (EN CURSO)
Fecha: 2026-12-12 · Carpeta: shorts/water_on_sand/ · Duración: 61,3 s (1840 f a 30 fps) · Render: pendiente

## Idea y guion
- Idea: un hombre echa agua en la arena delante de una estatua gigante; la arena mojada reduce la fricción a la mitad (Fall et al., PRL 2014; pintura de la tumba de Djehutihotep).
- Hook: "Echó agua sobre la arena delante de una estatua gigante." (10 palabras)
- Gran exageración: la estatua se desliza como jabón, los hombres trotan, el capataz se come el polvo.
- Cierre en bucle: el último plano vuelve al encuadre del frame 0 (jarro vertiendo sobre la arena).
- Guion: español, 229 palabras, 21 frases, "Verás," al 8 %, mecanismo al 59,8 %. Método: references/script_rick.md + lista G de script.md.

## Voz
- Toma del usuario: 76 s en bruto → voice_prep.py: 28 pausas cortadas, tempo 1,058 → 61,04 s.
- Whisper `small` (el de voice_prep) se saltó los primeros 18 s y escribió mal palabras en español → transcribir con `medium`, sin VAD, desde un array numpy (el `av` instalado no acepta rutas) y ALINEAR al guion con difflib (214/229 palabras exactas, 15 interpoladas). Resultado: audio/words_es.json, audio/sentences_es.json.

## Set (lugar A, amanecer)
- Coloso sentado de piedra pintada (tocado dorado/lapislázuli, collar turquesa, faldellín blanco con panel plisado), trineo de madera pintada, 4 cuerdas de arrastre, franja mojada (decal 4 cm sobre la arena), arena pintada con ondas y guijarros, acantilado con puerta de tumba, dunas, 2 pirámides en la bruma, palmeras, banderines, letreros TOMB y WATER.
- Medidas del still final (1080x1920, set_dawn_1080.png): L50 62,3 · contraste 19,3 (objetivo ≥ 20, falta 0,7) · C90 44,9 (objetivo 25-41) · naranja-marrón 66 % (≤ 70 ✓) · verde 1 % · negro 1,76 % (≤ 3 ✓).
- Revisión independiente (subagente, 2 rondas): pidió menos cielo (cámara a 3,5 m mirando abajo), amanecer más pálido y rosado, franja mojada que no parezca sombra (se arregló con destellos de agua), montículos de arena más empinados, cuerdas más gruesas, más verde, puerta de tumba más grande, canasta y barriles en cuadro.
- 8 iteraciones de still a 540x960 (~1 min cada una).

## Personajes
- Héroe (pañuelo turquesa, pecho desnudo, collar dorado-turquesa, faldellín de lino con cinturón rojo), capataz (túnica roja, cinturón dorado, bigote, bastón), ayudante (camisa a rayas azules, pañuelo amarillo, cubo), 3 obreros reutilizables. Todo con las piezas del kit (pañuelo = bandana, peluca = hair, ropa por capas).
- Objetos en la mano en carry.ts: el jarro inclinado con chorro de agua (tubo + salpicadura), el bastón y el cubo; la bola de la mano descansa SOBRE el asa.
- Still final del reparto (cast_dawn_1080.png): contraste 23,6 ✓ · C90 44,6 · caras L* p50 99,9 (objetivo 96-99: la curva de contraste las satura aunque baje la piel a #F7EFE8) · negro 4,8 % (objetivo ≤ 3 %).
- Revisión independiente (2 rondas): peluca y bigote visibles (theta 0,98; boca de risa medio abierta para no tapar el bigote), capataz con bastón en la mano derecha y brazo izquierdo hacia el héroe, ayudante con el cubo a la cadera, rodillas dobladas (caderas a 1,12 D en vez de 1,21), jarro inclinado hacia el lado (se ve, no de punta), cámara corrida para que el héroe no se funda con la estatua.
- Pendiente: el brazo que señala del capataz casi no se lee; las caras siguen en L* 99,9.

## Animación · bloque 1 (filas 1-5, f0-594)
- Cámara: `shots.ts` (claves + Hermite en el tiempo: arranca moviéndose, frena solo al final). 6 cortes (f28, 86, 149, 198, 404, 491); los cambios de escala dentro de cada fila son viajes de cámara (macro del chorro → retroceso a la estatua; grúa del contrapicado a la vista alta y al acantilado).
- Cuerdas: `crew.ts`; se reconstruyen cada frame pasando por las manos de 12 obreros (tira y afloja en ciclos de 34 f), así las manos están SIEMPRE en la cuerda. El muro de arena crece 6 cm por tirón desde "amontona".
- Checkers (`checks.ts`): cámara PASS (6 cortes declarados = medidos, quieta 4,6 %); 250 contactos (cuerpos, cuerdas, jarro, chorro, cubo, pies) 0 FAIL.
- Coste: 595 frames a 540x960 = 119 s con concurrency 4 (≈0,2 s/frame) → el video entero a 1080x1920 ≈ 25-30 min.
- Cara de esfuerzo: ojos `line` + `teeth` parecía una SONRISA; usar ojos `chevron` (><) con dientes cerrados o boca `wavy`.
- Hoja de frames clave (composición KeysB1, secuencia jpeg a escala 0.3) antes de cada render largo: ahorra renders completos.

## Animación · bloque 2 (filas 6-10, f595-1131)
- Fundido cruzado de 6 f (amanecer → mediodía) con un SEGUNDO lienzo que dibuja el plano saliente encima con opacidad 1→0 (`xfadeAt`), cada uno con su luz.
- El trineo se desliza de verdad (`sledgeZ`: 0 → 6,5 m, «poco a poco» y luego «como jabón»); las cuerdas nacen de la viga que se mueve; la cámara del patín «cabalga» con el trineo (`ride`).
- Obreros con modos: tirar → tropezar atrás («deslizarse») → girar y trotar con pasos plantados (`stepWalk`) → tres caen sentados en cadena (+3 f). El capataz agarra la cuerda riéndose y en «afloja» cae de culo en 5 f.
- El capataz dice su frase con la boca en las sílabas (`talk` del kit) + dedo que niega y cabeza que dice no en «no se moverá».
- La franja mojada crece hasta donde cae el chorro mientras camina (decal que se estira).
- Checkers: 11 cortes declarados = medidos (barrido y retroceso rápido declarados como `sweeps`), 233 distancias (incluido cada cuerpo contra el TRINEO que se mueve) y 34 pies: 0 FAIL.
- Coste de la prueba: 537 frames en ~2 min a 540x960.

## Animación · bloque 3 (filas 11-15, f1132-1488)
- Fila 11 SIN corte: el héroe ya estaba en primer plano y cortar al mismo sujeto sería un salto. Sube las cejas («¿Pero por qué?»), inclina la jarra, la cámara baja con el chorro hasta la arena (macro 98-100°) y un fundido de 6 f entra en los granos.
- Lugar D (`cutaway.ts`): ~3600 granos instanciados (icosaedros facetados, 8 tonos de arena), una sección pintada de arena profunda, un fondo cálido pintado (esfera sin luz ni niebla), el patín de perfil con vigas y la base de piedra encima. El desierto se oculta (`place: "D"`) y la caja de sombras se ajusta a 4 m.
- Seco: granos que saltan sueltos y caen rebotando. El patín da 5 tirones (12 cm hacia delante, 1,8 cm de retroceso) y cada tirón empuja los granos a un MURO por huecos ordenados (i + 0,55 j), que crece empinado contra la punta. Flecha amarilla de tirón y flecha roja del muro desde «muro».
- Mojado: 4 gotas caen, anillos de humedad se extienden desde cada impacto, los puentes de agua aparecen uno a uno (desde «pega»), la superficie se aplana con una película brillante («liso») y el patín se desliza ENCIMA. La flecha se reduce a la mitad en «mitad» y queda un fantasma del largo anterior.
- La cámara del corte sigue la punta del patín suavizada (±6 f), así el patín da tirones dentro del cuadro y la cámara no.
- Checkers: 13 transiciones declaradas = medidas (límite subido a 16 para todo el vídeo: quedan 3 en el bloque 4), 250 distancias y 34 pies, 0 FAIL.

## Animación · bloque 4 (filas 16-19, f1489-1839)
- Un solo plano continuo para las filas 16-17 (ayudante con cubo → latigazo en «vacía» al barro → retroceso al general: el trineo se hunde 13 cm, ocho hombres caen en cadena +3 f, el capataz se ríe +4 f → empuje al hombre que vierte con suavidad; el trineo se libera). Ahorra cortes.
- Lugar E (`place_e.ts`): puerta de pilonos de 12 m con dintel y sol alado, paneles pintados, banderas, muralla, casas, palmeras, cartel GATE y franjas mojadas. La cámara «cabalga» con el trineo (llaves relativas a él) y todos trotan a la misma zancada (`E_STRIDE`), así las cuerdas no cambian de largo.
- Público: 10 animadores + ayudante + 2 obreros con los brazos arriba y rebote de rodillas. Las manos tienen que ir DELANTE del cuerpo (front 0,5): con las manos encima de la cabeza la tarjeta las tapa y no se ven.
- Fila 19: el capataz arrastra su cuerda (carry «rope») entre nubes de polvo (sprites cada 3 f, viven 36 f).
- BUCLE: f1800-1839 son los fotogramas −40…−1 de la película (`contentFrame`), con la cámara del plano 1a prolongada hacia atrás. f1839 enlaza con f0 sin salto.
- Transiciones: 16 en 61 s (13 cortes + 3 fundidos). Checkers de toda la película: 16 = 16, 525 distancias, 54 pies, 0 FAIL.

## Sonido
- Sin biblioteca CC0 en el equipo: efectos y música SINTETIZADOS con `audio/synth_sfx.py` (agua, arena, madera, cuerda, aire, palmas, cuerdas pulsadas; nada que suene a voz). Es un sustituto: con grabaciones CC0 reales sonará mejor.
- 162 efectos (2,65/s) colocados en el fotograma de su acción (`audio/cues.json`). Música por escena (amanecer, mediodía, corte, tensión, dorado, amanecer) a 21 LU bajo la voz tras el ducking.
- Mezcla: −14,0 LUFS, pico real −1,7 dBTP, LRA 0,9 LU, sin huecos de más de 4 s, golpe en f0.
- Remotion en Windows: `--props='{...}'` se rompe con `npx.cmd`. Pasar un archivo: `--props=out/props_silent.json`.

## Errores nuevos y su arreglo (→ MEJORAS)
1. Nubes del cielo pintado en BLOQUES con bordes duros (ANGLE en Windows): el hash `fract(sin(...))` del shader. Arreglo: hash sin `sin()` (Dave Hoskins) en lights.ts.
2. Contraste bajo (13-14) en desierto: el cielo de tono medio domina los percentiles; subir el sol no basta. Arreglo: sol 4,3 / relleno 0,95 + "gentle S-curve" con CSS `filter: contrast(1.42) saturate(0.76)` sobre el lienzo 3D.
3. Con fov vertical 87,7° en 9:16 el fov horizontal es solo ~57°: el atrezzo lateral se sale del cuadro. Calcular media anchura visible = profundidad × 0,54 antes de colocar cosas.
4. Las cuerdas de arrastre atravesaban el jarro: comprobar posiciones contra las curvas de las cuerdas.
5. Una franja mojada solo oscura se lee como SOMBRA: hace falta brillo (destellos/agua) para que se lea como mojada.
6. En 9:16 una estatua alta deja medio cuadro de cielo vacío: para el plano del set, cámara alta mirando hacia abajo.
7. Pelo `theta` 1,05 + `vol` 1,15 en el kit = un disco negro gigante (parece sombrero): usar theta ≤ 0,8.
8. Colocar personajes ENTRE las cuerdas de arrastre (x de cada cuerda en layout) o se paran encima.
9. Un objeto inclinado en la mano puede quedar DENTRO del cuerpo: medirlo con un script (bbox del objeto vs caderas) en vez de mirar el render.
10. Cuidado con comentarios añadidos al final de una línea con varias sentencias: se tragó `g.add(pivot)` y el jarro desapareció sin error.
11. Pasó OTRAS DOS veces (la pose de los obreros, y la pila de arena + rodadas): un `//` añadido a mitad de línea se come el resto sin error. REGLA: en ediciones automáticas, comentarios solo con `/* */`; y pasar el lint de `//` seguido de código antes de renderizar.
12. `head.turn` del kit es un ángulo del MUNDO, no relativo al cuerpo: con 0 los obreros que miran a −z enseñaban la nuca. Poner `head.turn = turn` (+ desvío).
13. Un plano cenital puro con personajes-tarjeta: las cabezas se ven como discos. Usar picado alto (~60°), no 90°.
14. Una cámara macro más baja que el objeto lo convierte en suelo sin silueta: subir la cámara a 3/4 para que el objeto se recorte contra algo oscuro.
15. Una media esfera parece un huevo/pan: una pila de arena es una cresta irregular con cara empinada y falda bajo el suelo, con el MISMO material del suelo (sin costura).
24. El checker «cámara ↔ cuerpo» también encontró la cámara cruzando entre los hombres en dos retrocesos rápidos (f1574, f1712): llaves intermedias que pasan por encima o por delante de ellos.
25. Los hombres caídos se sentaban encima de su propia cuerda: asiento desplazado 16 cm hacia fuera.
26. En un plano «del público» la cámara apuntaba a una casa: comprobar en la hoja que el SUJETO de la frase («la multitud aplaude») esté en el cuadro, no solo que haya gente.
20. La cámara pasaba a ~20 cm de la cabeza del héroe al rodearlo (f1105-1125, ya en el bloque 2 enviado). Nuevo checker: «cámara ↔ cuerpo ≥ 30 cm» en todos los fotogramas. Encontró 2 casos más (f878 ayudante, f1020 héroe); se arreglaron con una llave que rodea y moviendo al ayudante.
21. Una llave Hermite intermedia hereda la velocidad de sus vecinas: para que la cámara «llegue» a un primer plano y siga, la llave siguiente tiene que continuar en la MISMA dirección. Si no, se pasa de largo y vuelve.
22. Las FOV de macro (100) se pasan de 101 con Hermite: en las llaves de macro usar 98.
23. Un objeto largo (la cuerda) que atraviesa los macros: inclinarlo para que salga del cuadro, no esconderlo a mitad de plano.
17. Una tarjeta vista desde DETRÁS solo enseña la peluca/pañuelo: el plano «por encima del hombro» no sirve; poner al personaje de primer término de cara a la cámara (girar su cuerpo hacia ella).
18. Cualquier personaje que deba verse en un plano continuo con la cámara rodeándolo: girarlo (sustitución en 2 f) cuando la cámara pasa al otro lado.
19. Mirar la hoja de frames clave ANTES del render: salieron un cartel atravesado por la cámara, un bastón clavado junto al héroe y una caída fuera de cuadro; todo se arregló sin render largo.
16. `hold(f, a, in, b=Infinity)` daba NaN (ramp con Infinity) y rompía el render con un error de TubeGeometry: comprobar NaN en las poses con un script antes de renderizar.

## Checkers (números reales)
- pendiente (paso 7)

## Qué mejoré respecto al video anterior (medible)
- Primer video: base = ejemplo del barco. Set 100 % propio (5 lugares planeados, 2 HDRI, 3 luces), sin reutilizar geometría del ejemplo.

## Qué hacer mejor en el siguiente
- (se completa al final)

## Revisión independiente (1 ronda) y arreglos
- 12 notas. Arregladas las graves que no tocan lo ya aprobado:
  - **Sonido:** `voice_es.wav` es WAV de 32 bits *float* y el lector del kit (`audio/loudness.py`) lo leía como enteros. La voz salía convertida en un zumbido constante (−17,7 dB en las pausas). Arreglado leyendo la etiqueta de formato. La voz ahora mide −17,8 LUFS, las pausas bajan a −34 dB y la música queda 20,4 LU bajo la voz.
  - «se hunde»: la cámara se queda en el patín hundiéndose en el barro (1563-1599). Luego retrocede por encima de los hombres al general, donde se ven las caídas en cadena (1604-1625). Los golpes van sincronizados con las caídas.
  - Final del capataz: plano cercano y de lado, con la cuerda (más gruesa) y el polvo detrás, y cara de derrota (antes, ojos «moon» + párpado parecían una sonrisa pícara). El bucle empieza en 1819 («arena»): «seca» cae sobre la arena seca del principio.
  - Público de la puerta: mira hacia el lado de la ciudad, donde están todas las cámaras, así que se ven caras y no espaldas.
- No tocadas por estar aprobadas por el usuario: bloques 1-3 (capataz sin cuerda en «sus propias manos», plano largo del pedestal, protagonista pequeño en f710) y el estilo de subtítulos (frases acumuladas con la palabra actual en amarillo; el kit pide 1 palabra y minúsculas). → En el video 02, decidirlo ANTES de animar.

## Render final y entrega
- Render 1080 sin sonido: 7 min (concurrency 4, `--crf=16`). Después, mux con la mezcla (`-c:v copy`, AAC 192k).
- Entregado: `deliver/water_on_sand_es_1080.mp4` (1080x1920, 30 fps, 1840 f, 61,33 s, 191 MB) y `deliver/water_on_sand_es_nota.md`.
- Medidas finales: −14,0 LUFS, pico real −1,0 dBTP, LRA 6,2 LU (por encima del objetivo de ≤ 3 LU desde que las pausas son silencio de verdad; aceptado). Bucle f1839→f0 sin salto.

## Miniatura
- `python shorts/water_on_sand/miniatura.py --render` → `deliver/water_on_sand_es_miniatura.jpg` y otra sin texto (1080x1920). Sin `--render` solo rehace el texto.
- Instante f1642 con cámara propia (prop `cams`): capataz riéndose, estatua y el hombre vertiendo. Texto «¿ESTÁ LOCO?».
- Prop `thumb` (solo miniatura): chorro ×2,6 con contorno de tinta y charco, y sin la cuerda que tapaba el agua. El chorro de la película no se lee a 120 px.
