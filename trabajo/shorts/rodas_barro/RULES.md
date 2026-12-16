# Reglas de este corto (notas del autor y de MEJORAS.md convertidas en pruebas)
Cada regla medible tiene su línea PASS/FAIL en `checks.ts`.

1. **Sombra en el piso (nota del autor al aprobar la foto fija):** «ojo con la sombra de los personajes en el piso, para que se vea que el personaje 2D realmente está dentro del mundo».
   - Cada personaje pisa la altura real de su suelo (`floorY`: adarve 9,03 m, escalón 9,45 m, losas del ágora 0,06 m, barro 0,045 m, cubierta del barco).
   - En el barro, los pies se hunden 7 cm.
   - La mancha de contacto se levanta 3 cm sobre ese suelo, con *polygon offset*, para que nunca parpadee ni quede bajo el barro.
   - Además, cada pieza opaca del personaje proyecta sombra real en el mapa de sombras (la silueta cae sobre el piso).
   - Intensidad de la mancha ≥ 0,55 en todas las luces.
   - Checks: suelo = superficie real; pie sobre el suelo (≤ 6 cm por encima, ≤ 10 cm hundido); intensidad ≥ 0,55; todo actor pasa por `grounded()`.
2. **Mundo distinto de los dos anteriores** (carpintero: Florencia ocre y terracota; campana: patio chino gris). Check: lista de palabras prohibidas.
3. **Máximo 5 hashtags** en el texto de publicación. Check sobre `ENTREGA.md`.
4. **Subtítulos de una sola palabra a la vez.** Se entrega solo el video con subtítulos y su portada.
5. **Escenarios realistas:** texturas fotográficas en metros, relieve real, sin tinta en los edificios (la tinta solo en lo que tocan los personajes).
6. **Brazos y piernas:** siempre el trazo de tinta del kit con puño redondo, del color de la piel. Mirar cada forma nueva por si tiene una lectura obscena (la bolsa, la torre, el embudo, la pinza de la nariz).
7. **Manos a la altura de la cara:** al menos 1 D por delante de la cabeza o claramente a un lado. Check R6.
8. **Cámara:**
   - a ≥ 30 cm de cualquier cuerpo;
   - campo vertical ≤ 101°;
   - giro ≤ 2,5° por fotograma;
   - velocidad ≤ 0,3 m por fotograma (la subida del dron en el plano E, hasta 0,9);
   - nunca dentro de la mampostería.
9. **Cabezas hacia la cámara** (tarjetas 2D): ≤ 0,5 rad. Una mirada a otro lado se hace con las pupilas, nunca girando la cabeza.
10. **Miniatura con pose y cámara propias** (fotograma 7000), no un fotograma del video.
11. **Bucle:** el último plano termina en el encuadre y la pose del f0. Checks: salto de cámara < 0,25 m; reparto a < 8 cm.
12. **Lo aprobado no se toca:** el encuadre del f0 (gancho) y el de la foto del barro (9101, final del plano L).
13. **Ningún sombrero tapa la cara (nota del autor al ver el video):** «hay un personaje con una cubeta negra en la cabeza».
    - El velo de las vecinas era una capucha cerrada de 360°. Delante de la cara plana se veía como un cubo negro.
    - Ahora la corona es cerrada y la caída queda abierta por delante (±66°), con doble cara.
    - Check: ningún vértice de ningún sombrero queda delante de la cara (z > 0,25, y < 0,1, |x| < 0,4).
