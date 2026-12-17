# Receta 16 – Carta canta
Fecha: 16 de diciembre de 2026 · Carpeta: shorts/carta_canta/ · Duración: 62,1 s (1864 f) · Render: motor propio (run.cjs, ANGLE D3D11), máster 1080 en una pasada (~65 min por máster; se hicieron dos)

## Idea y guion
- **Idea / hook:** «Escondió una carta detrás de un muro para que no lo viera comer». Fuente: Inca Garcilaso, «Comentarios reales», libro IX, cap. 29. Es el «Carta canta» de Ricardo Palma.
- **Gran exageración:** al leer el patrón, la carta crece como un gigante con un ojo en el lacre y brazos de papel, y los señala.
- **Cierre en bucle:** al siguiente viaje le vendan los ojos a la carta y la meten en el hueco del muro. Ese plano es el fotograma 0.
- **Palabras del guion:** 233, con la voz de la usuaria.

## Set
- **Tres lugares:**
  - el paredón de adobe en el arenal (mediodía, cielo kloppenheim_06);
  - la hacienda de Pachacámac con ramada de caña y campo de melones (mañana);
  - el patio de Lima con muros azul añil, balcón de madera, escritorio y baldosas (tarde, cielo kloofendal).
- Los tres se unen por vuelos. Una pausa de arena (fila 19) ilustra el «aunque entierres el papel».
- **Utilería:**
  - melón: piel amarillo-verdosa con red pálida;
  - carta: solapa y lacre mate;
  - hoja abierta: escritura con círculos que se dibujan uno a uno;
  - cesto de caña y pluma.

## Personajes
- **Reparto:** el listo (rojo, cinta amarilla), el miedoso (verde azulado, gorro), el capataz (sombrero), el patrón (levita negra), el criado y los peones.
- **Brazos:** siempre trazos de tinta del kit.
- **Alcance del brazo (1,12 D ≈ 0,56 m):** como no llega a mucho, los cestos van a la espalda, el capataz lanza la carta por encima de la mesa y el patrón cuenta señalando con el dedo.

## Cámara y cortes
- **11 cortes**, todos sobre palabra: 124, 436, 551, 682, 1030, 1279, 1385, 1486, 1554, 1598 y 1762.
- **Vuelos:**
  - subida sobre la hacienda (334–436: 113 m, sube 22 m), con corte en «soltaba» al camino. Antes era un vuelo de 145 m hasta el camino, pero el revisor encontró 1–4 s vacíos;
  - sobre el muro (592–682);
  - órbita de 345° alrededor de los cestos 5 y 4 (801–945, termina en el plano bajo de la fila 10, sin corte);
  - vuelo sobre los tejados de Lima (1030–1110);
  - media órbita en el patio (1668–1708).
- La pluma dibuja los círculos en macro y la toma se sostiene hasta 1466, para que se vean los 10.

## Sonido
- Voz sin tocar.
- **Efectos sintetizados** (synth_sfx), con los fotogramas sacados del código (eventos.ts):
  - pasos y caída de cada melón (10 en la fila 4 y 10 en la fila 16);
  - crack, jugo y pepitas en los dos melones partidos (640, 998);
  - el lacre que salta en migas (1108);
  - la carta gigante (whoosh + boom);
  - choque de manos (790), golpe al caer de espaldas, toques al contar y brillo del halo.
- Música original en dórico, muy baja (−38,5 LUFS), con silencio justo antes de la carta gigante.
- El «shh» se hace con un whoosh del dedo, nunca con ruido que suene a voz.

## Miniatura (obligatoria, se entrega junto al video)
- THUMB = 7000 (actuación de f 1192): la carta gigante con su ojo sobre los dos cargadores, en el patio azul.
- Texto en dos líneas: «CARTA» en blanco y «CANTA» en amarillo.
- Prueba a 120 px y recorte 3:4 en out/carta/portada_prueba.jpg.

## Checkers (números reales)
- `checks.ts`: RESULT PASS (28 líneas). Valores destacados:
  - giro fuera de vuelos 2,43°/f y velocidad 0,13 m/f;
  - en vuelo 5,68°/f y 1,33 m/f;
  - costura del bucle 0,002 m y 0,07 m;
  - lente ≥ 0,40 m;
  - R15: cestos 5 y 4 en cuadro 75/75;
  - R14: carta 15–35 % del ancho.
- Mezcla: −14,49 LUFS, pico −1,99 dBTP. `word_check`: solo 7 avisos, todos números que el reconocedor escribe en cifras (diez → 10); ninguna palabra tapada. `flaw_scan` tras el arreglo: los avisos que quedan son movimientos previstos (saltos de melón, toques, pasos); el único pop real (el patrón enderezándose de golpe en 1646) se corrigió.

## Qué mejoré respecto al video anterior (medible)
- **checks.ts más estrictos:**
  - ningún actor salta más de 12 cm/f dentro de una toma;
  - ningún objeto salta más de 30 cm/f;
  - nadie queda quieto 2 s en pantalla (ventanas de 60 f);
  - manos en la cara (R7) medidas contra la dirección de la cámara.
- **Órbita como plano épico:** el criterio R17 acepta un giro ≥ 270° además de ≥ 25 m o ≥ 15 m de subida.
- **Juntas sin corte:** C→D, J→K y T→U son cámara continua.

## Qué falló / errores nuevos (→ known_errors)
- **Melón en la boca:** tapaba la cara al comer (G y K). La mitad va 0,45 D al lado y 0,75–0,9 D delante, por debajo de la boca.
- **Plano de la oreja (H):** a 1,35 m cortaba a los dos. A 3 m con fov 50 entran los dos y la carta sigue en el 25 % del ancho.
- **Macro de la pluma:** apuntaba al centro de la hoja y los círculos están abajo. Apuntar al punto real de la pluma (sale de cast()) y sostener el macro mientras se dibuja.
- **Vista cenital sobre los sombreros (G):** feísima. El vuelo sobre el muro baja por un lado, no por encima.
- **Curvas de Hermite:** las claves muy juntas generan picos de velocidad (1,6 m/f). Separar las claves 20 f o más y medir siempre con checks.

## Qué hacer mejor en el siguiente
- Revisar el encuadre de cada toma con una hoja de 1 de cada 24 f antes del render final, no después: aquí hicieron falta 4 rondas de prueba (≈ 30 s cada una a 540).
- **La revisión independiente (1 ronda, 12 puntos) encontró lo que los checks no miden:**
  - la venda desaparecía al cerrar el bucle (ahora está ya en el gancho: es el segundo viaje);
  - las mitades de melón parecían platos (ahora tienen cara pintada con corteza verde, banda pálida, pulpa salmón y pepitas);
  - las huellas octogonales parecían sombras sueltas (ahora son de 20 lados y más tenues);
  - el montículo de arena parecía una caja (ahora es una cúpula);
  - el conteo del patrón no se leía (ahora 8 melones sobre el escritorio que saltan uno a uno al contarlos);
  - en la salida, los cargadores salen en primer plano y el patrón con el halo queda al fondo.
- **Checks pendientes:** que un objeto «flotando» (la carta en el cinturón sin cinturón visible) se note, y la oclusión de los cestos en la órbita. Por ahora solo se ven en las hojas.

- **Segunda ronda del revisor (5 puntos):**
  - el criado tapado detrás del patrón parecía un doble (ahora está a un lado desde la fila 18);
  - el halo apenas se veía (ahora entra antes y es mayor);
  - la mano tapaba la pluma (ahora la sujeta a 20 cm de la punta);
  - el vuelo vacío pasó a ser un corte;
  - la cara del listo salía cortada al empezar la salida.
