# La lluvia que nadie le pagó · ficha de producción
Voz propia del autor, 59,86 s = 1796 f a 30 fps, 234 palabras (`words_es.json`, rehecho con `palabras.py`).
Subtítulos de una palabra. Letreros del mundo en inglés. Máximo 5 hashtags.

## Mundo (uno solo y continuo, salvo la sala del concejo)
Colinas secas de California, invierno de 1915-1916. Nada que ver con los dos anteriores (pueblo alpino cálido de abetos; catedral de piedra gris inglesa): aquí ocre, paja seca, matorral verde oliva, hormigón claro, cielo azul polvoriento que pasa a tormenta azul pizarra.

| Lugar | Qué tiene | Objeto héroe | Letreros | Vida |
|---|---|---|---|---|
| A. Loma de la torre (x 14, z −28) | Torre de madera de 6 m con escalera, plataforma con barandilla, 8 bandejas de chapa en el borde, botes de polvo, barómetro en el poste de la base, roca, matojos, chumberas | la torre con bandejas (2-4 × el héroe en plano) | `RAIN CO.` en un bote; `SECRET` en la etiqueta | polvo de las bandejas, buitre, matojo rodante |
| B. Represa (z −20) | Muro curvo de hormigón 12 m × 70 m, coronación con barandilla, vaso de barro agrietado con una barca varada, nivel de agua animable, aliviadero | el muro y el vaso seco | `RESERVOIR · NO SWIMMING` | polvo, barca, (luego) agua que sube y rebosa |
| C. Valle y pueblo (z +40 … +140) | Cauce seco de grava que serpentea, puente de madera de caballetes, 8-10 casas de adobe encalado con teja roja y tiendas de tablas con fachada falsa, eucaliptos, postes de telégrafo, colinas al fondo | el puente | `HARDWARE`, `BANK`, `BRIDGE` | gente, ropa tendida, perro, (luego) riada |
| D. Costa (z +260) | Mar, línea de costa, banco de nubes que entra rodando | las nubes | — | olas, gaviotas |
| E. Sala del concejo (interior aparte) | Paneles de madera, mesa larga con tapete verde, lámparas verdes, ventilador de techo, ventana a las colinas, bandera, papeles, pluma | el contrato `$10,000` | `CITY COUNCIL` | ventilador, humo de puro, lámparas |

Texturas fotográficas en metros (`kit/real_materials.ts`, horneadas de Poly Haven CC0 locales: `brown_mud_dry`, `dry_ground_01`, `rocky_trail`, `weathered_planks`, `rough_wood`, `white_plaster_rough_01`, `rusty_metal_04`, `gravel_road`, `sparse_grass`). Relieve real (vigas, caballetes, cornisa del muro, tejas), sin tinta en la arquitectura; tinta solo en personajes y lo que tocan.

## Luz
| Tramo | Luz |
|---|---|
| f0-745, f1281-1556 (recuerdo) | Día seco: sol dorado alto, relleno azul cielo, calima ocre al fondo |
| E (f230-379, f1669-1719) | Interior cálido de lámparas verdes + ventana fría |
| f748-1275, f1564-1668 | Tormenta: azul pizarra brillante (nunca negro), relámpagos, lluvia en franjas, faroles cálidos en el pueblo |
| f1720-1796 | Escampa: sol bajo entre nubes, todo mojado y brillante |

## Reparto (ficha original del kit, base DECKHAND y CAPTAIN)
- **Él**: flaco, traje marrón, chaleco, bombín, bigote (única marca de la cara). Color héroe: marrón tabaco con corbata mostaza.
- **Presidente del concejo** (el que se burla): redondo, traje gris perla, pajarita roja, calvo.
- **Dos concejales**: uno alto con traje azul marino y bigote canoso; otro bajo con chaleco verde y visera.
- **Vecinos**: mujer de amarillo con una silla, hombre de camisa roja con una cómoda, niño con un perro. Gente con paraguas abajo de la torre.

