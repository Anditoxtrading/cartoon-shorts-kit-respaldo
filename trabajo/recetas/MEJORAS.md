# Mejoras acumuladas (leer antes de cada video)

> **Desde el 19-12-2026 (nota del autor): no más mejoras.** La referencia es *Las diez monedas* (`recetas/20_diez_monedas.md`, `shorts/diez_monedas/`, `deliver/Las_diez_monedas.mp4`). Cada video nuevo debe quedar así de bien, con el mismo método: hoja de producción por palabra ancla, tres fotos aprobadas, `checks.ts` en PASS (copiar el de diez_monedas), hoja de prueba a 540 (1 de cada 24 f + palabras ancla) con una ronda de revisor independiente, render en tandas, mezcla con R16 (sin siseo), `word_check`, miniatura con fotograma propio. Lo de abajo son las reglas aprendidas, que se siguen cumpliendo.

## Reglas aprendidas (cada nota se convierte en regla + check)
- **Preferencia permanente del autor.** Para los próximos cortos, usar la cámara y los escenarios de `08_escaleras_del_faro.md` como referencia aprobada. Conservar el puerto V2 como complemento. Revisar paralaje, escala, iluminación, materiales y reflejos durante los recorridos.
- **Diseño de personajes.** Seguir la ficha original del kit incluso al reutilizar el mundo del faro. Partir del reparto base de `examples/pirate_ship/`. Comprobar en primer plano y cuerpo entero las proporciones, los ojos y el trazo frente a `references/character_sheet.md`. Excluir los diseños de ambas versiones del faro.
- **Reparto 2D completo.** Andy rechazó también los personajes de la muñeca. No reutilizar esos diseños. Comparar cada personaje, incluidos juguetes con rostro que actúan en la historia y sus copias de fondo, con la ficha 2D y el reparto original de pirate_ship. Revisar silueta de cuerpo entero, cara frontal, ambos ojos, contorno y extremidades en primer plano y en movimiento. El entorno y el mecanismo pueden tener volumen. La aprobación del escenario no valida los personajes.
1. **Cámara ↔ cuerpo ≥ 30 cm** en todo el video (checker `CLEAR camera ↔ …`). Nació de una cámara que pasaba a 20 cm de la cabeza del protagonista. En los retrocesos y las persecuciones rápidas, poner llaves intermedias que pasen POR ENCIMA o POR DELANTE de la gente.
2. **Llaves Hermite: las intermedias heredan la pendiente de sus vecinas** y se pasan de largo. Si una llave no debe pasarse, repetir la posición (llave de «parada») o acortar el tramo.
3. **El campo de visión nunca pasa de 101°**: los macros a 98, nunca a 100 (la curva se pasa de largo).
4. **Una tarjeta vista de espaldas solo muestra la peluca**: los planos de reacción, siempre con el personaje de cara.
5. **Las cuerdas que cruzan un macro se inclinan fuera del cuadro.**
6. **Nadie gira 180° en un fotograma**: dar la vuelta dura ≥ 6 f (la tarjeta pasa de canto) y los pies se quedan en la caminata, que ya planta. Lo encontró `flaw_scan.py`.
7. **Plano «de la multitud»: el sujeto de la frase en el cuadro.** Comprobar en la hoja de fotogramas clave que aparezca lo que dice la voz, no solo que haya gente.
8. **Las manos que celebran van delante del cuerpo** (front ≥ 0,5); encima de la cabeza la tarjeta las tapa.
9. **Bucle perfecto**: los últimos 21 f (desde 1819, sobre «arena seca») son los fotogramas −21…−1 de la película (`contentFrame`) y la cámara del plano 1 se prolonga hacia atrás.
10. `flaw_scan.py` marca todos los cambios de subtítulo (franja de 67-75 % de la altura) y las barridas rápidas: declarar barridas y fundidos en `flaw_meta.json` y revisar solo lo que queda FUERA de la franja.
11. **Medir la voz antes de mezclar**: `sound.py` debe decir la voz a −18 ± 2 LUFS. Si dice algo como −2 LUFS, el archivo está mal leído (WAV float). Arreglado en `audio/loudness.py`; comprobar que las pausas bajen ≥ 15 dB.
12. **Cada frase con su sujeto VISIBLE en el cuadro** («se hunde» → el patín en el barro; «arrastrando su cuerda» → la cuerda visible). La revisión lo mide frase por frase.
13. **El objeto que arrastra o lleva alguien, de lado o en diagonal a la cámara**: de frente, el cuerpo lo tapa.
14. **El público mira hacia donde estarán las cámaras**, no solo hacia la acción.
15. **Decidir el estilo de subtítulos y el «quién tiene qué» de cada frase en la hoja de producción**, antes de animar el bloque 1.
16. **Texturas propias: calcular los niveles reducidos al cargar** (`ownMips` en `pajaro_pintado/world.ts`). Sin eso, el suelo salía negro en algunas pestañas del render.
17. **Hojas de contacto con paso IMPAR** (11, no 8): un fallo que alterna entre pestañas no se ve con paso par.
18. **Fundidos con una imagen fija** del fotograma saliente, nunca con un segundo mundo 3D.
19. **El objeto del que habla la frase ocupa ≥ 8 % del ancho** (moneda ×2, pájaro dormido sin barrotes delante) y va en la mano del lado de la cámara.
20. **Nadie se sustituye en cuadro**: se queda o entra con un corte.
21. **Cámara con pendientes monótonas** (`channel` de `pajaro_pintado/shots.ts`): elimina los pasos de largo de la regla 2.
22. **Letreros y chistes fuera de la franja de subtítulos** (67-75 % de la altura).
23. **Originalidad: buscar DENTRO de YouTube**, no solo en la web.
24. **Miniatura: el objeto del tema se lee a 120 px** (agrandarlo y darle contorno si hace falta) y nada lo cruza por delante.

