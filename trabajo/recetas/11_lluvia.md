# Receta 11 – La lluvia que nadie le pagó
Fecha: 15 de diciembre de 2026 · Carpeta: shorts/torre_de_lluvia/ · Duración: 59,87 s (1796 f a 30 fps) · Render: 1080 a ~2,3 s por fotograma (unos 70 min), renderizador propio three.js + chrome-headless-shell con ANGLE (`run.cjs`)

## Idea y guion
- Idea / hook: Charles Hatfield, San Diego 1916. «Subió a una torre de seis metros y vació botes de polvo gris en bandejas abiertas».
- Gran exageración: el agua rebasa todo el muro de la represa y se lleva un puente entero, con dos vecinos encima.
- Cierre en bucle: «…lo demandó por la misma lluvia que había pedido». La cámara sube por la escalera a la altura de su cara y termina en el encuadre y la pose del f0. El mundo mojado salta al seco en el reinicio, como corte por coincidencia.
- Palabras del guion: 234, voz propia del autor.

## Set
- Un solo mundo continuo, salvo la sala del concejo:
  - colinas secas de California;
  - una loma con torre de madera gris sobre una isla de tierra plana (para que el lago lleno no inunde su base);
  - represa curva de hormigón, cauce y pueblo con eucaliptos (nada de palmeras), costa y banco de nubes.
- Texturas fotográficas en metros, relieve real, sin tinta en la arquitectura.
- Luz: día seco dorado en los recuerdos y tormenta pizarra clara (nunca negra) en el presente.
- Agua: el río y la riada son barro mate con remolinos oscuros, no un espejo. La cascada es «agua blanca» de vetas rotas de todos los anchos.

## Personajes
- Cast: el hacedor de lluvia (bombín, traje marrón), tres concejales y cinco vecinos. Base DECKHAND/CAPTAIN del kit, brazos de tinta.
- Caras de la multitud: enfadadas (ANNOYED, SHOUT con cejas en V). El pelo amarillo de cinco mechones de n1 se leía como una corona y se cambió.

## Cámara y cortes
- 12 transiciones más el reinicio.
- Interpolación de rumbo e inclinación entre claves (`P()`).
- Checks: giro ≤ 2,5°/f, cámara ≥ 0,35 m sobre el suelo, ≤ 4,5 m/f.
- Movimientos clave:
  - macro del barómetro;
  - contrapicado desde la gente con paraguas;
  - subida tras los brazos en alto hasta el valle;
  - la torre que crece vista desde detrás con las nubes llegando;
  - el puente que se va.

## Sonido
- Voz intacta a −17,8 LUFS.
- Efectos sintetizados en los fotogramas del código (`mezcla.py`), 259 marcas:
  - martillo, chapa, pluma, sello y truenos tras cada relámpago;
  - lluvia apagada dentro de la sala;
  - riada y puente.
- Música original punteada (`synth.band_bed`) a −38,5 LUFS, que se calla en el silencio antes de la cascada.
- Mezcla a −14,5 LUFS con pico de −2,0 dBTP.
- `word_check`: PASS (los 4 fallos de la mezcla son los mismos que en la voz sola).

## Miniatura (obligatoria, se entrega junto al video)
- Fotograma 1265: él, cara grande y satisfecha, sujeta el bote abierto bajo la lluvia. Texto «HIZO LLOVER» en blanco y «¡Y LO DEMANDARON!» en amarillo, sobre el cuerpo. Legible a 120 px y dentro del recorte 3:4.

## Checkers (números reales)
- `checks.ts`: PASS. Giro máximo 2,47°/f, suelo ≥ 0,68 m, lente ≥ 0,67 m del reparto, cabezas a cámara ≤ 0,16 rad, 12 cortes, sin palabras de otros mundos.
- Final: H.264 1080×1920, 30 fps, 1796 fotogramas, AAC, −14,5 LUFS, 212 MB. Bucle: el último fotograma repite la pose y el encuadre del f0. La primera codificación tenía un salto en el último fotograma, porque al quitar el pre-roll el ascenso ya no se asentaba.
- Revisión independiente en dos rondas. La primera dio 9 graves y 3 menores; en la segunda quedaron 5 graves, todos corregidos y comprobados con fotogramas de prueba.

## Qué mejoré respecto al video anterior (medible)
- La regla de «cabezas a cámara» solo mide a quien está en plano. Antes fallaba cuando la cámara pasaba justo encima de un figurante fuera de cuadro.
- El bucle ya no usa fundido con una imagen fija: un fundido de una imagen congelada sobre una que se mueve deja dos cabezas.

## Qué falló / errores nuevos (→ known_errors)
- Ruido del cielo con `fract(sin(…))`: salía en bloques rectangulares en la tormenta. Hash sin seno.
- El terreno mojado con rugosidad 0,45 se leía como un tubo plateado. Barro: 0,82.
- El escalón del frente de riada visto de lado parecía una carretera blanca. El valle se inunda parejo.
- Las vetas de lluvia a menos de 3 m de la lente salen como barras blancas gruesas. Se apagan.
- El papel clavado a 0,115 m del eje de la pata quedaba dentro de la madera; solo asomaban los bordes.
- Los brazos «en alto» a ±0,62 D quedaban detrás de la cabeza grande. Hay que usar ±0,95 D.
- Subir el cerro 3,4 m dejó la torre detrás de la loma en un plano: hay que revisar cada clave que mira a la torre.
- Un comentario `//` en una línea de código de una sola línea rompe el bundle. Usar `/* */`.

## Qué hacer mejor en el siguiente
- Encuadrar cada palabra clave fuera de la franja de subtítulos (67–75 %) ya en la ficha, no tras la revisión.
- Para el agua que cae, probar en movimiento y de lejos antes de dar el plano por bueno: quieta se lee como chapa.
- Nubes en volumen: más detalle y color de tormenta desde el principio.
