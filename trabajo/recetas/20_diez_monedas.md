# Receta 20 – Las diez monedas
Estado: entregado y tomado por el autor como **referencia de calidad** (19-12-2026): los siguientes videos deben quedar así de bien, sin buscar mejoras.
Fecha: 19 de diciembre de 2026 · Carpeta: shorts/diez_monedas/ · Duración: 61,9 s (1856 f) · Render: motor propio (run.cjs, ANGLE), máster 1080 en varias pasadas por los reinicios de la GPU (ver «Qué falló»); de 0,8 s/f en planos sencillos a ~9 s/f con la multitud

## Idea y guion
- **Hook:** «Gastó cincuenta monedas en antorchas para buscar diez que se le cayeron al río». Aoto Fujitsuna en Kamakura (Taiheiki, libro 35); sin nombres en la voz. Fuentes en SOURCES.md (Wikipedia en japonés y una página local; el texto original no se leyó). La existencia del juez está discutida.
- **Gran exageración:** el pueblo entero en el río con antorchas, 41 figuras en cuadro (R14).
- **Cierre en bucle:** de madrugada el comerciante vuelve solo, se agacha en el sitio del juez con su misma pose y el encuadre exacto de f0 (costura 0,0000); el salto del comerciante al juez es el chiste del bucle.
- **Palabras:** 232, voz del usuario (78,5 s en bruto, 30 pausas acortadas, tempo 1,104).
- Candidatas descartadas por saturadas: el monje y el buey de hierro, la pipa de Sinan, el barco de turba de Breda, el grito del obelisco.

## Set (mundo nuevo: Kamakura de noche)
- Río Nameri de poca agua: lecho de piedras, agua oscura semitransparente con anillos donde entra cada cuerpo, reflejos alargados de cada llama, juncos y susuki.
- Puente en arco de madera oscura con remates de bronce; casas de tablas con techo de paja, ventanas de papel encendidas y farolillos rojos; faroles de piedra; arces rojos y un sauce de hebras finas; el puesto de antorchas («TORCHES»).
- Habitación del juez: tatami, papel, andon encendido, mesa baja con sal y un pescado seco.
- De día (fila 16): el mismo margen con puestos «RICE» y «SANDALS» y una noria con cangilones.

## Personajes
- Juez (gorro eboshi alto sin ala, sin pelo bajo el gorro para no dibujar un aro), criado, comerciante gordo, vendedor, arrocero, sandalero, panadero, abuelas, pescadores con kasa, 48 vecinos; base DECKHAND, brazos de tinta.
- Utilería con cara: rana (ojos del kit pintados), cangrejos.

## Cámara y cortes
- 12 cortes: 167, 307, 395, 491, 598, 773, 922, 1114, 1287, 1404, 1631, 1766.
- 5 vuelos declarados: gancho (macro de monedas → comerciante → criado), caída de las monedas desde el puente, grúa sobre el pueblo en el río, la moneda de mano en mano en el mercado de día hasta la noria, el regreso al encuadre de f0.

## Sonido
- Voz sin tocar; efectos sintetizados en los fotogramas del código (eventos.ts): pasos en agua, tabla o tierra según el suelo de cada pie, plof de cada moneda que entra en el agua, toc-toc del pescado seco, pinzas, rana, noria. La risa del comerciante son palmadas; el rumor son roces de aire, nunca voces.
- Música original pulsada en escala miyako-bushi, −38,5 LUFS, en silencio en «Pues sí».
- **v2 (nota del autor: «chhhh» de fondo todo el tiempo):** el río era ruido de banda ancha (300-2400 Hz) más grillos de ruido; ahora es un gorgoteo grave (< 380 Hz) con burbujas y gotas sueltas y chasquidos graves del fuego. Siseo continuo > 1,5 kHz del ambiente: −39,4 → −70,4 dBFS (R16, check en mezcla.py).
- Archivo final −14,53 LUFS, pico −1,22 dBTP. `word_check` sobre el .mp4: 8 avisos, todos del reconocedor escribiendo cifras («cincuenta» → «50»); «Aunque» y «río», que fallaban en v1, ya se entienden sin el siseo.
- Columna de «me gusta» f778-882, en la calle del rumor (lado izquierdo libre).
- `revisa_negros.py`: 3 fotogramas negros del reinicio de la GPU (1169, 1661, 1663), renderizados otra vez; quedan 19 avisos que son pasos de cámara junto a postes.

## Checkers (`checks.ts`, RESULT PASS)
- Cámara: campo ≤ 62°, giro fuera de vuelos ≤ 1,03°/f, vuelos ≤ 5,7°/f y 0,5 m/f; lente ≥ 1,55 m de cualquier cuerpo.
- Sin saltos de actores vistos (≤ 16 cm/f), nadie quieto > 2 s, multitud ≥ 30 (41) en 1060-1113.
- **Nuevo:** objetos clave en mano (monedas, piedra, sandalia, olla, cangrejos, rana) fuera de la franja de subtítulos durante ≥ 8 f seguidos; caras principales dentro del cuadro.
- Sombreros sin tapar la cara (4), costura del bucle, ventana del «me gusta», mundo nuevo.

## Qué mejoré respecto al video anterior (medible)
- Declarado: cerrar la revisión de las fotos del escenario en una sola ronda. **Cumplido:** 10 notas en una ronda; la verificación final la hice yo.
- **Nuevo check de franja de subtítulos para objetos en mano** (en el 19 solo se medían los objetos sueltos).
- Animación: el revisor necesitó **una ronda** (12 notas) sobre la hoja de 540 con fotogramas por palabra ancla; en el 18 y el 19 fueron dos.

## Qué falló / errores nuevos
- **Fuga de memoria en la GPU:** los sombreros se construían de nuevo en cada fotograma y `disposeCharacter` no los libera. Con dos renders en paralelo la GPU se reinició (Context lost en 1170 y 1662). Arreglo: un prototipo por sombrero, clonado (comparte geometría y material). Regla: todo lo que se cuelga de un personaje cada fotograma se clona de un prototipo.
- **Objetos opacos bajo agua transparente:** `renderOrder` solo ordena dentro de una pasada; para que una moneda se lea bajo el agua tiene que ir en la pasada transparente.
- Las espigas y juncos de la orilla tapaban la lente en los travellings por la calle; un árbol y un farol de piedra estaban en el recorrido de la cámara.
- La textura de suelo «ground» parecía barro agrietado; se cambió a «soil».

## Qué hacer mejor en el siguiente
- Antes de animar, pasar la cámara de cada toma por una planta con los objetos del set (árboles, faroles, puestos), no solo con los personajes.
- Medir la memoria de la GPU en una pasada de 200 fotogramas antes del render grande.
