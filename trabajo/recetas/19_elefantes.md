# Receta 19 – Los elefantes que no sabían que flotaban
Estado: entregado, pendiente de la opinión del usuario.
Fecha: 19 de diciembre de 2026 · Carpeta: shorts/elefantes_metelo/ · Duración: 61,9 s (1856 f) · Render: motor propio (run.cjs, ANGLE), máster 1080 en una pasada (9,6 min, 0,31 s por fotograma; luego 132 f del final otra vez para el bucle del mar)

## Idea y guion
- **Hook:** «Subió ciento veinte elefantes de guerra a unas tinajas vacías y los mandó al mar». Lucio Cecilio Metelo tras Panormo (250 a. C.); sin nombres en la voz. Fuentes en SOURCES.md (Frontino 1.7.1, Plinio 8.16, Zonaras/Dion 11).
- **Gran exageración:** a mitad del estrecho un elefante se asoma y la balsa se escora 35°; las tinajas de un lado salen chorreando, los remeros se quedan con la boca abierta; los higos lanzados al otro lado la enderezan.
- **Aviso de me gusta:** columna de botones con la mini ZUNARA, f940–1043 (3,5 s), abajo a la izquierda (x 14, y 900) sobre la arena de la escena de las apuestas; los subtítulos de esa ventana van a ≤ 700 px de ancho para no empezar antes de x 190.
- **Cierre en bucle:** Italia se rueda en el mismo decorado de playa; la cámara vuelve exactamente al encuadre de la foto 9100 con el reparto de f0 (costura 0,02 m de cámara, 0,005 m de reparto).
- **Palabras del guion:** 232, con la voz del usuario (30 pausas acortadas, tempo 1,011).

## Set (mundo nuevo: Sicilia y el estrecho, h. 250 a. C.)
- Playa de embarque con arena ocre, matorral, pinos piñoneros, campamento romano con empalizada y estandartes SPQR, corral de troncos con cuatro elefantes, barcas varadas, redes.
- El estrecho turquesa (mar del kit), montes de Italia con color por altura (sin facetas low-poly), cielo con degradado de atardecer (nuevo `uTintTop/uGrad` en cielo.ts).
- Mercado de un pueblo en cuesta (toba, tejas, toldos de lino, carteles «SOLD OUT» y «LAST JARS» que gira a «SOLD OUT»).
- Llano de Panormo (rastrojo, olivos, humo del campamento cartaginés).
- **Corte bajo el agua:** cara de corte translúcida colocada delante de la lente, superficie recortada con un plano de recorte (solo existe más allá del corte), pared de fondo, lecho, rayos de sol aditivos, burbujas y peces.
- 17 balsas (24 tinajas tapadas instanciadas, separadores, vigas, tablones, tierra, ramas, cerca) que se construyen por partes: `build(tierra, ramas, cerca)` y el armazón que cae (`frame`).

## Personajes
- General (cresta roja), 40 legionarios, viejo pescador, 3 mercaderes, 2 cuidadores cartagineses, 6 campesinos; base DECKHAND, brazos de tinta.
- **El elefante (lo nuevo):** tarjeta 2D articulada por piezas (cuerpo, 4 patas, cabeza, oreja, ojo intercambiable, trompa de cinta dinámica, cola). Anda (secuencia lateral), corre, se sienta, se asusta, se gira pasando de canto (d de −1 a 1, ≥ 6 f, con check R12), se inclina con la balsa (roll en el plano de la imagen), viste torre y gualdrapa cartaginesas. La dirección en la imagen se calcula con la cámara (`facing()`) para que la órbita de 360° no lo voltee de golpe.

## Cámara y cortes
- 12 cortes: 142, 188, 275, 416, 562, 664, 855, 936, 1328, 1477, 1568, 1724.
- Vuelos: A gancho (bajada a las tinajas y subida a 16 m), B paseo por la calle del mercado bajo los toldos, cenital de las tinajas → choque, huida por la playa, barrido de las apuestas al cara a cara, **toma única 1064–1240 con órbita de 360° alrededor de la balsa mientras se construye el corral**, D dron al atardecer que acaba en la foto 9102.

