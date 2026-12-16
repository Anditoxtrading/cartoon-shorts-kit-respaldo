# Receta 02 - pajaro_pintado
Fecha: 2026-12-13 · Carpeta: shorts/pajaro_pintado/ · Duración prevista: 58,3 s (1748 f) · Render: máster sin subtítulos a 1080 en 8 min (3 pestañas) + 2 min de subtítulos

## Idea y guion
- Idea: en el Londres de 1850 pintaban pájaros baratos para venderlos como exóticos (Mayhew, vol. 2). Ver SOURCES.md.
- Originalidad: buscar DENTRO de YouTube. La búsqueda web no encuentra shorts: las cuatro primeras ideas ya estaban hechas.
- 229 palabras, 18 frases, "Verás," al 10 %, mecanismo al 64 %, último plano igual que el primero.

## Voz
- 84,6 s en bruto → 57,99 s (39 pausas recortadas, tempo 1,218). Whisper medium alineado al guion: 228/229 palabras exactas.
- `out/dbg/align_es.py <carpeta>` hace la transcripción y el alineado.

## Set (calle de Londres, día)
- Todo por código: casas de entramado, ladrillo y yeso, escaparates, toldos, ropa tendida, plaza y cúpula al fondo.
- Pájaro de una sola pieza (torno) con plumas dibujadas y `paint` 0..1 para la pintura.
- Revisión independiente: 8 notas (5 serias). Corregidas 4 de las serias y la mayoría de las menores.
  La del tamaño del gesto, solo en parte: pájaro 16 % más grande; el macro del pincel (f24) llega con la animación.

## Lugares y reparto
- 4 lugares: calle (3 luces: día, tarde dorada, lluvia), tienda de pájaros exóticos, puesto de la plaza, salón de la señora.
- Protagonista, vecina, señora y 8 clientes distintos (hasta 16 personajes en un plano). Sombreros como piezas aparte que saltan y vuelan.
- `bird.ts`: un solo pájaro reutilizable (paloma, gallina, loro, 4 saltarines, 15 de la multitud) con pintura 0..1 por fotograma. `turkey.ts`: pavo con cola que se abre a 2,1 m.

## Cámara y cortes
- 11 cambios de plano (9 cortes, 2 fundidos de 6 f) + 2 manchas de pintura = 13 transiciones.
- Campo 87,7°-94°. Hermite con pendientes MONÓTONAS en `shots.ts`: la cámara ya no se pasa de ninguna llave.

## Sonido
- 144 efectos (2,47/s). Reales CC0: monedas, pincel, agua y calle de fondo (lista en SOURCES.md). El resto, por código: `audio/make_sound.py`.
- Música propia tipo music-hall, una variante por escena, 21,7 LU bajo la voz. Se calla cuando los pájaros se desploman (f1431).
- Mezcla −14,0 LUFS, pico −1,0 dBTP, voz −17,9 LUFS, sin huecos de más de 4 s.

## Checkers (números reales)
- `checks.ts`: PASS. 30 parejas cuerpo/objeto/cámara en los 1748 f; cámara-cuerpo ≥ 30 cm; mano que trabaja ≤ 1 cm de su objetivo; pincel a ≤ 20 mm de las plumas; pies plantados 0 mm/f; quieto 1,9 %.
- `flaw_scan`: dice FAIL (586 avisos; antes 756). Miré los más fuertes: son gestos rápidos a propósito (risa, pájaro con café, barridos). Corregidos tres fallos reales: suelo negro, mancha de sol en f656 y salto de la vecina en f144. El resto de avisos no se revisó uno a uno.
- Suelo negro comprobado en los 1748 f: 0 saltos de negro entre cuadros.

## Revisión independiente (1 ronda): 12 notas
- 6 serias, las 6 corregidas: suelo negro intermitente, pájaro dormido ilegible, moneda tapada al irse, cambio de personaje detrás de la cola, pájaros furiosos escondidos, pago invisible.
- 6 menores, las 6 corregidas: frente recto de los ríos, pies hundidos en la alfombra, héroe cortado en el gancho, paraguas sin mango, clienta dentro de la cola, tercera taza cortada.
- Los arreglos los comprobé yo en hojas de fotogramas; no hubo segunda revisión independiente.

## Errores nuevos y su arreglo (→ MEJORAS)
1. Pintura translúcida sobre plumaje cálido = parece plumaje. Opaca, trazos redondos, gotas, brillo, y pájaro gris.
2. Lo que se ve A TRAVÉS de una jaula parece estar DENTRO: ocultarlo en ese plano.
3. Sol lateral en una calle estrecha = todo en sombra. El sol va a lo largo de la calle.
4. **Suelo negro en unas pestañas sí y otras no** (2 f sí, 2 f no): la tarjeta gráfica dejaba negros los niveles reducidos de la textura. Arreglo: `ownMips` en `world.ts` los calcula al cargar. Mi primer diagnóstico (el segundo lienzo del fundido) era falso y costó un render.
5. Una hoja de contacto con paso PAR no ve un fallo que alterna 2 y 2 (4 pestañas): usar paso impar y `flaw_scan`.
6. Fundidos: imagen fija del último fotograma saliente (`out/dbg/pp_xf.sh`), no un segundo mundo 3D. Rehacerla si cambia ese plano.
7. Un pájaro tras los barrotes no se lee en un teléfono: jaula sin barrotes delante en el primer plano (`open`).
8. Una moneda a tamaño real no se ve: ×2 y en el hueco entre las dos cabezas.
9. Quien camina de lado lleva el objeto en la mano del lado de la cámara.
10. Nadie se sustituye detrás de algo que tapa: se queda, o entra con el corte.

## Qué mejoré respecto al video 01 (medible)
- Transiciones: 13 (antes 16). Cámara-cuerpo ≥ 30 cm desde el primer render (antes llegó en el bloque 3).
- Reparto: 8 clientes distintos y 4 lugares con 3 horas del día. Efectos reales CC0 por primera vez.

## Qué hacer mejor en el siguiente
- Sonidos reales de pájaros, lluvia y trueno (hoy hechos por código).
- Andar la película entera a 540p ANTES de pedir la revisión, con `flaw_scan` limpio.
- El plano de la tienda (f191-313) va rápido: 28,8 px/f frente a 4,5 de mediana.
