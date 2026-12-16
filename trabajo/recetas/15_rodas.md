# Receta 15 – La torre que se hundió en la porquería
Fecha: 16 de diciembre de 2026 · Carpeta: shorts/rodas_barro/ · Duración: 62,4 s (1872 f) · Render: motor propio (run.cjs, ANGLE D3D11), máster 1080 en una pasada
Estado: entregado en la parada 4, pendiente de la aprobación de Andy.

## Idea y guion
- Hook: «Mandó echar toda la porquería de la ciudad por un agujero de su muralla». Fuente: Vitruvio X.16. Diogneto contra la helépolis de Demetrio (Rodas, hacia 305 a. C.).
- Gran exageración: la torre de 40 m se hunde de golpe en el barro y levanta una ola (fila 12).
- Cierre en bucle: el plano O vuelve al encuadre del gancho. Las claves del primer plano se prolongan hacia tiempos negativos, desplazadas −N.

## Nota del autor al aprobar la foto → regla R1
- «Ojo con la sombra de los personajes en el piso».
- `sombra.ts` → `grounded()`:
  - la mancha del kit sube 3 cm sobre el suelo real, con polygon offset;
  - las piezas opacas de la carta proyectan sombra en el mapa de sombras;
  - intensidad de la mancha ≥ 0,55 por luz (`SHADOW` night/dawn/day).
- `layout.floorY(x, z)` devuelve la altura real de cada superficie: escalón, adarve, estilóbato, losas, barro.
- En el barro, los pies se hunden 7 cm y las ruedas llevan un labio de barro.
- Checks: suelo = superficie real, pie entre +6 cm y −10 cm, todo actor por `grounded()`.

## Lo que costó (y cómo se arregló)
- Un `fx.wave` que vale 0 por defecto deja la ola siempre visible: «ninguna» tiene que ser −1.
- Para una ola de barro, usar un toro de tubo fino escalado en altura. Un toro gordo escalado en radio se lee como un tubo gris que tapa a los soldados.
- Un casco de barco hecho con media esfera girada `rotation.x = PI` es una cúpula que tapa la cubierta. Usar un cuenco con DoubleSide.
- Barro con rugosidad 0,26 refleja el cielo del amanecer y se lee como agua o hielo. Usar rugosidad 0,55 y un tinte cálido.
- Una tienda roja con forma de cono se lee como un cono de tráfico: usar cuero pardo.
- Las manos que empujan ruedas: el agarre sale de `wheelGrip()` (la rueda real) y no a ojo. Bajarlo a 0,88-1,0 m evita que las manos queden a la altura de la cara (R6).
- Para que un tirón en bucle cierre limpio, darle un número entero de ciclos en N (39 ciclos en 1872 f).
- Para que un personaje mire hacia otro lado, girar las pupilas (cara LOOKUP), no la cabeza (R9).

## Revisor independiente: dos rondas
- 1.ª ronda, 12 fallos. Los más graves:
  - el hundimiento se filmaba bajo la panza de la torre;
  - el trofeo, demasiado pegado;
  - el rey sin barco;
  - una miniatura oscura;
  - la torre en el sitio equivocado de noche;
  - un poste saliendo de la cabeza del arquitecto.
- 2.ª ronda, 8 fallos. Arreglados: la ola, la macro de la rueda (fov 32-36, para que los 40 cm de hundimiento se vean), los brazos del rey, el arquitecto grande delante del trofeo.
- Quedan flojos, sin tocar:
  - la súplica de rodillas (las cartas «agachadas» parecen caminar);
  - la grúa de la maqueta, demasiado pequeña para leerse;
  - los soldados detrás del eje en L.
- Lección: la cámara de los planos con la torre necesita distancia. Bajo los 40 m de torre solo se ven tablas.
- Miniatura: dos soldados embarrados a 3 m de la lente y la torre inclinada detrás, contra el cielo. Desde detrás de la torre solo se veía una pared oscura.

## Sonido
- `eventos.ts` saca del código los pasos (pies que bajan), los golpes de cadena (2 por ciclo), los tambores (palos arriba) y los cortes.
- `mezcla.py` sintetiza:
  - cadena, chorro, cubos, barril, ejes, tambores, temblor;
  - el hundimiento (boom + chapoteo + terrones);
  - burbujas en la macro, remos, aplausos.
- Fondo: −30,7 LU, música −38,5. Mezcla −14,5 LUFS.
- `word_check`: PASS en la mezcla y en el archivo final.
  - Al principio se perdían «muralla» (f92) y «mar» (f1709) bajo el chorro de porquería y el aplauso.
  - Se arregló con un duck en `duck.json` (f78-100 a 0,25-0,3, f1706 a 0,35) y retrasando el aplauso 10 f.
- Final: −14,46 LUFS, pico real −1,99 dBTP. El empalme del bucle f1871 → f0 está limpio.
- `flaw_scan`, con `flaw_meta.json`: se revisaron los eventos que quedan (182 parpadeos, 32 pops); todos son cortes, el hundimiento y la ola, el brillo del mar, la bolsa que pasa de mano y el aplauso.
  - Un fallo real arreglado: la torrecita de la maqueta saltaba a la garra en f306. Ahora viaja con una mezcla durante la subida.
- Render del máster: 1873 fotogramas en 23 min (~0,75 s por fotograma).

## Después de la entrega
- Nota de Andy: «hay un personaje con una cubeta negra en la cabeza».
  - Era el velo de las vecinas n1 y n3: un torno de 360° que cubría la cara.
  - Se abrió por delante; ahora se ve blanco, enmarcando la cara.
  - Regla R13 con check `faceCover()`.
  - Se volvieron a renderizar los 732 fotogramas donde salen esas vecinas.
