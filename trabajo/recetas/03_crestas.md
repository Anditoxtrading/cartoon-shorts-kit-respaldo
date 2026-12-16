# Receta 03 - crestas (Crestas de gallo falsas)
Fecha: 2026-12-13 · Carpeta: shorts/crestas/ · Duración: 61,67 s (1850 f) · Render: máster sin subtítulos a 1080 en unos 12 min (3 pestañas) + subtítulos; pasada de prueba a 540p en 8 min

## Idea y guion
- Idea: en el París de 1850 un hombre hacía crestas de gallo falsas con paladar de vaca (Privat d'Anglemont, "Paris anecdote", 1854). Una sola fuente, de anécdotas.
- Gran exageración: la prensa enloquece y las crestas inundan el taller; sale de la tina gritando "¡Eureka!".
- Cierre en bucle: la estatua que se hace él mismo, "de paladar de vaca", y la cámara vuelve al carrito del f0.
- Voz del autor, 61,19 s.

## Set
- 5 lugares: calle de París con catedral, comedor de ricos, cocina de restaurante, carnicería, taller. Cada uno con su luz.
- Todo por código. Chistes pintados en el mundo: retrato del gallo, cartel "PALADAR" con la vaca, caja "SOBRAS", pizarra de precios, pedestal "AL GENIO".

## Personajes
- Protagonista, 3 vecinos, 4 comensales, carnicero, 5 cocineros, pastelero, señora, estatua, perro, gallina y 3 gallos.

## Cámara y cortes
- 10 cortes + 1 fundido = 11 transiciones (antes 13). Campo 80-92°. Quieto 3,3 %. Mediana 3,4 px/f.

## Sonido
- 166 efectos (2,7/s), 8 grabaciones CC0 reales; el resto por código. Vals de acordeón propio, 21,3 LU bajo la voz.
- Mezcla −14,0 LUFS, pico −1,5 dBTP, sin huecos de más de 4 s.

## Miniatura
- Pose propia que no sale en la película (fotograma especial 9000 en `play.ts`): él sonríe con una cresta tan grande como su cabeza. Texto "¡CRESTAS FALSAS!". Se lee a 120 px.
- El primer intento usaba un fotograma del video: la cresta quedaba cortada y tapada por la boina.

## Checkers (números reales)
- `checks.ts`: PASS. 136 parejas cuerpo/objeto/cámara en los 1850 f (antes 30), 0 fallos; pies plantados 0 mm/f; cada mano llega a su objetivo en todos los fotogramas.
- `flaw_scan`: dice FAIL: 596 avisos en la primera pasada, 351 en la tercera (video 02: 586). Miré los más fuertes: gestos rápidos a propósito. El resto no se revisó uno a uno.

## Revisión independiente (2 rondas)
- Ronda 1: 12 notas (7 serias). Ronda 2: 8 arregladas, 3 a medias, 1 fallo serio nuevo y 5 menores.
- Después de la ronda 2 se corrigieron el serio, los 3 a medias y 4 menores; eso lo comprobé yo en hojas de fotogramas, no hubo tercera ronda.
- Sin corregir: la pizarra cruza su cuerpo 2-3 fotogramas al girar (f1018-1021).

## Errores nuevos y su arreglo (→ MEJORAS)
1. Una mano delante de la cara no se ve: la cabeza se dibuja 0,42 D hacia la cámara y la cara 0,57 D más. Objetos a ≥ 1 D por delante, o al lado de la cabeza.
2. Un objeto plano a la altura de la cabeza la corta con borde de sierra (paladar del carnicero).
3. `hair.vol` va en cabezas (D): 1 es un caparazón; usar ~0,12.
4. Cambiar `turn` arrastra los pies: cuerpo fijo, gira solo la cabeza.
5. El humo blanco opaco tapa el chiste: pocas bolas, pequeñas, por los lados y detrás.
6. Objetos del set olvidados (una copa) dentro de objetos nuevos: al mover un accesorio, mirar qué hay debajo.
7. Objetos lanzados que se apagan en pleno cuadro: tienen que salir por un borde.
8. Cambio de ritmo de un vaivén = salto de un fotograma: entrar con una rampa.
9. El personaje que se va en la última palabra: la cámara espera a que termine la palabra.

10. Arreglar una escena puede tapar la siguiente: al apartar el candelabro de la salsa quedó delante de la condesa. Lo vi en la hoja del video final y rehíce solo esa escena (`out/crestas/patch_dine.sh`). Tras cada arreglo, mirar el plano entero y no solo el fotograma del fallo.

## Qué mejoré respecto al video 02 (medible)
- Transiciones 11 (antes 13). Parejas comprobadas 136 (antes 30). Avisos de `flaw_scan` 351 (antes 586).
- Dos rondas de revisión independiente (antes una). Cinco lugares (antes cuatro).

## Qué hacer mejor en el siguiente
- Cerrar la lista del revisor antes de lanzar el render grande: esta vez se lanzó a la vez y hubo que repetirlo.
- Checker que detecte objetos del set dentro de otros objetos y objetos que desaparecen dentro del cuadro.
- Gallos, perro y prensa con grabaciones reales.
