# Receta 15 – La torre que se hundió en la porquería
Fecha: 16 de diciembre de 2026 · Carpeta: shorts/rodas_barro/ · Duración: 62,4 s (1872 f) · Render: motor propio (run.cjs, ANGLE D3D11), máster 1080 en una pasada
Estado: v3 aprobada por Andy el 16 de diciembre de 2026 («Ahora sí, apruebo»). Entrega: deliver/La_torre_que_se_hundio_v3.mp4 + miniatura.

## Idea y guion
- Hook: «Mandó echar toda la porquería de la ciudad por un agujero de su muralla». Fuente: Vitruvio X.16. Diogneto contra la helépolis de Demetrio (Rodas, hacia 305 a. C.).
- Gran exageración: la torre de 40 m se hunde de golpe en el barro y levanta una ola (fila 12).
- Cierre en bucle: el plano O vuelve al encuadre del gancho. Las claves del primer plano se prolongan hacia tiempos negativos, desplazadas −N.

## Nota del autor al aprobar la foto → regla R1
- «Ojo con la sombra de los personajes en el piso».
- `sombra.ts` → `grounded()`:
  - la mancha del kit sube 3 cm sobre el suelo real, con polygon offset;
  - las piezas opacas de la carta proyectan sombra en el mapa de sombras;
  - intensidad de la mancha ≥ 0,55 por luz (`SHADOW` night/dawn/day).
- `layout.floorY(x, z)` devuelve la altura real de cada superficie: escalón, adarve, estilóbato, losas, barro.
- En el barro, los pies se hunden 7 cm y las ruedas llevan un labio de barro.
- Checks: suelo = superficie real, pie entre +6 cm y −10 cm, todo actor por `grounded()`.

## Lo que costó (y cómo se arregló)
- Un `fx.wave` que vale 0 por defecto deja la ola siempre visible: «ninguna» tiene que ser −1.
- Para una ola de barro, usar un toro de tubo fino escalado en altura. Un toro gordo escalado en radio se lee como un tubo gris que tapa a los soldados.
- Un casco de barco hecho con media esfera girada `rotation.x = PI` es una cúpula que tapa la cubierta. Usar un cuenco con DoubleSide.
- Barro con rugosidad 0,26 refleja el cielo del amanecer y se lee como agua o hielo. Usar rugosidad 0,55 y un tinte cálido.
- Una tienda roja con forma de cono se lee como un cono de tráfico: usar cuero pardo.
- Las manos que empujan ruedas: el agarre sale de `wheelGrip()` (la rueda real) y no a ojo. Bajarlo a 0,88-1,0 m evita que las manos queden a la altura de la cara (R6).
- Para que un tirón en bucle cierre limpio, darle un número entero de ciclos en N (39 ciclos en 1872 f).
- Para que un personaje mire hacia otro lado, girar las pupilas (cara LOOKUP), no la cabeza (R9).

## Revisor independiente: dos rondas
- 1.ª ronda, 12 fallos. Los más graves:
  - el hundimiento se filmaba bajo la panza de la torre;
  - el trofeo, demasiado pegado;
  - el rey sin barco;
  - una miniatura oscura;
  - la torre en el sitio equivocado de noche;
  - un poste saliendo de la cabeza del arquitecto.
- 2.ª ronda, 8 fallos. Arreglados: la ola, la macro de la rueda (fov 32-36, para que los 40 cm de hundimiento se vean), los brazos del rey, el arquitecto grande delante del trofeo.
- Quedan flojos, sin tocar:
  - la súplica de rodillas (las cartas «agachadas» parecen caminar);
  - la grúa de la maqueta, demasiado pequeña para leerse;
  - los soldados detrás del eje en L.
- Lección: la cámara de los planos con la torre necesita distancia. Bajo los 40 m de torre solo se ven tablas.
- Miniatura: dos soldados embarrados a 3 m de la lente y la torre inclinada detrás, contra el cielo. Desde detrás de la torre solo se veía una pared oscura.

## Sonido
- `eventos.ts` saca del código los pasos (pies que bajan), los golpes de cadena (2 por ciclo), los tambores (palos arriba) y los cortes.
- `mezcla.py` sintetiza:
  - cadena, chorro, cubos, barril, ejes, tambores, temblor;
  - el hundimiento (boom + chapoteo + terrones);
  - burbujas en la macro, remos, aplausos.