25. **Manos y objetos a la altura de la cara: ≥ 1 D por delante de la cabeza o claramente al lado.** Más cerca, la cabeza los tapa o los corta con borde de sierra.
26. **`hair.vol` se mide en cabezas (D)**: ~0,12 es normal; 1 es un caparazón.
27. **Pies plantados = `turn` constante.** Para mirar a otro lado gira solo la cabeza.
28. **Lo lanzado sale por un borde del cuadro**, nunca se apaga a la vista; lo que se suelta cae al suelo.
29. **Humo y polvo: pocas bolas, pequeñas, por los lados o detrás** del objeto de la frase, y desaparecen en ≤ 9 f.
30. **Al mover o añadir un accesorio, mirar qué había en ese sitio** (una copa quedó dentro del plato de salsa).
31. **Un vaivén que cambia de ritmo o amplitud entra con una rampa de 6-8 f**; si no, salta un fotograma.
32. **El sujeto de la última palabra se queda en cuadro hasta que la palabra termina**; luego la cámara vuelve deprisa al f0.
33. **Comparaciones (verdadero / falso): los dos con un primer plano parecido.**
34. **Miniatura con pose propia** (fotograma especial, p. ej. 9000), no un fotograma del video.
35. **Primero la revisión independiente sobre la pasada de 540p, después el render grande.** Nunca a la vez.
36. **No repetir el mundo de los dos videos anteriores** (nota del autor): otra ciudad o interior, otra paleta. Check: lista de palabras prohibidas del mundo anterior en `checks.ts`.
37. **Máximo 5 hashtags** en el caption (nota del autor). Check en `checks.ts`.
38. **Nada importante entre el 67 y el 75 % de alto**: ahí van los subtítulos.
39. **Un objeto clave que cae o vuela enseña siempre su cara buena a la cámara.**
40. **Cerrar las dos rondas de revisión antes del render grande.** Cumplido en el 04: 27 notas, un solo render final.
41. **Accesorios: preguntarse qué más parecen** (cuerpo, bandera, sangre). Los brazos, siempre el trazo negro del kit.
42. **Transcribir la mezcla final y compararla con la voz sola**: si cambia una palabra, bajar el efecto de ese instante.

