# Receta 13 – La campana que reconocía ladrones
Fecha: 15 de diciembre de 2026 · Carpeta: shorts/campana_de_tinta/ · Duración: 61,07 s (1832 f) · Render: motor propio (run.cjs), máster 1080 en una pasada
Estado: video final aprobado por Andy el 16 de diciembre de 2026 («Aprobado»), sin cambios.

## Idea y guion
- Idea / hook: «Hizo que siete sospechosos metieran la mano en una campana escondida tras una cortina». Fuente: Shen Kuo, «Mengxi Bitan» (1088), libro 13.
- Gran exageración: la única mano limpia brilla como un farol entre seis manos negras (fila 13).
- Cierre en bucle: el plano T vuelve a la rendija con la misma curva de cámara que el f0 (clave −31 en el arranque). Todos acaban con las manos a la espalda, y la mano de s0 dentro de la rendija.
- Palabras del guion: 229, 19 frases, voz de Andy (61,07 s).

## Set
- Un mundo continuo: calle de las sedas (día), patio y sala del juez (día), procesión al atardecer y sala trasera de noche con la campana tras la cortina negra. Texturas fotográficas en metros, sin tinta en los edificios.
- La capa de tinta es un torno negro (#050506, rugosidad 0,12, envMap 0,5) sobre la mitad baja del bronce, de y 1,74 a 2,02 m. Con rugosidad 0,18 y envMap 5 se leía como metal violeta.

## Personajes
- 7 sospechosos, el juez, el escribano, 2 guardias y 2 tamborileros. Puños redondos del color de la piel; la tinta los vuelve negros y brillantes; el del ladrón brilla. Brazos de trazo de tinta largos («rubber») para meter la mano por la rendija.

## Cámara y cortes
- 18 transiciones (17 cortes y 1 fundido). El plano interior P/Q se rueda dentro de la caja de la cortina, a 0,6 m del punto de contacto. El punto de contacto mira a la cámara (normal (0,88; 0,47)).

## Sonido
- La voz va sin tocar. Los efectos están sintetizados (synth_sfx) en los fotogramas exportados por `eventos.ts`: tambores, pasos, anillas de la cortina, brochazos, palma en la tinta y el rollo que cae. La música es una base pentatónica original con silencios en «nada». La campana no suena nunca.
- Niveles: efectos −30 LUFS, ambiente −36, música −38,5. Mezcla −14,48 LUFS, pico real −1,99 dBTP.

## Miniatura (obligatoria, se entrega junto al video)
- Fotograma 1650, de dentro de la cortina: la mano clara del ladrón se detiene a un palmo de la campana negra. Texto «SOLO UNA MANO» en blanco y «SALIÓ LIMPIA» en amarillo. Se lee a 120 px y entra en el recorte 3:4 (`portada.py`, prueba en out/campana/portada_prueba.jpg). No tiene pose propia: está tomada del video.

## Checkers (números reales)
- `checks.ts`: PASS en las 17 líneas. Giro máximo 2,14°/f; velocidad máxima 0,147 m/f; campo máximo 72°; 18 transiciones. Empalme del bucle: 0,024 m de cámara y 0,003 m de manos. Lente a ≥ 0,53 m del reparto; cabezas ≤ 0,45 rad.
- Final: H.264 1080×1920, 30 fps, 1832 fotogramas, AAC, −14,5 LUFS, pico −1,3 dBFS, 174 MB.
- `word_check`: de 211 palabras, falla 1 sitio solo en la mezcla: f194, «reírse. Verás», que el reconocedor junta. Al principio fallaban 3; se bajó el fondo 6 dB en f586 y 14 dB en f194 y f1068.
- `flaw_scan`: 665 avisos de parpadeo. Los mayores están en el borde izquierdo de M (f1162, f1213), por personajes que entran y salen del plano. No se revisaron uno a uno.
- Revisión independiente en dos rondas. En la primera hubo 10 graves (pincel, plano interior, arrodillarse, cámara en el alero, final…). En la segunda quedaron 4 graves: la confesión sin caída visible, el final con solo dos personajes, la mano limpia cortada y la mano escondida que seguía brillando. Los 4 están corregidos y comprobados con fotogramas de prueba. Quedan menores: la campana del templo a 477 se lee como una ventana, la cortina se cierra sin ayudantes visibles y la campana se ve oscura en la procesión.

## Qué mejoré respecto al video anterior (medible)
- Los sonidos salen de los fotogramas del código (`eventos.ts` → `eventos.json`), no se teclean: 32 golpes de tambor, 28 pasos, 22 fotogramas de cortina y 6 brochazos.
- El pincel se escala desde la mano real que devuelve la cinemática inversa hasta el bronce: su punta siempre toca la campana. Antes se quedaba a unos 30 cm porque el brazo no llegaba.

## Qué falló / errores nuevos (→ known_errors)
- Negro sobre negro: la palma entintada no se ve sobre la campana entintada. La palma se ve clara sobre el bronce y sale negra (la tinta empieza al retirar la mano).
- Una holgura medida en profundidad no se ve: si el ladrón se detiene a 16 cm del bronce a lo largo del eje de la cámara, no se nota que no lo toca. Para que se vea, debe detenerse a lo largo de su recorrido, de lado al encuadre.
- En vertical, dos sujetos separados 1,35 m de lado necesitan unos 3,8 m de distancia con un campo de 46°.
- La cámara que sube desde la sala hacia el templo barría una columna y el alero. Hay que pasar por el centro del vano y subir lejos del alero.
- Las cartas de cara a cámara tapan lo que tienen detrás. El juez arrodillado, delante de la campana y en la línea de la cámara, la tapaba.

## Qué hacer mejor en el siguiente
- Hacer la miniatura con pose y cámara propias (fotograma especial), no con un fotograma del video.