- Fondo: −30,7 LU, música −38,5. Mezcla −14,5 LUFS.
- `word_check`: PASS en la mezcla y en el archivo final.
  - Al principio se perdían «muralla» (f92) y «mar» (f1709) bajo el chorro de porquería y el aplauso.
  - Se arregló con un duck en `duck.json` (f78-100 a 0,25-0,3, f1706 a 0,35) y retrasando el aplauso 10 f.
- Final: −14,46 LUFS, pico real −1,99 dBTP. El empalme del bucle f1871 → f0 está limpio.
- `flaw_scan`, con `flaw_meta.json`: se revisaron los eventos que quedan (182 parpadeos, 32 pops); todos son cortes, el hundimiento y la ola, el brillo del mar, la bolsa que pasa de mano y el aplauso.
  - Un fallo real arreglado: la torrecita de la maqueta saltaba a la garra en f306. Ahora viaja con una mezcla durante la subida.
- Render del máster: 1873 fotogramas en 23 min (~0,75 s por fotograma).

## Después de la entrega
- Nota de Andy: «hay un personaje con una cubeta negra en la cabeza».
  - Era el velo de las vecinas n1 y n3: un torno de 360° que cubría la cara.
  - Se abrió por delante; ahora se ve blanco, enmarcando la cara.
  - Regla R13 con check `faceCover()`.
  - Se volvieron a renderizar los 732 fotogramas donde salen esas vecinas.

## v3 · nota de Andy sobre la v2
La nota: «cuando ellos vierten los recipientes no se ve nada, la falta de movimientos de los personajes, algunos cambios de escenas no se ven bien, y también no hay tomas épicas de cámara».

Pasó a reglas R14-R17, con checks en `checks.ts`.

**Vertidos (R14).** Ver `film.ts`, «R14 the pours».
- Cada recipiente devuelve en `fx.pours` el labio por donde sale, la velocidad, el flujo y el radio.
- `film.ts` reconstruye cada fotograma tres tubos sobre la parábola real hasta el nivel del barro de la tolva, con grumos que bajan y gotas que salpican.
- El nivel de la tolva sube y gira.
- Los tres pozos quedan alrededor de la tolva, vistos desde un solo lado:
  - cubo al oeste;
  - orinal al este;
  - barril al norte, que vuelca hacia la lente.
- La cámara va alta, sobre el parapeto, para ver a la vez a los personajes y los chorros.
- Primer intento fallido: el chorro marrón claro y brillante se leía como una barra de plástico naranja bajo la antorcha, y los grumos como pepitas de oro. Ahora es marrón muy oscuro, con grumos redondeados más pequeños.

**Movimiento (R15).**
- Check A: en cada segundo, alguien en pantalla mueve mano, pie o cadera ≥ 0,5 D. Cuenta solo quien tenga cuerpo ≥ 5 % del cuadro.
- Check B: nadie pasa 2 s sin moverse ≥ 0,12 D.
- La primera medida dio 31 segundos muertos y 32 ventanas congeladas. Se arreglaron con gestos sobre las palabras:
  - el arquitecto tira la bolsa al aire;
  - la gente señala la maqueta, abre los brazos y aplaude;
  - el forastero abraza la maqueta y juguetea con la manivela;
  - los vecinos se llevan las manos a la cabeza;
  - las manos siguen al recipiente que gira;
  - los cargadores se secan la frente;
  - los soldados se encogen de hombros, cambian de agarre, se sacuden el barro, se escupen en las manos y uno resbala;
  - el rey agita el puño;
  - la gente vitorea con los puños.
- Tirar de la cadena: amplitud 0,28 m. Todos los términos nuevos valen 0 en f0, así que el encuadre aprobado no cambia.

**Cortes (R16).**
- A+B y F+G son tomas únicas: se pasó de 14 a 13 cortes.
- Cada corte salta ≥ 15 m, cambia el campo ≥ 8° o cambia la luz, y cae ≤ 3 f de una palabra.
- Corte de oscuridad a oscuridad: del embudo a la boca del agujero.
- Corte de cielo a cielo: del cielo de mediodía al de noche.

