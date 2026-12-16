# Receta 14 – El carpintero que dejó de ser él
Fecha: 16 de diciembre de 2026 · Carpeta: shorts/carpintero_florencia/ · Duración: 62,67 s (1880 f) · Render: motor propio (run.cjs), máster 1080 en una pasada (unos 5 s por fotograma)
Estado: entregado en la parada 4, pendiente de la aprobación de Andy.

## Idea y guion
- Hook: «Convenció a un carpintero gordo de que él era otro hombre». Fuente: «Novella del Grasso legnaiuolo» de Antonio Manetti, una burla atribuida a Brunelleschi (Florencia, hacia 1409).
- Gran exageración: toda la ciudad lo saluda como «Mateo» y se gira a la vez (fila 17).
- Cierre en bucle: el plano N termina en la pose y el encuadre del gancho (fija 9100). La curva de cámara del primer plano lleva las claves del último desplazadas −N.
- Guion: 235 palabras en 18 frases, con la voz de Andy (62,68 s).

## Set
- Un mundo continuo:
  - plaza del baptisterio (mañana);
  - taller;
  - logia al atardecer, movida al suroeste para no tocar la fija aprobada;
  - calle estrecha de noche, con la ventana de rejas como hueco real (`holes` en `house()`);
  - plaza de noche, celda, puerta de la cárcel, cuarto de Mateo con chimenea;
  - dormitorio, azotea con el plano de la ciudad y calle a mediodía.
- La gente de las ventanas se coloca desde las ventanas reales (`WINDOWS`, que exporta `firenze.ts`) y no a ojo, porque la fachada usa un rnd con semilla.

## Personajes
- Reparto: carpintero, arquitecto, escultor, alguacil, juez, cuatro presos, gemelos, Mateo, cura, carcelero, dos amigos, vecinos y 14 personas en la calle.
- Los puños se pintan con la piel de cada uno (`paintHands`): los puños oscuros desaparecían sobre los delantales y las paredes de noche.
- El rubor se hace con `"#" + Color.getHexString()`. Con `getStyle()` (rgb) la cara salía negra.

## Cámara y cortes
- 13 cortes en 14 planos, sin fundidos. Un dron baja desde la linterna del baptisterio hasta el escultor, y otro sube por la fachada hasta la azotea.
- La cama se filma desde los pies, para que el cuerpo vaya en vertical en el encuadre. La mira apunta hacia la almohada, para subir los pies por encima de los subtítulos.

## Sonido
- La voz va sin tocar. Hay 192 efectos sintetizados en los fotogramas de `eventos.ts`:
  - 72 pasos detectados de los pies del código;
  - 6 pisotones calculados de la fórmula del salto;
  - 3 aldabonazos;
  - monedas, abrazo, trago, cama, cajas en el carro.
- La música es una base original de laúd y flauta, con silencios en los giros.
- Niveles: efectos −30, ambiente −36 y música −38,5. Se bajó el fondo en f881, f1223 y f1477 (`audio/duck.json`).
- Resultado: final −14,5 LUFS, pico real −1,6 dBTP. `word_check` da PASS en la mezcla y en el archivo final.

## Miniatura (obligatoria, se entrega junto al video)
- Fotograma propio THUMB = 7000, que no está en el video. Es la plaza: el carpintero con ojos de espiral y las manos junto a la cara, el escultor que lo señala, el arquitecto con sonrisa torcida y un vecino asombrado.
- Texto: «¿YO SOY» en blanco y «MATEO?» en amarillo. Se lee a 120 px y entra en el recorte 3:4 (`portada.py`).

## Checkers (números reales)
- `checks.ts` da PASS en todas las líneas:
  - 13 cortes; empalme del bucle de 0,010 m de cámara y 0,005 m del reparto;
  - lente a ≥ 0,73 m del reparto;
  - cara del carpintero y cajón fuera de la franja de subtítulos.
- Final: H.264 1080×1920, 30 fps, 1880 fotogramas, AAC, 247 MB.
- `flaw_scan`: 379 avisos. Los mayores salen de las tejas de la subida a la azotea (f1395-1399, muaré con la cámara rápida) y de un empuje rápido de cámara en la logia (f262-265). Se miraron y no son fallos de objetos.
- Revisión independiente en una ronda, con 6 graves y 4 menores. Se corrigieron los graves:
  - palmas en el gancho y en la fila 10 (manos delante del pecho y ojos «big» mirando abajo);
  - monedas 2,6× más grandes;
  - abrazo más apretado (ancho 1,42 → 0,78);
  - los gemelos se quedan en cuadro al regañar;
  - almohada redonda y por encima de los subtítulos;
  - escultor de cerca en «Buenas noches, Mateo»;
  - papeles de los vecinos al lado de la cara y no encima.
- Quedan menores:
  - la aldaba no toca la puerta;
  - un soporte de farol flota (342-395);
  - los cuencos de los presos se ven pequeños;
  - en la miniatura el vecino de atrás no señala.

## Qué mejoré respecto al video anterior (medible)
- La miniatura tiene pose y cámara propias (fotograma especial 7000), como pedía la receta 13.
- Los pasos del sonido salen de la altura real de cada pie (72), no de una lista a mano.

## Qué falló / errores nuevos (→ known_errors)
- Los objetos pequeños (monedas de 2 cm, cuencos) no se leen en un plano medio vertical. Escalarlos 2-3× para que se vean.
- «Mirarse las palmas» no se lee con manos a la cintura. Con puños redondos, hay que poner las manos juntas delante del pecho y usar ojos «big» con `look` hacia abajo.
- Una sujeción a la altura de la cara tapa la cara: el papel de los vecinos convertía la cara en un rostro de rayas. Hay que ponerlo al lado.
- Un objeto que aparece de golpe en las manos da un «pop» (el cajón en f1812). Antes debe estar en el mundo (un cajón en un soporte) para que la mano vaya a buscarlo.

## Qué hacer mejor en el siguiente
- Para cada objeto clave, medir su tamaño en píxeles en el fotograma de su frase (≥ 40 px a 1080) dentro de `checks.ts`.