- (06, nota del autor) Subtítulos: UNA palabra a la vez en pantalla. Entregar solo el video con subtítulos.
- (06) Para girar un objeto largo, interpolar el ángulo, nunca mezclar direcciones opuestas. Al caminar, footR va a la izquierda de la imagen.

## Herramientas nuevas
- `audio/synth_sfx.py`: efectos (agua, arena, madera, cuerda, aire, palmas) y música de cuerda pulsada por escena, sintetizados. **Sustituto**: con una biblioteca CC0 real sonará mejor (subirla de nivel en el video 02).
- `out/dbg/review_prep.py`: hoja de contacto (1 de cada 30 f) + tira del bucle para la revisión.
- Remotion en Windows con `npx.cmd`: las props van en un archivo (`--props=out/props_silent.json`), nunca en línea. Este ffmpeg usa `-fps_mode passthrough` (no `-vsync 0`).

- `out/dbg/pp_keys.py nombre f1 f2 a:b:paso`: hoja de fotogramas sueltos de la película en 30 s (composición `Keys`).
- `out/dbg/pp_sheets.py`: hojas de contacto de un video + tira del bucle.
- `shorts/pajaro_pintado/checks.ts`: un solo archivo mide cámara, aire, manos, pincel y pies.
- `shorts/pajaro_pintado/miniatura.py --render`: miniatura 1080x1920 con cámara propia (prop `cams` de `Keys`), texto de dos palabras y prueba de recorte 3:4 y de tamaño pequeño.
- Composición `Final`: subtítulos sobre el máster sin subtítulos; otro idioma no necesita otro render 3D.

- `shorts/crestas/checks.ts` + `out/crestas/check.sh`: 136 parejas, alcance de manos, pies y cámara en cada fotograma. Es el checker para copiar.
- `out/crestas/film540.sh X` (pasada de prueba) y `out/crestas/master.sh` (máster a 1080): rehacen antes la imagen del fundido.
- `out/dbg/cr_keys.py` y `out/dbg/cr_sheets.py`: hojas de fotogramas sueltos y de la película entera.
- `shorts/crestas/miniatura.py --render`: miniatura con pose y cámara propias.

- `shorts/ojos_de_vidrio/checks.ts` + `out/ojos/check.sh`: además de lo del 03, objetos que aparecen o saltan dentro del cuadro, mundo repetido y hashtags. Es el checker para copiar.
- `shorts/ojos_de_vidrio/eyes.ts`: ojos especiales encima de la cara (cuenca, ojo de vidrio, gema, guiño).
- `out/ojos/film540.sh X` y `out/ojos/master.sh`: pasada de prueba, y máster + subtítulos + mezcla en un solo paso.

- `shorts/aceite_de_sapo/checks.ts`: lo del 04 + objetos clave contra la franja de subtítulos (tabla KEY). Es el checker para copiar.
- `out/dbg/as_hear.py`: ¿se entiende cada palabra dentro de la mezcla?
- `out/sapo/patch.sh`: volver a renderizar UNA escena y ponerla sobre el máster.

## Pendiente de subir de nivel (video 06)
- `flaw_scan` por debajo de 100: declarar también las acciones rápidas (el 05 dio 438).
- Mirar cada accesorio nuevo aislado a 120 px antes del render grande.
- Grabaciones reales de vidrio.

## Pendiente de subir de nivel (video 04) - cubierto: objetos que desaparecen; abierto: objetos dentro de otros
- Checker de objetos del set dentro de otros y de objetos que desaparecen dentro del cuadro.
- Grabaciones reales de gallos, perro y maquinaria.
- `flaw_scan` sin avisos antes de la revisión independiente (351 en el 03).

## Pendiente de subir de nivel (video 03) - ver el 04 para lo que sigue abierto
- Grabaciones reales CC0 de pájaros, lluvia, trueno y pasos.
- Planos rápidos por debajo de 15 px/f de mediana.
- `flaw_scan` limpio antes de la revisión independiente.

