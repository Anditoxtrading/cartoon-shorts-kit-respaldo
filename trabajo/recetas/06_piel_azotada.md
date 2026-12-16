# Receta 06 – La piel azotada
Fecha: 2026-12-14 · Carpeta: shorts/piel_azotada/ · Duración: 58,1 s (1744 f)

## Idea y guion
- Caso real del Libro de Wei (Li Hui): un juez golpea una piel de oveja hasta que "confiesa" (cae sal).
- Hook: "Mandó apalear una piel de oveja hasta que confesara." Exageración: nevada de sal hasta las rodillas y un burro lamiendo el suelo.
- Bucle: el juez vuelve a levantar el palo y la cámara regresa al fotograma 0. 218 palabras, voz del autor.

## Set
- Patio de tribunal chino (losas, sala de columnas rojas, tejas jade, sauces), camino de sal, y el interior de la lana. Luz única "noon".

## Cámara y cortes
- 12 cortes, campo 87,7°. Deriva lenta continua (0 fotogramas quietos).

## Sonido
- Voz sin procesar; música sintetizada (cítara, flauta, tambor) a 24 LU; 147 efectos; -14 LUFS.

## Miniatura
- f975 con cámara propia (la piel escupe sal, el juez se ríe). Texto "¿LA PIEL / CONFESÓ?". Probada a 120 px y 3:4.

## Checkers (números reales)
- checks.ts PASS (33 parejas de aire, 12 cortes, 0 fotogramas quietos, pies 0 mm, bucle 0,2 cm); −14 LUFS, pico −1,4 dB.
- flaw_scan: 36 avisos (FAIL); mirados los más fuertes: palo girando rápido y caminata, movimiento intencionado.

## Qué mejoré respecto al video anterior (medible)
- Subtítulos de UNA palabra a la vez (nota del autor): 218 de 218, con check.
- Se entrega solo el video con subtítulos.

## Qué falló / errores nuevos
- Girar un objeto mezclando dos direcciones casi opuestas lo hace saltar en un fotograma: interpolar el ÁNGULO.
- Caminar de frente a cámara: el pie derecho va a la izquierda de la imagen; al revés las piernas salen cruzadas. Pasos de 0,2 m en caminata lateral.
- Lana en primer plano: aros = pretzels, tubos = macarrones, pelos finos = paja. Funciona una capa continua de bultos con rizos dibujados encima.
- En las hojas de contacto hechas con `select` de ffmpeg, la lista de fotogramas debe ir ordenada y sin repetidos o las etiquetas salen corridas.

## Qué hacer mejor en el siguiente
- Revisión independiente (esta la hizo el mismo constructor).
- Mirar las caminatas en grande antes del render final.
