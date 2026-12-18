# Receta 18 – El agua del Ganges
Estado: **aprobado por el usuario** («Aprobado», 17-12-2026).
Fecha: 17 de diciembre de 2026 · Carpeta: shorts/agua_del_ganges/ · Duración: 62,4 s (1872 f) · Render: motor propio (run.cjs, ANGLE), máster 1080 en una pasada (34 min, ~0,9 f/s)

## Idea y guion
- **Hook:** «Llenó tres jarras de plata más grandes que un hombre y las subió a un barco rumbo a Londres». Madho Singh II de Jaipur, coronación de Eduardo VII (1902). Fuentes en SOURCES.md.
- **Gran exageración:** la jarra cortada en sección que se llena hasta arriba (más de 4.000 litros) y el rey que tapa la copa con la mano ante el agua inglesa.
- **Aviso de me gusta:** columna de botones con la mini mascota ZUNARA, f1254–1357 (3,5 s), abajo a la izquierda (x 14, y 820) sobre el mar; el usuario la pidió más baja, más lenta y luego a la izquierda (pedido por el usuario tras la aprobación).
- **Cierre en bucle:** de vuelta en el muelle, golpea la jarra vacía, manda llenarlas otra vez y el gancho de la grúa vuelve a la posición del fotograma 0.
- **Palabras del guion:** 234, con la voz del usuario.

## Set (mundo nuevo: India y mar, luz de mediodía y de atardecer)
- Muelle con grúa de vapor, vapor de casco negro y chimeneas color ante, pasarela.
- Salón del consejo de Jaipur (rosa arenisca, columnas, techo pintado, mural del océano, deepas).
- Interior del barco: cocina (cartel NO BEEF), pasillo, camarote con altar, cama y chowki; bodega con tres jarras amarradas.
- Mar abierto con delfines, la «pieza de Jaipur» en cubierta, Londres (multitud de 52 + 7 guardias), banquete inglés.
- Jarras dibujadas un 24 % más altas que las reales (R12, dicho en SOURCES.md).

## Personajes
- Rey (safa naranja, angarkha crema), cortesano, tres sabios, criados, marineros, camarero, invitados ingleses y damas, multitud y guardias en Londres.
- Brazos siempre trazos de tinta; R7 (manos lejos de la cara) con check.

## Cámara y cortes
- 10 cortes + bucle: 214, 467, 580, 973, 1133, 1254, 1343, 1390, 1498, 1731.
- Planos épicos: vuelo A con la jarra colgada de la grúa (198°), vuelo B cocina → pasillo → camarote → inmersión en la copa, vuelo M sobre el barco en el mar (63 m, sube 23 m), vuelo PQ en el atardecer (104°).

## Sonido
- Voz sin tocar; efectos sintetizados en los fotogramas del código (eventos.ts): cadena y cabrestante, gaviotas, chorros que siguen el caudal en pantalla, tierra como siseo de granos, martillo, gong hueco de la jarra vacía.
- Música original pulsada en modo Bhairav, −38,5 LUFS, con silencio en el insulto y en el golpe a la jarra.
- Mezcla −14,47 LUFS, pico −1,99 dBTP. `word_check`: según la pasada, el reconocedor falla una palabra suelta distinta («sirvientes» → «servientes», «las» → «la»). Se bajó el fondo en 146–154, 212 y 1500 (duck.json).

## Miniatura
- THUMB = 7000: el rey junto a la jarra en el muelle, con la grúa y la jarra colgada detrás. Texto «4000 LITROS» en blanco y «DE SU RÍO» en amarillo, bajado a y 340/510 para que entre en el recorte 3:4.

## Checkers
- `checks.ts`: RESULT PASS:
  - giro fuera de vuelos ≤ 1,47°/f; en vuelo 5,92°/f y 0,81 m/f;
  - costura del bucle 0,004 m (cámara), 0,009 m (reparto);
  - lente ≥ 1,47 m (macro de la copa 0,67 m);
  - chorros ≥ 15 f y ≥ 6 % del alto; R14 Londres ≥ 31 figuras.
- `revisa_negros.py` sobre el máster: 9 avisos, todos falsos (movimiento rápido en el vuelo del pasillo), ningún fotograma estropeado.

## Qué falló / errores nuevos
- **Revisor, ronda 1 (10 fallos):**
  - copa del banquete ilegible: copa al pecho, mano encima, camarero al lado, jarra «WATER» rotulada todo alrededor;
  - corte de la jarra plano: borde de plata, banda de superficie y nivel que no llega arriba;
  - tierra roja sobre alfombra roja: tierra naranja sobre madera y criado apartado del eje;
  - golpe a la jarra fuera de cuadro: encuadre centrado en 1806;
  - tono lila en interiores: luz de pintado de las cartas desde el lado de la cámara;
  - bodega oscura: más relleno y entorno para que la plata brille;
  - además: final del vuelo A más cerca, cucharón con chorro más largo, ofrenda más cerca.
- **Ronda 2:**
  - hall vacío en «océano»: un criado entre las columnas señala el mural;
  - aro y gotas del chorro sobre la cara del rey: se ocultan en el banquete;
  - el chorro de tierra más grueso;
  - la ofrenda reencuadrada.
- **Fotograma con muros negros en la hoja de 540** («GPU state invalid»). Al renderizarlo otra vez salió bien. Desde ahora el máster se revisa con `revisa_negros.py`.

## Qué hacer mejor en el siguiente
- Probar los gestos clave (tapar, verter, golpear) con 3–4 fotogramas a 540 antes de la hoja completa: aquí costaron dos rondas.
- Pensar las panorámicas lentas con alguien actuando en el camino desde la hoja de producción.
- El atardecer (1498–1730) quedó algo gris en la ropa del rey. Se respetó por ser la foto aprobada; en el siguiente, mirar el tono de la ropa ya en la foto fija.
