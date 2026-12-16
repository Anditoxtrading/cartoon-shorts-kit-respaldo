# Reglas de este video
1. (autor) Vuelos de dron y cámara épica persiguiendo la bala. → `shots.ts` toma A: un solo vuelo de 386 fotogramas. Check: "hook: another scale before f90".
2. (autor) Escenarios más realistas. → texturas de foto en metros reales (`mats.ts`), relieve construido (`gothic.ts`, `town.ts`), cielo HDRI con nubes; la arquitectura NO lleva tinta, solo personajes y objetos.
3. El arma que apunta a cámara se filma de lado (de frente, saliendo del cuerpo, se lee obsceno).
4. Las manos salen de la escopeta (`gunAt`, `holdAt`), nunca a ojo. Check: "on the gun", "every hand reaches its mark".
5. La cara que cuenta nunca tapada ni en la banda de los subtítulos. Checks: "the set never hides…", "that face is in frame…".
6. Renders con `--public-dir=C:/cartoon-kit/pub_tirador` (solo los archivos de este video) y salida fuera de OneDrive.
7. (autor) Más distancia entre el tirador y el general: la calle mide 70 m más (`FAR` en `layout.ts`): 122 m hasta el general, 139 m hasta su puerta. Check: "the marksman is far from the general".
8. La calle se abre como un embudo hacia la catedral (`open`), para que desde el fondo se vea entera.
9. Manos y brazos: un saludo o una mano en el pecho se adelantan (≥ 0,4 m) o se apartan del ala del sombrero, o el cuerpo los tapa.
10. Gárgolas con forma tallada (patas, garras, morro con dientes), nunca cápsulas lisas: se leen mal.
11. Lo que se hace con las manos (rascar, fundir, gatillo) queda por encima de la banda del subtítulo. Check: "casting: blade, ladle and ball above the captions".
12. Un casco que tapa los ojos se adelanta hacia la cámara y crece (`hatOut`, `hatGrow`), o la cara se pinta por encima del metal.
13. Cuando la voz dice "todos", se ven varios a la vez, de frente y en la mitad superior.
14. Nada colgado ni apoyado (cuernos, cañón, tubo) puede quedar entre las piernas de nadie ni salir de un cuerpo hacia la cámara: el arma se ve siempre de lado, también cuando la cámara se aleja.
15. La bola va DETRÁS de la tela y se ve por el agujero; la tela pasa luego por encima de la lente.
16. Una comparación (torre / suelo) necesita plano lateral, puntos gordos, la misma salida para las dos y una marca donde cae la corta. Sin pájaros en el cuadro: se confunden con la bola.
17. El que cae al final lo sigue la cámara: el cuerpo queda dentro del cuadro y encima del subtítulo.
18. La bala vuela a ras de los tejados (`skim` en `chase.ts`), no a la altura del horizonte. Check: "the ball is always in frame, above the captions".

19. Un cuerpo caído enseña la cara (la tarjeta se dibuja con la cámara girada, `tip` en `Film.tsx`) y descansa sobre el suelo, lejos del bordillo.
20. La horquilla de la escopeta nunca se lee como una tercera pierna: la órbita final pasa por el lado donde queda separada del cuerpo.
21. Lo que se desenrolla o se deforma lleva `frustumCulled = false`.