## Pendiente del video 01, ya cubierto en el 02
- Biblioteca CC0 de efectos reales (freesound CC0, Kenney) indexada con `audio/sfxlib.py`.
- Menos transiciones por minuto si la historia lo permite (este: 16 en 61 s, en el límite).
- El checker de cámara ↔ cuerpo desde el primer bloque (aquí llegó en el bloque 3 y hubo que arreglar el 2).

## Historial
| Video | Mejora principal | Resultado |
|---|---|---|
| 01 water_on_sand | Set y personajes propios (no el ejemplo del kit); 4 lugares (desierto, corte de arena, puerta de la ciudad, bucle); checker de distancia cámara ↔ cuerpo | 61,3 s, 16 transiciones, 525 + 54 checks en PASS, −14 LUFS |
| 02 pajaro_pintado | Menos transiciones, checker único desde el primer render, 4 lugares con 3 horas del día, 8 clientes distintos, efectos reales CC0 | 58,3 s, 13 transiciones (antes 16), 30 parejas en PASS, −14 LUFS |
| 03 crestas | 136 parejas comprobadas en cada fotograma, dos rondas de revisión independiente, 5 lugares, miniatura con pose propia | 61,7 s, 11 transiciones (antes 13), checks en PASS, 351 avisos de `flaw_scan` (antes 586), −14 LUFS |
| 04 ojos_de_vidrio | Mundo nuevo (sala esmeralda y 5 lugares más), 243 parejas, 27 notas de revisión cerradas antes del único render grande, checks de mundo repetido y hashtags | 64,5 s, 11 transiciones, checks en PASS, 83 avisos de `flaw_scan` (antes 351), −14 LUFS |
| 05 aceite_de_sapo | Objetos clave medidos contra la franja de subtítulos (29), voz comprobada dentro de la mezcla, mundo nuevo (feria japonesa) | 62,0 s, 11 transiciones, checks en PASS, 438 avisos de `flaw_scan` (antes 83, solo miradas las 16 peores), −14 LUFS |
| 06 piel_azotada | Subtítulos de una palabra a la vez (con check), solo se entrega la versión con subtítulos, mundo nuevo (tribunal chino, camino, lana) | 58,1 s, 12 transiciones, checks en PASS, −14 LUFS |
| 07 camellos_del_mar | Vuelo continuo de 254 f, tres ambientes de luz, reflejo plano con oleaje, voz contrastada y 334 f submarinos corregidos | 61,67 s, 12 transiciones, 213 palabras, 149 efectos, ?14,3 LUFS, 137 avisos de control visual |
| 08 escaleras_del_faro | Cámara y escenarios aprobados para próximos cortos. Mantener el diseño original del kit para los personajes. Ver 08_escaleras_del_faro.md | 63,33 s, 11 cortes, 221 palabras, 241 efectos, -14,6 LUFS, 881 avisos visuales |
| 08 tirador_sordo | Persecución de la bala y dron de regreso en una sola toma de 818 f, mundo continuo de 140 m, 4 bloques con revisión independiente, check de bucle con manos y arma | 61,6 s, 5 cortes (antes 12), 214 palabras, 199 efectos sintetizados, checks en PASS, −14,1 LUFS |
| 09 pueblo | Giro máximo de cámara de 2,248 grados por fotograma, un 9 % menor que en el faro. Dos pruebas de manos resueltas y cierre por fundido del ojo al reloj | 73 s, 11 cortes, 237 palabras, 367 efectos, −14,6 LUFS, 866 avisos visuales |
 
## Aprendizajes del v?deo 07
- Para planos dron, comprobar el recorrido cada fotograma y qu? objetos deben existir en ese momento de la historia. Usar vuelo.ts y checks.ts como punto de partida.
- Realismo moderado. Revisar reflejo, sombra de contacto, tinta y oclusiones tanto en la imagen aprobada como en movimiento. Separar algas del eje de la c?mara submarina y palancas de la cara.
- Comparar la transcripci?n de la mezcla con la voz. Corregir solo el fondo en pasajes dudosos y medir el pico despu?s de codificar en AAC.
- Pendientes para el 08. Mejorar la continuidad de expresiones, medir el contacto de manos en cada plano y reducir avisos de parpadeo local.

