# Receta 17 – Cometa de fuego
Fecha: 17 de diciembre de 2026 · Carpeta: shorts/cometa_de_fuego/ · Duración: 63,7 s (1912 f) · Render: motor propio (run.cjs, ANGLE), máster 1080 en una pasada (~1,2 f/s, unos 27 min)

## Idea y guion
- **Hook:** «Colgó un muñeco en llamas de una cometa y lo mandó al cielo en plena guerra». Fuente: «Samguk Sagi» (1145), libro 41, Kim Yu-sin (rebelión de Bidam, Silla, 647).
- **Gran exageración:** el muñeco que arde sube y se convierte en una estrella de cinco puntas que guiña sobre el palacio.
- **Cierre en bucle:** el general tira del carrete bajo la cometa encendida junto al palacio. Ese plano es el fotograma 0.
- **Palabras del guion:** 230, con la voz del usuario (guion v1 aprobado).

## Set (mundo nuevo: invierno coreano, nieve y noche azul)
- Wolseong: pabellón de madera roja y celosía iluminada, escalinata, braseros, muralla de tierra en media luna con empalizada y puerta este de dos hojas con pabellón de tejas.
- Torre de observación de piedra (tipo Cheomseongdae) con el cráter de la estrella al lado.
- Aldea del camino, colina de Myeonghwal con el fuerte rebelde, la roca del jefe y tiendas.
- Tres luces: noche (exposición 1,7, azul clara), tarde (1,15) y amanecer (1,25).

## Personajes
- Reina (corona de oro), dama, general (casco azul), guardias, criados, mensajeros con banderines, jefe rebelde y rebeldes.
- Brazos siempre trazos de tinta; `reach()` limita cada mano a 1,08 D del hombro.
- Pasos automáticos ≤ 0,48 m (`plan()`); al terminar de andar el cuerpo vuelve a mirar a cámara en 12 f (`settle()`), sin salto.
- Deriva lenta de manos periódica en el bucle (`idle()`): nadie queda congelado y la costura del bucle no se rompe.

## Cámara y cortes
- **13 cortes + bucle** (uno más que el máximo; anotado en PRODUCCION.md): 209, 376, 493, 703, 791, 1069, 1205, 1310, 1382, 1521, 1598, 1678 y 1735.
- **Planos épicos (3 medidos):**
  - vuelo de tarde sobre la nieve hasta la roca del jefe (209–352: 513 m, sube 28 m);
  - grúa hacia atrás sobre el campamento que ruge (620–662: 25 m, sube 14 m);
  - la cometa ardiendo sube con la cámara (1120–1204: 51 m, sube 45 m).
- Zoom de golpe a la reina dentro de la toma de las lanzas (sin corte).
- Zoom largo hacia los rebeldes que dudan, con los mensajeros saliendo de cuadro.

## Sonido
- Voz sin tocar. Efectos sintetizados en los fotogramas del código (eventos.ts): pasos en la nieve, siseo y boom del meteorito, retumbo de la tropa (ruido grave, nunca voces), tres lanzas que caen, paja, aceite, fuego que prende, chispa de la estrella, puertas que crujen, carga, banderas que caen.
- Música original pentatónica pulsada tipo cítara, muy baja (−38,5 LUFS), con silencios en la caída de la estrella y cuando prende el fuego.
- Mezcla −14,49 LUFS, pico −1,99 dBTP. `word_check`: «diez» leído como «10» (cifra) y «volvía» en 39,4 s; se bajó el fondo ahí con duck.json.

## Miniatura
- THUMB = 7000: el general bajo la cometa encendida y el palacio de noche. Texto: «ESTRELLA» en blanco y «DE PAJA» en amarillo.

## Checkers
- `checks.ts`: RESULT PASS (31 líneas):
  - giro fuera de vuelos 1,09°/f y velocidad 0,27 m/f;
  - en vuelo 4,12°/f y 0,87 m/f; vuelo alto 7,4 m/f;
  - costura del bucle 0,001 m (cámara) y 0,007 m (reparto);
  - lente ≥ 1,3 m del reparto y nunca dentro del set;
  - R7 manos en la cara, R11 cometa ≥ 13 % del ancho, R12 caballo tapado por el incienso.

## Qué falló / errores nuevos
- **Tienda extra junto a la roca:** tapaba al jefe en todo E. Los objetos de una toma llevan `visible` por plano.
- **Plano del corte (H→I) y paso del general:** el cuerpo giraba de golpe al acabar de andar (0,6 m/f en antorchas y espadas). Arreglado con `settle()`.
- **Revisor, ronda 1:**
  - puerta y carga con la cámara pegada al talud: plano frontal a 30 m y 10 soldados que salen corriendo 8,5 m;
  - caballo diminuto en el cráter: la cámara empieza junto al general y el caballo;
  - la cabeza de un criado tapaba al general (1008): se movió la marca del general;
  - estrella gigante que llenaba el cuadro: el tamaño va con la distancia a la cámara (≈ 5–16 % del alto) y el muñeco se oculta al convertirse en estrella;
  - fotograma vacío en el giro hacia el general: el general se acercó al grupo y la cámara viaja en vez de girar.
- Los mensajeros delante del zoom tapaban a los rebeldes: se apartan al lado opuesto al zoom.

## Qué hacer mejor en el siguiente
- Probar cada plano con 3–4 fotogramas a 540 antes de la hoja completa. Aquí la hoja de 1 de cada 24 f sacó 8 planos malos que los checks no ven.
- Los sets con taludes (murallas de tierra) se filman de frente o desde lejos: de cerca, los terrones de nieve parecen piedras low-poly.

## Nota del usuario tras la entrega (17-12-2026): «habla de ejército pero no colocaste un ejército»
- Nueva regla **R14** con check: ≥ 30 soldados con la cabeza en cuadro en el rugido (580/630/690), la carga (1575/1590) y la rendición (1665), y ≥ 25 en el campamento de noche (1725). Resultado: 59, 53, 64, 41, 41, 42 y 36.
- Herramientas nuevas en actuacion.ts:
  - `grid()`: filas de figuras delante de una cámara fija, más anchas con la profundidad, con jitter y huecos alrededor de rocas y tiendas;
  - `ranks()`: filas en ejes del mundo;
  - `runStand()`: corre y luego se queda, girando poco a poco hacia cámara.
- **El ejército real lleva uniforme propio** (`TROPA`: casaca roja, casco de bronce, banderas rojas con sol dorado) para que nunca se mezcle con los rebeldes marrones. Un revisor los confundió.
- **Ejército a la vista:**
  - cámara E subida a 1,25 m para ver por encima de la roca;
  - grúa que apunta al centro de la multitud;
  - campamento nocturno visto desde 5,6 m de alto.
- **La estrella lejana era un disco blanco** (sprite aditivo con niebla) y se leía como la luna. Ahora es una estrella dorada opaca con borde (blending normal, sin niebla).
- **Sonido:** el ejército marcha como textura (máx. 3 pasos por fotograma) más un retumbo grave en la carga. Nunca voces.
