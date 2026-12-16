# Receta 09 · El pueblo que desaparecía cada noche
15 de diciembre de 2026 · shorts/pueblo · 2190 fotogramas a 30 fps · 73 s

## Idea y guion
Ficción original. Cuando suena la campana, el pueblo se hunde por hileras. La torre aparece dos veces y permite reconocer la ciudad bajo la bóveda. Una llave pasa del niño al viajero. El retrato de la madre revela que Tomás ya estuvo allí. La pupila del ojo da paso al centro del reloj. Las 237 palabras están en script_es.txt.

## Escenarios y actuación
La vista aprobada está en fija.ts. Casas con vigas, faroles, jardineras, ventanas cálidas, tejados de colores y calle adoquinada. Hay una torre, engranajes de latón, una compuerta, un pozo de aros luminosos, una ciudad interior en terrazas y una habitación con una ventana hacia el cielo artificial. Materiales procedurales y geometría agrupada por material. La fotografía es una escena de los mismos personajes renderizada dentro del marco.

Los estilos parten del ejemplo del barco y usan el esqueleto, los ojos, el pelo y el trazo del kit. Tomás lleva casaca azul y faja roja. El niño va de amarillo con cuello rojo. Los peatones lejanos usan ocho poses de marcha renderizadas con el mismo sistema. La multitud representa la escala de la ciudad. La cifra de la narración es ficticia.

## Cámara y continuidad
11 cortes. Retirada desde el reloj, vuelo alrededor de la torre, descenso al nivel del viajero, giro junto a los engranajes, acercamiento a la llave, picado, seguimiento en caída, elevación sobre el pueblo, llegada al cerrojo, entrada en el retrato y salida por la ventana. Fundido al reloj entre 2173 y 2189. El encuadre 9002 corresponde a la portada.

## Mejora medible
El giro máximo de la dirección de cámara fuera de los cortes pasó de 2,47 grados por fotograma en el faro a 2,248 en el pueblo. Es una reducción del 9 %. La primera versión del túnel daba 3,485. Al acortar el arco alrededor de Tomás y suavizar el desplazamiento vertical, el máximo de todo el corto pasó a la salida del retrato.

La distancia mínima de la cámara a las cajas aproximadas del reparto principal fue 0,430 m. El campo máximo fue 85,95 grados. Se añadieron dos controles de contacto sobre las manos resueltas por cinemática inversa. En los tres fotogramas de intercambio, la separación máxima medida entre los centros fue inferior a 0,01 cm. Entre 1470 y 1530, mientras caminan juntos, fue 0,211 cm. Estas pruebas no miden el contacto de cada paso ni la colisión con cada superficie.

## Sonido
Toma de 90 s. Se acortaron 35 pausas y se conservó el tempo 1,000. Quedaron 72,38 s de voz a −17,9 LUFS. Música original a −38,5 LUFS. Se colocaron 367 marcas de efectos sintetizados, entre ellas campanas, pasos, madera, poleas, aire, cristal y golpes de metal. Sin grabaciones externas. La campana reaparece en la ciudad interior. Se contrastó la voz sola con la mezcla y se escuchó la narración. La interpretación particular de «mucho» se mantiene. Se ajustó el subtítulo «Ahí» a la toma. Los subtítulos presentan una palabra cada vez.

## Revisión
Dos rondas antes de la salida grande. Se adelantó la campana sobre la cornisa, se reforzó la sombra de contacto, se retrasó el hundimiento para mantener el último tejado en cuadro y se ajustó la entrega de la llave. El niño se aparta del cerrojo. Se cubrieron las esquinas del pozo y se cambió la posición de los personajes en la fotografía. Se sustituyeron los figurantes de geometría simple por animaciones con el reparto del kit.

## Control de entrega
401,4 s de render principal. Una corrección local de 42 fotogramas en el túnel necesitó 9,6 s. Los aros, que habían quedado demasiado cerca de la cámara, producían un destello en el fotograma 1194. Se amplió el radio, se redujo el brillo y se verificó la continuidad de los tiempos de presentación al sustituir el plano.

H.264 a 1080 × 1920 y 30 fps, AAC estéreo, −14,6 LUFS y pico real de −1,0 dBTP. Duración de ambas pistas 73,00 s. Se decodificaron 2190 fotogramas. Cero repeticiones consecutivas en la prueba reducida. Similitud mediana de la voz por palabra 0,988. La diferencia media entre el fotograma 2189 y el 0 en la muestra reducida fue 2,01 niveles sobre 255.

El control de cambios locales quedó en FAIL con 866 avisos, 700 de parpadeo y 166 de salto. Los diez más fuertes separados entre sí muestran el paso de los aros, la retirada del reloj, desplazamientos de la cámara, el movimiento de los engranajes y la campana. Se verificó una muestra, sin certificar cada uno de los avisos. El plano de caída conserva alternancia de luz y sombra.

## Portada y entrega
Se probaron cinco cámaras. El encuadre 9002 muestra al viajero con la llave bajo el reloj. «¿QUÉ HAY DEBAJO?» se lee en la prueba a 120 px y en el recorte centrado 3:4. Se incluyen portada limpia y nota con texto, cinco etiquetas y comentario fijado. El video de entrega lleva subtítulos integrados.

## Para el próximo corto
Comprobar las intersecciones de la cámara con cada aro o marco durante las caídas. El control de cámara contra personajes por sí solo no detecta ese problema. Conservar las pruebas de manos y añadir distancia de la llave a la cara durante el trayecto al cerrojo.