## Aprendizajes del vídeo 08
- Un mundo continuo permite tomas largas: persecución, explicación y regreso sin cortar. Detalle en `08_tirador_sordo.md`.
- Todo lo que se deforma en código necesita `frustumCulled = false`, o desaparece de golpe.
- Un cuerpo tumbado necesita su propia cámara para la tarjeta, o pierde la cara.
- Cada objeto vertical (horquilla, cañón, cuernos) se mira contra las piernas en todo el recorrido.
- Pendientes para el 09: grabaciones CC0 reales para cañón, campana y pájaros; comprobar por código los solapes de objetos verticales con cuerpos.

## Aprendizajes del video 09
- Calcular la posición de los objetos a partir de la mano que devuelve la cinemática inversa. Medir la separación entre las dos manos antes y después del cambio de dueño. Ver shorts/pueblo/checks.ts.
- En caídas y túneles, comprobar la distancia radial de la lente a los aros incluso entre fotogramas de muestra. Revisar la secuencia completa si la diferencia entre dos imágenes seguidas aumenta mucho fuera de un corte.
- Usar poses de los personajes del kit para la multitud lejana. Revisar el punto más bajo y el más alto de cada vuelo. No usar figuras provisionales como figurantes de fondo.
- Conservar la referencia aprobada del faro y la ficha de personajes original. El reloj y el ojo muestran una forma de enlazar el último y el primer plano.

## El relojero que vendía minutos · 15 de diciembre de 2026

- Para los escenarios, combinar mapas de color y normales en madera, piedra, metal y tela. Mantener el estilo de los personajes. Revisar la orientación de las esferas desde la cámara.
- En las entregas de objetos, animar las dos manos alrededor de un punto común durante el relevo. Comprobar la distancia de las caras a las coronas y la posición del objeto respecto a los subtítulos.
- Para enlazar el último fotograma con el primero, prolongar la curva de cámara del inicio hacia tiempos negativos. Revisar el empalme en el vídeo final.
- Comprobar los avisos de parpadeo en secuencias de fotogramas vecinos. El borde del mostrador que cruza el encuadre y las apariciones pueden activar el detector. Ver recetas/10_relojero.md.

## La lluvia que nadie le pagó · 15 de diciembre de 2026
- Para cerrar el bucle con un mundo que cambia (mojado al final, seco al principio), terminar en el encuadre y la pose exactos del f0 y dejar el salto en el reinicio. No hacer fundidos desde una imagen congelada.
- Los checks de cara a cámara y de franja de subtítulos solo valen para lo que está en plano: proyectar con el campo y la proporción reales.
- El agua turbia es mate, de rugosidad 0,5 o más, con remolinos. La cascada lleva vetas blancas rotas y se mira en movimiento. Los frentes de ola vistos de lado se leen como carreteras.
- Revisar cada clave de cámara cuando cambia el relieve: un cerro más alto tapó la torre en un plano. Ver recetas/11_lluvia.md.

## La muñeca que perdió la voz · 15 de diciembre de 2026

- Versión descartada por Andy por el guion, la animación y la cámara. No usarla como modelo. El 79,2 % de cámara fija fue un resultado rechazado. Retirar la cuota que se había impuesto. Volver a la referencia aprobada de las escaleras del faro para cámara y escenarios y a la ficha original para personajes.
- Se permiten movimientos rápidos. Planificar para cada recorrido qué descubre el espectador, en qué palabra llega la cámara y qué acción sostiene la atención cuando frena. Verificar el ritmo en reproducción con la voz. Revisar que el guion escale hacia un remate visual y que el personaje ejecute la acción narrada en el plano.
- Vincular las sacudidas mecánicas y los sonidos a una lista común. En esta historia coincidieron nueve de nueve. El detector puede confundir los dientes del engranaje y los gestos rápidos con parpadeos. Revisar los recortes vecinos. Ver recetas/12_muneca_edison.md.