**Vuelos (R17).** Ventanas FLIGHTS: giro ≤ 6°/f y velocidad ≤ 1,4 m/f; fuera de ellas, 2,5°/f y 0,3 m/f.
- Una cara plana a menos de 30 m (la torre de 18 m de base) llena el cuadro de tablas: la subida de 40 m se hace en 3/4, desde la esquina.
- El lado −x de la torre queda en sombra al amanecer: los vuelos I, J y K van por el lado iluminado (+x).
- La macro de la maqueta va por su lado abierto (+z). Por detrás, la muralla de la maqueta llena el cuadro como un bloque borroso.
- Nuevo check: la lente nunca entra en las torres de la muralla. Esas torres salen 5,5 m hacia fuera; un vuelo rasante pasaba por dentro.

**Barro en la lente.**
- El tamaño se pone en unidades del cuadro (fracción del medio alto visible a 0,2 m), oscuro y con `toneMapped: false`.
- El primer intento tapaba todo el cuadro de ocre.

**Mundo:** la gran grúa del forastero en el adarve. Su brazo gira hacia la torre y se parte en dos en «no funcionaba».

**Torre de cristal:**
- La torre lleva copias propias de los materiales: la caché de `real()` se comparte con la muralla y la ciudad. Al copiarlas hay que conservar `onBeforeCompile` y `customProgramCacheKey`.
- Ruedas sólidas que brillan, manchas de apoyo y flechas de peso en «pocas ruedas».

### v3 · lo que corrigió el revisor independiente (dos rondas)
- **Ola de barro:** un toro brillante se leía como un tubo naranja de plástico. Ahora es una corona de láminas mate (icosaedros aplastados, `flatShading`, color #3b2915) que suben y caen en ~26 f, más 70 terrones. Las piezas que caen entre la lente y los soldados se ocultan (±0,15 rad hacia la cámara), para que se vean las caras.
- **La caída se lee:** la torre da un bandazo lateral de ~4° (`rz`) que vuelve a su sitio antes de 1200; así el fotograma aprobado de 1643 no cambia. La cámara queda baja y detrás de la misma pareja que empujaba (sin latigazo a la otra rueda).
- **Picado al embudo:** un chorro pegado a la lente se lee como una forma obscena. El barril se vacía antes (962-968) y la toma acaba en un fundido a negro (tarjeta negra delante de la cámara, `fx.black`); I sale del negro.
- **Empujar de cara a la lente:** con cartas que siempre miran a cámara, empujar con las manos por detrás no se ve. Empujan de espaldas contra la rueda, con las manos en las rodillas.
- **Alcance de los brazos:** el brazo del kit mide unos 0,6 m. Un recipiente a más distancia flota sin manos, así que acerqué al que lo carga y bajé el recipiente al borde de la tolva.
- **Señalar algo lejano:** con la cámara detrás del personaje, la torre queda detrás de su cabeza y el brazo se esconde. La cámara se aparta 1,2 m de la línea personaje–torre, la torre queda a un lado y el brazo se extiende hacia ella.
- **Suelo del patio:** la losa mide 5 cm y tapaba la mancha de contacto. `floorY` devuelve ahora `COURT_Y`, y los actores y el taburete se apoyan en la losa.
- **Postes y vigas:** antes de fijar una cámara a la altura de los ojos, comprueba la pérgola, porque un poste a 0,3 m llenaba medio cuadro.
- **Cámaras altas:** las alas de los sombreros tapan las caras a más de ~35° de picado. Las vistas sobre la tolva y el adarve bajaron a 25-35°.
- **`flaw_scan`:** los vuelos generan cientos de avisos, que son movimiento previsto. Las ventanas FLIGHTS van como `planned` en `flaw_meta.json`, igual que la subida por el trofeo.

## Aprobación final
Andy aprobó la v3 («Ahora sí, apruebo») tras tres entregas: v1, v2 (sin el velo del cubo negro) y v3 (la de calidad). La nota de la v2 se resolvió con:
- vertidos con chorro, grumos y barro que se mueve;
- reacciones en cadena y empujones con esfuerzo;
- cortes que cambian de sitio, de tamaño de plano o de luz;
- cuatro vuelos largos.

Lección para el próximo: desde la v1, cada corto lleva ≥ 3 tomas épicas, como en esta v3.