## Sonido
- Voz sin tocar; efectos sintetizados en los fotogramas del código (eventos.ts): golpes huecos en la tinaja, palmadas y escudos en la risa (sin voces), barrito como trompa de metal, crujidos de madera, chapoteos, tambor, mordisco, monedas, siseo de tierra, mazos, burbujas, crujido largo de la escora, ola.
- Música original en modo frigio (pulsada y tambor de marco), −38,5 LUFS, con silencio en «¿Cómo se convence…?» y antes de la escora.
- Archivo final −14,53 LUFS, pico −1,69 dBTP. `word_check` sobre el .mp4: 2 avisos que son del reconocedor y no de la mezcla («diez» lo escribe «10»; «llevó» lo oye «llegó», igual que en la voz limpia).

## Miniatura
- THUMB = 7000: el general en la puerta de la balsa-corral con el elefante, las tinajas debajo y los legionarios riéndose; texto «120 ELEFANTES» en blanco y «SOBRE TINAJAS» en amarillo arriba (y 330/500).

## Checkers
- `checks.ts`: RESULT PASS (14 reglas medidas):
  - giro fuera de vuelos ≤ 0,52°/f; en vuelo 5,12°/f y 0,77 m/f;
  - 4 tomas épicas (la órbita gira 450°);
  - costura del bucle 0,020 m (cámara), 0,005 m (reparto), elefante 0,000 m;
  - giros del elefante de canto ≥ 6 f; lente ≥ 1,3 m del reparto;
  - vertidos de tierra 35 f y 13–16 % del alto;
  - nadie congelado 2 s;
  - **R14: ≥ 30 soldados en cuadro en tres escenas** (risa 30–31, Panormo 31–32, apuestas 36).
- `revisa_negros.py` sobre el máster: 2 avisos (591-592), falsos: la cámara baja deprisa sobre las tinajas.
- **Tira del bucle:** la orilla saltaba entre 1855 y 0 porque el reloj de las olas no era cíclico; ahora en la última toma el mar corre hacia el tiempo 0 (corte en 1724) y la costura es invisible.

## Qué mejoré respecto al video anterior (medible)
- **R14 en tres escenas con tropas, frente a una sola en el 18** (Londres): 30-36 figuras con la cabeza en cuadro, medido por check.
- **Primer personaje no humano articulado** con su propio check de giro de canto (R12) y de saltos (≤ 22 cm/f).
- **Toma única más larga con giro: 176 f y 450°** (en el 18 el vuelo más girado tenía 198°).
- Mejora declarada en la hoja («probar los gestos clave con 3-4 fotogramas a 540 y cerrar en una ronda»): **no se cumplió**. Se probaron gestos en ocho tandas sueltas antes de la hoja completa, pero el revisor necesitó **dos rondas** (10 notas y luego 2), igual que en el 18.

## Qué falló / errores nuevos
- **El cuadro vertical es estrecho:** a 5 m la mitad del ancho es ±1,6 m. Personajes colocados «a 2-3 m del centro» quedaron fuera de cuadro varias veces. Desde ahora las marcas de los secundarios se ponen con `mk(vista, profundidad, lado)` y |lado| ≤ 0,3 × profundidad.
- **Escenas encadenadas sin corte:** un actor que existe en una toma y no en la siguiente se teletransporta. Los checks de salto (actores ≤ 16 cm/f, elefantes ≤ 22 cm/f) lo encontraron cinco veces (el general, los obreros de la balsa, el knocker del gancho).
- **Un barrido entre dos escenas necesita a los dos repartos en cuadro durante el barrido:** entre 1008 y 1029 el general y el elefante no estaban en el `cast` y el barrido aterrizaba en arena vacía.
- **El corte bajo el agua:** con la balsa al 42 % de calado casi no se ven tinajas. Hace falta balsa más hundida (cargada), lente por debajo de la línea de agua, cara de corte muy transparente arriba y la cara a ~1 m de las tinajas.
- **Elefante sentado:** las patas traseras giradas 1,35 rad salían hacia el lado; plegadas (0,55 rad y acortadas) se leen como agachado.
- **El mar del kit no es cíclico:** en el bucle, el reloj de las olas de la última toma debe terminar en el mismo valor que el del fotograma 0.
- Las cartas vistas desde muy arriba (cenital ≥ 80°) se ven de canto: el cenital quedó en ~63°.

## Qué hacer mejor en el siguiente
- Antes de animar, dibujar en planta (`mk`) cada toma con su encuadre real de 9:16, no solo la posición de la cámara.
- Para cerrar en una ronda: enseñar al revisor una hoja de fotogramas clave por palabra ancla (no cada 12 f) antes de la hoja completa.
- El elefante bajo el agua sale rosado con la luz de atardecer: dar a la sección su propia luz fría.