## La campana que reconocía ladrones · 15 de diciembre de 2026
- Negro sobre negro no se lee. Una mano entintada sobre una campana entintada desaparece. Hay que mostrar el contacto con la mano clara y entintarla al retirarla.
- Una holgura que no toca debe estar de lado al encuadre, no en profundidad. Una herramienta se escala desde la mano real que devuelve la cinemática inversa hasta el punto de contacto.
- Las cartas tapan lo que tienen detrás. Comprobar que nadie se interpone en la línea de cámara hacia el sujeto (el juez arrodillado tapaba la campana). Una fila vista de frente se esconde tras el primero: mirarla a unos 45°.
- Los sonidos salen de `eventos.ts`, que lee los mismos fotogramas que la animación. Ver recetas/13_campana.md.

## El carpintero que dejó de ser él · 16 de diciembre de 2026
- Objetos pequeños en plano medio vertical (monedas, cuencos): escalarlos 2-3× o no se leen. Un objeto que va a las manos debe estar antes en el mundo, o hace «pop».
- «Mirarse las palmas» con puños redondos: manos juntas delante del pecho y ojos «big» con `look` abajo. Nada sujeto a la altura de la cara: tapa la cara.
- La miniatura con fotograma propio (THUMB fuera del rango del film) funciona y no toca el video. Los pasos del sonido se detectan de la altura de los pies. Ver recetas/14_carpintero.md.

## La torre que se hundió en la porquería · 16 de diciembre de 2026
- Sombra en el piso (nota de Andy): cada actor pisa `floorY()` real; la mancha del kit va 3 cm sobre ese suelo con polygon offset; la silueta opaca proyecta sombra; en barro, pies hundidos 7 cm. Check en `checks.ts` (R1). Reusar `sombra.ts`.
- Objetos gigantes (torre de 40 m): nunca filmar desde debajo; se ven solo tablas. Distancia de lado para el gag y macro con fov 32-36 para que un movimiento de 40 cm se lea.
- Una ola o un efecto con valor «apagado» por defecto debe ser −1, no 0. Barro mate (rugosidad ≥ 0,5) o se lee como agua o hielo.
- Miniatura: personajes a 3 m de la lente con el gran objeto detrás contra el cielo. Ver recetas/15_rodas.md.
- Sombreros de las cartas (nota de Andy, Rodas): nada que envuelva la cabeza 360° (capucha, velo, turbante caído). Delante de la cara plana se lee como un cubo negro. Dejar la parte de abajo abierta por delante con LatheGeometry(phiStart, phiLength). Check `faceCover()` en sombreros.ts (R13).

## Calidad de animación (nota de Andy sobre Rodas v2) · 16 de diciembre de 2026
Medir antes de mirar: R14-R17 en `shorts/rodas_barro/checks.ts`, reutilizables.

**Vertidos.**
- Todo líquido que cae se construye: tubo sobre la parábola real, con grumos y salpicadura.
- Se comprueba en pantalla: ≥ 15 f y ≥ 6 % del alto del cuadro.
- Marrón muy oscuro: bajo antorchas, el marrón claro brillante parece plástico u oro.

**Personajes vivos.**
- Check de movimiento por segundo y de nadie congelado 2 s.
- Cada frase lleva un gesto grande.
- Las manos siguen al objeto que gira.
- Los extras reaccionan en cadena y los que esperan hacen algo (secarse la frente, sacudirse el barro).

**Cortes.**
- Dentro de un lugar se viaja (tomas únicas).
- Cada corte cambia lugar, escala o luz sobre una palabra.
- Cortes por coincidencia: de oscuro a oscuro, de cielo a cielo.

