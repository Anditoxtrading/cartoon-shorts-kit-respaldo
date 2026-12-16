# Receta 04 - ojos_de_vidrio (Ojos de vidrio)
Fecha: 2026-12-13 · Carpeta: shorts/ojos_de_vidrio/ · Duración: 64,47 s (1934 f) · Render: máster sin subtítulos a 1080 (3 pestañas) + subtítulos; pasada de prueba a 540p en 8 min

## Idea y guion
- Idea: en el Londres de 1850 el mismo taller hacía ojos para muñecas y ojos para personas (Mayhew, *Morning Chronicle*, carta XXXIX, 1850). Fuente directa: una entrevista.
- Gran exageración: cuatrocientos ojos que giran a la vez y miran a la cámara; antes, unos brazos gigantes que cruzan el océano para pintar muñecas.
- Cierre en bucle: el niño acerca el ojo azul a la cuenca vacía de la muñeca, y el primer fotograma es el mismo encuadre con el protagonista.
- Voz del autor, 80,69 s → 64,47 s (25 pausas recortadas, ×1,125).

## Set
- **Regla nueva: mundo distinto** (dos videos seguidos habían usado el mismo). Aquí: sala esmeralda con ventana en forma de iris, horno turquesa, sillón carmesí y 400 ojos en la pared; club rojo, muelle francés, puerta nevada, playa tropical y dormitorio azul. 6 lugares, cada uno con su luz.
- Todo por código. Ojos instanciados (400) que pueden mirar a un punto.

## Personajes
- Protagonista con tupé naranja, fabricante, niño, 3 amigos, vendedor francés, lapidario, sirvienta, señora, 4 clientes, 9 médicos, esposa, niña; gato, ciervo, 14 muñecas.
- `eyes.ts`: ojos propios encima de la cara del kit (cuenca, ojo de vidrio, gema, guiño), porque la historia va de ojos.

## Cámara y cortes
- 11 cortes (límite 12). Campo fijo de 88°. Quieto 7,2 % (límite 8 %).

## Sonido
- 180 efectos (2,8/s). Reales CC0: monedas, salpicadura, fuego y puerta. El resto por código, con una familia nueva de sonidos de vidrio.
- Música propia de caja de música y vidrio, en cuatro tiempos (el 03 era un vals de acordeón). 19,6 LU bajo la voz, −14,0 LUFS, pico −3,4 dBTP en el archivo final (con techo −1 el AAC subía a −0,6: mezclar con `--ceiling -3`).

## Miniatura
- Pose propia (fotograma 9000): sostiene su propio ojo y sonríe. Texto "¡NADIE LO NOTÓ!". Se lee a 68 px.

## Checkers (números reales)
- `checks.ts`: PASS en todo. 243 parejas de aire, pies 0,0 mm/f, mano más rápida 28 cm/f, 11 cortes.
- `flaw_scan`: 109 avisos en la primera pasada, 88 en la segunda, 83 en el máster (movimiento rápido real en los que miré).
- Dos rondas de revisión independiente sobre 540p: 18 notas y 9 notas, todas aplicadas antes del render grande.

## Qué mejoré respecto al video 03 (medible)
- Parejas comprobadas 243 (antes 136). Avisos de `flaw_scan` 83 (antes 351). 6 lugares (antes 5).
- Checks nuevos: nada del mundo anterior, máximo 5 hashtags, objetos que aparecen o desaparecen dentro del cuadro, objetos en la mano que saltan.

## Qué falló / errores nuevos
1. Pelo en punta corto y naranja = parece una corona. Usar un tupé hecho de bolas.
2. Bandera: comprobar el lado del asta y el orden de colores en pantalla.
3. Un brazo lejano del mismo grosor se ve como un hilo: hay que engordarlo con la distancia.
4. En Windows, un comando de más de ~25 KB se rechaza: escribir el archivo aparte y lanzar un comando corto.
5. Un personaje detrás de una puerta cerrada: su cabeza se dibuja adelantada y atraviesa la hoja. Alejarlo y quitarlo cuando la puerta lo tapa.
6. El vidrio azul delante del fuego sale blanco: bajar el color base y subir el emisivo del mismo tono.
7. Un ojo que cae girando solo enseña el dorso: que mire siempre a la cámara y ruede en el plano.
8. Un chiste bajo los subtítulos (67-75 % de alto) no existe: las cartas ganadoras tuvieron que subir.
9. Cambiar la estación de una ventana de golpe parece un fallo: bajar y subir una persiana.
10. Un objeto que aparece desde el suelo sin mano es un fallo: alguien lo trae desde fuera de cuadro.
11. Bigote pequeño con puntas abajo = cara triste de lejos.

## Qué hacer mejor en el siguiente
- Que el checker mida también qué objetos clave caen dentro de la banda de subtítulos.
- Bajar el render de prueba: primero 40 fotogramas sueltos en hoja, y solo después la película entera (aquí ahorró una pasada).
- Grabaciones reales de vidrio (tintineo, canicas) para sustituir las sintéticas.