## Filas (una por frase)
| # | Función | Ancla (f) | Qué se ve | Cámara | Lugar | Transición | Cara | Mundo | Sonido |
|---|---|---|---|---|---|---|---|---|---|
| 1 | gancho | Subió 0 · vació 59 · bandejas 103 | f0: pisa el último peldaño con un bote bajo el brazo; en «vació» inclina el bote y el polvo gris cae en la bandeja; en «bandejas» se ven las 8 en corro | primer plano a la altura del pecho → bajada en picado por la torre en «seis metros» (f30-50) para medirla → macro del polvo en la bandeja (f59-100) → abre a la plataforma | A | — | concentrado → satisfecho | polvo que sube, buitre en el poste | golpe de bota en f0, chapa, arena |
| 2 | apuesta | represa 166 · seca 179 | extiende el brazo hacia el vaso seco: barca varada en el barro agrietado, muro al fondo | vuelo desde su hombro sobre el vaso (vista enorme) | A→B | continuo | seguro | polvo, matojo rodante | viento seco |
| 3 | burla | rió 263 · firmó 281 | sala del concejo: los tres se ríen en cadena; el presidente se seca una lágrima y firma | plano medio de la mesa, empuje al presidente | E | corte en «El» (230) | burla → firma con desgana | ventilador, humo de puro | risa NO (sin voces): golpe de mano en la mesa, pluma |
| 4 | trato | diez 306 · desbordaba 359 | macro del contrato `$10,000`; el presidente lo empuja; él se toca el bombín | macro → contra a él | E | continuo | burlón / cortés | lámpara | papel, roce |
| 5 | «Verás» | cielo 433 · clavar 449 · adelantado 518 | loma, días antes: tumbado mirando nubes con el barómetro; se levanta y clava el primer poste; el presidente le ofrece monedas y él levanta la mano: «después» | arco alrededor, macro del barómetro (siembra) | A | fundido 6 f (salto en el tiempo) en 380 | soñador → decidido → digno | nubes, saltamontes | martillo en cada golpe |
| 6 | falsa calma | semana 550 | lapso: la sombra de la torre gira; él remueve bandejas, nada | dron que rodea la torre, sol que cruza | A | continuo | paciente | sombra, polvo | tic de cuchara |
| 7 | falsa calma | Dos 571 | un buitre se posa a su lado; él lo mira | empuje corto | A | continuo | molesto | buitre | aleteo |
| 8 | la autoridad gana | agrietado 642 · echarlo 697 | macro de grietas; en la coronación del muro el presidente señala la torre con el pulgar hacia abajo | picado al barro → contrapicado a la coronación | B | continuo | burla | polvo, letrero NO SWIMMING | crujido de barro |
| 9 | giro | negro 780 · colinas 805 | el cielo se cierra sobre las colinas; todos miran arriba; el viento barre el polvo | subida enorme de dron | A/B | continuo | sorpresa en cadena | nubes, viento, relámpago | trueno lejano |
| 10 | giro | Llovió 816 | gotas gordas en el barro agrietado; los concejales bajo un paraguas | macro de gotas | B | continuo | pánico | salpicaduras | gotas |
| 11 | escalada | otro 853 | lluvia cerrada; él levanta los brazos en la torre | contrapicado | A | continuo | triunfo | lluvia, charcos | lluvia |
| 12 | escalada | ríos 877 · golpe 911 · tejados 962 | el cauce se llena de golpe; en el pueblo suben una silla, una cómoda y un perro a los tejados | vuelo valle abajo sobre el agua hasta el pueblo | C | continuo | apuro | riada, ropa tendida volando | agua, madera |
| 13 | contraste | torre 1012 · bandejas 1040 · represa 1127 | él sigue removiendo bandejas, calado, tranquilo; el agua sube por el muro | arco que baja de él al muro | A/B | corte en «Pero» (983) | sereno | agua que sube, relámpago | cuchara, lluvia |
| 14 | pregunta | botes 1163 · abajo 1204 | la gente con paraguas grita hacia arriba; él se asoma | contrapicado desde la gente | A | continuo | gente furiosa / él curioso | paraguas | (línea de personaje: «¿Qué hay en esos botes?») |
| 15 | «Verás» | secreto 1262 | macro de un bote: la lluvia despega la etiqueta `SECRET` y debajo no hay nada | macro | A | continuo | guiño | etiqueta que cae | chapoteo |
| 16 | mecanismo | presión 1342 · caía 1357 · nubes 1372 · mar 1412 · nadie 1447 | recuerdo seco: él da golpecitos al barómetro y la aguja baja a RAIN; desde la playa, el banco de nubes entra desde el mar; en el pueblo nadie mira arriba | macro → contrapicado desde la playa → vuelo por la calle | A, D, C | fundido 6 f en 1281; corte en 1372 y en 1417 | astuto | nubes que ruedan, olas | tic de aguja, gaviotas |
| 17 | mecanismo | Plantaba 1477 · tormenta 1523 | lapso: la torre se levanta tabla a tabla mientras las nubes se acercan detrás | plano fijo-lento con la torre creciendo | A | continuo | satisfecho | nubes | tablas en cadena |
| 18 | clímax (la exageración) | agua 1571 · encima 1589 · puente 1643 | silencio 10 f; el agua rebasa todo el muro en una cascada enorme; el valle ya anegado sube de nivel y el puente entero se va flotando | casi quieto → vuelo sobre el valle anegado hasta el puente | B→C | fundido 6 f en 1556 (vuelta al presente) | — | relámpago, cielo y suelo reaccionan | silencio → estruendo, madera |
| 19 | final + bucle | demandó 1738 · lluvia 1766 · pedido 1784 | sala: el presidente estampa la demanda `LAWSUIT`; corte a la loma escampando: un concejal clava la demanda en el poste; la cámara sube por la torre hasta él vaciando un bote en la bandeja, como en f0 | sube por la torre = encuadre de f0; fundido de 17 f al f0 | E → A | corte en «La» (1669), corte en «lo» (1732) | indignado / él impasible | sol entre nubes | sello, martillo, chapa |

Cortes: 230, 380 (fundido), 983, 1281 (fundido), 1556 (fundido), 1669, 1732 = 7 transiciones.

## Siembra y cosecha
- El barómetro del poste (fila 5) explica todo (fila 16).
- «Clavar un poste» (fila 5) vuelve como el clavo de la demanda (fila 19).
- La lluvia que pidió (gancho) es la lluvia de la demanda (final).

## Nuevo (además de los lugares)
Agua (nivel del vaso, cascada del muro, riada del cauce) y lluvia. Torre que crece por tablas.