**Tomas épicas.**
- ≥ 3 vuelos declarados, con límites del kit: 6°/f y 1,4 m/f.
- Los objetos gigantes se recorren en 3/4, nunca pegados a una cara plana.
- Ir por el lado al sol.
- Check de que la lente no entra en edificios, incluidas las torres que sobresalen del muro.
- (Rodas v3, revisor) Antes de dar por buena una toma, comprobar: brazos al alcance (~0,6 m) de lo que sujetan; nada pegado a la lente (postes, chorros); el gesto clave (señalar, empujar) se ve con cartas de cara a cámara; picados ≤ 35° si hay sombreros de ala; el clímax con un movimiento grande que vuelva a su estado (bandazo, sacudida) para no tocar fotogramas aprobados.
- (Carta canta, revisor) **Objetos que cuentan la historia:**
  - Pintar su cara visible con lo que los hace reconocibles: el melón partido lleva corteza verde, pulpa salmón y pepitas; una caja de arena no es un montículo.
  - Si hay que contar algo (5 y 4, 8, 10 círculos), los objetos van separados, sin taparse y fuera de la franja de subtítulos. Cada unidad se marca con un gesto o un salto.
- (Carta canta, revisor) **El bucle se mira con la tira de los últimos 12 + primeros 6 fotogramas antes del render final:** cualquier prop que cambie (la venda) rompe el cierre.
- (Carta canta) **Hoja de prueba a 540 (1 de cada 24 f, ~30 s) antes de cada máster:** se encontraron cuatro rondas de encuadres malos (cabezas cortadas, actores pegados a la lente) que los checks no ven.
- (Cometa de fuego, revisor) **Objetos de luz (estrellas, destellos):** su tamaño se calcula con la distancia a la cámara (fracción fija del alto del cuadro), nunca en metros fijos. Si no, un sprite de 10 m pegado a la cámara llena el cuadro de blanco.
- (Cometa de fuego) **Después de andar, el cuerpo vuelve a cámara poco a poco (12 f):** un giro instantáneo hace saltar lo que lleva en la mano (antorcha, espada) 0,6 m en un fotograma. Lo mide el check de saltos de postes.
- (Cometa de fuego, revisor) **Taludes y murallas de tierra se filman de frente o desde lejos:** de cerca los terrones de nieve parecen rocas low-poly.
- (Cometa de fuego, nota del usuario) **Si el guion dice ejército, tropas o soldados, se ven decenas, no un puñado:** ≥ 30 figuras en cuadro, en filas que se pierden al fondo, cada una con arma o antorcha y moviéndose. Va con check (R14 en shorts/cometa_de_fuego/checks.ts; contar cabezas proyectadas dentro del cuadro). Los dos bandos con colores y cascos distintos.
- (Cometa de fuego) **Estrellas y astros pintados con blending normal y sin niebla:** un sprite aditivo sobre cielo claro se quema en un disco blanco y parece la luna.
- (Agua del Ganges, revisor) **Cartas en interiores: la luz de pintado viene del lado de la lámpara que mira a la lente.** Si la lámpara queda detrás del personaje, toda la carta cae en sombra y la sombra por defecto del kit es lavanda: la ropa crema sale lila. En film.ts se mezcla la dirección de la lámpara con la de la cámara.
- (Agua del Ganges, revisor) **Un corte transversal (jarra, barco) necesita tres cosas para leerse:** borde del material cortado (plata), línea de agua clara con brillo y el nivel por debajo del borde que sube con la palabra. Un relleno plano de un solo color parece un dibujo pegado.
- (Agua del Ganges, revisor) **Lo que cae al suelo no puede ser del color del suelo:** la tierra roja sobre la alfombra roja desapareció. Cambiar color o suelo, y que quien vierte no tape el chorro (apartarlo ≥ 10° del eje de la cámara).
- (Agua del Ganges, revisor) **Un giro de cámara ≤ 1,5°/f deja un tránsito vacío:** si una panorámica tarda 30 f en llegar, poner a alguien actuando en el camino (aquí un criado que señala el mural en «océano»).
- (Agua del Ganges) **El GPU puede estropear fotogramas sueltos** («GPU state invalid» en el log: muros negros). Tras cada máster, `revisa_negros.py` compara cada fotograma con sus vecinos dentro de la toma y da la lista para renderizar otra vez.
- (Agua del Ganges, petición del usuario) **Aviso de «me gusta» en todos los videos, sin pausa:** columna de botones (me gusta, comentar, guardar, compartir) abajo a la izquierda a mitad del video, durante 3,5 s. La mini mascota ZUNARA cae sobre el corazón, que se pone rojo, y baja saltando por los botones. Se hace con `marca/me_gusta.py` y se pega al codificar (`entrega.py`, `ME_GUSTA_F`), con toques suaves en `mezcla.py`. Va en un momento tranquilo (35–70 % del video) con el lado izquierdo libre; los subtítulos no se mueven.
- (Elefantes de Metelo) **El 9:16 es estrecho: a 5 m de la lente la mitad del ancho es ±1,6 m.** Los secundarios se colocan con `mk(vista, profundidad, lado)` sobre la vista real de la toma y con |lado| ≤ 0,3 × profundidad; si no, se salen del cuadro.
- (Elefantes de Metelo) **Tomas encadenadas sin corte: el mismo reparto en las dos funciones de toma.** Quien está al final de una y no al principio de la siguiente se teletransporta (check de saltos ≤ 16 cm/f para actores, ≤ 22 cm/f para animales). En un barrido entre dos escenas, los dos repartos existen durante el barrido.
- (Elefantes de Metelo) **Animales y objetos de perfil que se mueven mientras la cámara orbita:** su dirección en la imagen se calcula con la cámara cada fotograma (`facing()`), así pasan de canto poco a poco y no se voltean de golpe (check R12 de giros de canto ≥ 6 f).
- (Elefantes de Metelo, revisor) **Un corte bajo el agua se lee si:** la lente está por debajo de la línea de agua, la cara de corte es casi transparente arriba y está a ~1 m de lo que enseña, el objeto está bien hundido (balsa cargada) y lo que pasa (subir, la boya) ocupa ≥ 8 % del cuadro y entra entero.
- (Elefantes de Metelo) **Cielo de atardecer con degradado:** `uTintTop`/`uGrad` en cielo.ts (cálido abajo, azul en el cénit); teñir todo el cielo de naranja lo deja marrón y malva.
- (Elefantes de Metelo) **El reloj del mar (`sea.update(t)`) también hace bucle:** en la última toma usar t = (f − N)/30 para que llegue a 0 en la costura; si no, la orilla salta entre el último fotograma y el primero (lo vio la tira del bucle, no los checks).

