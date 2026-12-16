# Receta 05 - aceite_de_sapo (La pomada que cerraba cualquier herida)
Fecha: 2026-12-14 · **Aprobado por el autor a la primera entrega** · Carpeta: shorts/aceite_de_sapo/ · Duración: 61,97 s (1859 f) · Render: pasada de prueba a 540p ~8 min; máster a 1080 ~15 min + subtítulos ~8 min

## Idea y guion
- Idea: el vendedor de aceite de sapo del Japón de Edo (ガマの油, Wikipedia en japonés): la espada solo cortaba en la punta y la "herida" era pasta roja.
- Gran exageración: los papelitos del truco 1-2-4-8 entierran la feria entera hasta las rodillas del samurái.
- Cierre en bucle: al samurái calvo le brota el moño y la cámara vuelve al vendedor con la espada sobre el brazo (f0).
- 223 palabras, voz del autor (×1,064 tras recortar pausas).

## Set
- Feria de primavera al pie de un monte: puerta bermellón, faroles, cerezos, puestos, tarima. Más: caja de espejos por dentro, espada gigante sobre nubes (cielo de grabado) y mesa de desayuno. 4 lugares, 6 luces.

## Personajes
- Vendedor, samurái, señora, niño y 7 feriantes; un sapo en 3D con párpados, mirada y cuatro bocas.
- Brazos SIEMPRE el trazo negro del kit; la raya roja va encima del trazo.

## Cámara y cortes
- 11 cortes (límite 12). Campo fijo de 87,7°. Quieto 2,3 % (límite 8 %).

## Sonido
- 181 efectos (2,9/s). Monedas reales CC0; acero, papel, tambores y sapo por código.
- Banda de feria propia: koto, flauta de bambú, taiko y kane en dos escalas japonesas. −14,0 LUFS.
- `out/dbg/as_hear.py`: transcribe la voz sola y la mezcla, y compara. Encontró dos palabras tapadas ("nieva", "punta").

## Miniatura
- Pose propia (f9000) con el sapo junto al brazo. Texto "¿NO SANGRA?". Se lee a 68 px y entra entera en el recorte 3:4.

## Checkers (números reales)
- `checks.ts`: PASS. 98 parejas de aire, pies 0,0 mm/f, 11 cortes, 29 objetos clave fuera de la franja de subtítulos.
- `flaw_scan` en el máster: 438 avisos (el 04: 83). Miré los 16 peores y son movimiento real; el resto NO se miró uno por uno.
- Revisión hecha por el mismo que lo construyó, no por un revisor aparte.

## Qué mejoré respecto al video 04 (medible)
- Regla 3: 29 objetos clave medidos contra la franja de subtítulos en cada fotograma (antes 0). Encontró 3 fallos antes del render.
- Comprobación de que la voz se entiende dentro de la mezcla.

## Qué falló / errores nuevos
1. Antebrazo con volumen y color piel: no va con el estilo y tenía una lectura obscena.
2. Tubo gris entre las patas del sapo: misma clase de error, quitado en la primera hoja.
3. Trapo: color carne bajo la luz tenue; con rayas azules parecía una bandera; con puntos rojos, sangre. Quedó blanco con puntos turquesa.
4. Una mano negra encima de una calva se lee como el moño que se acaba de cortar.
5. Las paredes de un cuarto pequeño tienen que medir > 3,5 m: con 88° de campo se ve el cielo por arriba.
6. Escena re-renderizada suelta: los 3 primeros fotogramas (uno por pestaña) salen con otra luz. Renderizarla con margen y usarla desde unos fotogramas más tarde (aquí desde f1175); comparar siempre la costura con el máster.
7. El cambio de luz `fair`→`hush` da un escalón leve en f923 (el cielo cambia a la mitad de la mezcla): se dejó porque cae en "De golpe".

## Qué hacer mejor en el siguiente
- Declarar en `flaw_meta.json` las acciones rápidas (no solo las barridas) para que `flaw_scan` vuelva a bajar de 100.
- Mirar cada accesorio nuevo aislado, a 120 px, ANTES del render grande: ¿qué más parece?
