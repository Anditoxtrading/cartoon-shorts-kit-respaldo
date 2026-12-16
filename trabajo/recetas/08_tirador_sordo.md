# Receta 08 – La bala hecha de catedral
Fecha: 2026-12-14 · Carpeta: shorts/tirador_sordo/ · Duración: 61,6 s (1848 f)

## Idea y guion
- Caso real: asedio de Lichfield, 1643. Hook: "Cargó su escopeta con un pedazo de techo y le apuntó a un general."
- Exageración: dos palomas hacen un nido en el sombrero del tirador. Bucle: levanta otro pedazo de techo y es el fotograma 0.
- Petición del autor: movimiento épico persiguiendo la bala + planos dron.

## Set
- Un solo mundo continuo (catedral de tres agujas, muralla, 110 m de calle): por eso la cámara puede volar sin cortar. Fotos de piedra, teja y adoquín con relieve real; sin tinta en la arquitectura.
- La calle se abre en embudo hacia la catedral: desde el fondo se ve entera.

## Cámara y cortes
- 5 cortes. Vuelo inicial de 386 f y toma final de 818 f (f1030-1847): bala, explicación, rebote y dron de regreso sin un corte.
- Persecución: claves medidas DESDE la bala (`rel: true` en shots.ts) y posición de la bala como función de z (`chase.ts`). Cambiar la ruta no rompe la cámara.
- Giro de 180° del dron: subir sobre el sujeto mirando casi en vertical y girar a velocidad constante (~4,7°/f) con rampas de 13 f. Generador: `out/tirador/b4b.py`.

## Sonido
- Voz del autor sin procesar, 199 efectos y giga en re dórico (laúd, flauta, tamboril, campanas), todo sintetizado en `audio/make_sound.py`.

## Qué mejoré respecto al anterior (medible)
- Cortes: de 12 a 5. Revisión independiente por bloque (4 bloques). Check de bucle con manos y arma.

## Qué falló / errores nuevos
- Una tela enrollada que se desenrolla desaparece: three.js guarda la esfera de recorte del primer fotograma. `frustumCulled = false` en todo lo que se deforma.
- Un cuerpo que cae girando (`tip`) pierde la cara: hay que girar también la cámara con la que se dibuja la tarjeta.
- Horquilla, cuernos y cañón entre las piernas: mirar cada arma u objeto vertical contra los cuerpos en TODO el recorrido, y cambiar el lado de la órbita si hace falta.
- La bola delante de la tela: el agujero se centra en la bola y la tela se abre después.
- Comparar dos trayectorias: vista lateral, puntos gordos, sin pájaros.
- Las cosas que giran con `F` deben usar el tiempo del bucle (`loopF`) o saltan en la unión.

## Qué hacer mejor en el siguiente
- Grabaciones reales CC0 para cañón, campana y pájaros.
- Comprobar por código qué objetos verticales se solapan con los cuerpos en pantalla.