## Las diez monedas · 19 de diciembre de 2026
- **Nada que se construya por fotograma sin liberarse:** `disposeCharacter` solo libera la carta; sombreros y accesorios colgados del personaje se clonan de un prototipo (comparten geometría y material). Con fuga, la GPU se reinicia a los ~250 fotogramas (Context lost). Ver `shorts/diez_monedas/sombreros.ts`.
- **Lo que debe leerse bajo agua transparente va en la pasada transparente** (`transparent = true`, `depthTest = false`, renderOrder alto): `renderOrder` no salta de la pasada opaca a la transparente.
- **Objetos en mano fuera de la franja de subtítulos**: check por tramos de ≥ 8 f (los pasos de cámara se permiten). Ver `checks.ts`.
- **Plantas de cámara con el set, no solo con el reparto**: árboles, faroles, juncos y mostradores se cruzaron en la lente en tres planos.
- **Revisor de la animación en una ronda** con la hoja de 540 (1 de cada 24 f) más los fotogramas de cada palabra ancla.
- (Diez monedas, nota del autor) **Nada de «chhhh» de fondo:** un ambiente hecho con ruido filtrado en banda ancha (río 300-2400 Hz, grillos de ruido) suena a siseo continuo. El agua se hace grave (ruido < 400 Hz que respira) con burbujas y gotas sueltas; los grillos, si los hay, tonales y a ratos. Check en `shorts/diez_monedas/mezcla.py` (R16): siseo continuo > 1,5 kHz del ambiente ≤ −62 dBFS (era −39,4).
