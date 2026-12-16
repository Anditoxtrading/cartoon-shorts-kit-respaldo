# La muñeca que perdió la voz

**Versión descartada por Andy.** El diseño de personajes, el guion, la animación y la cámara no cumplieron sus expectativas. Conservar para diagnóstico. La aprobación de la vista de la estación correspondía al escenario. El 65 % mínimo de cámara fija fue una decisión de producción equivocada y se retiró del control. El campo visual de 44° a 56° se apartó de la referencia durante todo el montaje. Faltaron acciones de la hoja, como abordar el tren y levantar la caja al vender la muñeca. La escena de venta inventada interrumpió el misterio del viaje.

15 de diciembre de 2026 · shorts/muneca_edison · 1.848 fotogramas · 30 fps · 61,60 s

## Historia y rodaje
El trayecto de Walter Mallory y una devolución tras una hora de uso son episodios distintos. La hipótesis del tren se expresa en condicional. La demostración en la tienda es una dramatización. Ver SOURCES.md. La voz de 73,61 s quedó en 61,19 s al acortar 25 silencios sin cambiar la velocidad. El resto es cola de mezcla. Se corrigieron 14 entradas de subtítulos comprobando la señal tras los silencios. Arial Black como alternativa a Montserrat ExtraBold.

Escenario aprobado en Estacion_al_atardecer.jpg. Three.js con texturas locales de Poly Haven. La estación incluye maletas con esquinas redondeadas, tornillos, luces, tren con vapor y cielo de tarde. El viajero y los demás humanos partieron de buildCharacter, con estilos y poses propios. Andy rechazó el resultado del reparto. Fue un error tratar a la muñeca protagonista y sus copias de la tienda como utilería. Se construyeron en 3D, con iris azules y extremidades volumétricas. La muñeca es un modelo tridimensional con rejilla articulada, manivela y lazo. Se abre antes de entrar al mecanismo. Interior y engranajes simplificados para la explicación.

## Mediciones del montaje descartado y criterio de cámara
El autor pidió evitar el movimiento continuo de cámara. Se comprobó posición, punto de mira y campo visual en los 1.848 fotogramas. Hay 1.464 intervalos fijos, equivalentes a 48,8 s o un 79,2 % sobre el metraje, con 13 cortes. El giro máximo fuera de los cortes bajó de 1,914 grados por fotograma en el relojero a 1,451, un 24,2 % menos. El primer plano del desgaste se sostiene desde el fotograma 1438 hasta el 1615. Los nueve impulsos del mecanismo coinciden exactamente con los nueve eventos de roce y las juntas del tren. La cámara queda inmóvil durante esos impulsos. Los cortes se excluyen del cálculo de giro. Se midió la distancia al objetivo de cámara, no la distancia a todos los objetos.

## Montaje y control
La prueba a 540 × 960 sirvió para reducir la muñeca y despejar las caras. Se abrió el plano del cliente y se adelantó la apertura de la tapa. Portada 9001 elegida entre cuatro vistas, revisada en vertical, recorte 3:4, 120 y 70 píxeles. La caja azul oculta un instante al comprador al caer. Las manos se guían por puntos de la manivela y la tapa, sin una prueba exhaustiva de todas las colisiones.

El render de imagen y portada tomó 308,7 s. La salida final se obtiene con run.cjs pelicula 1080 9001,0:1847, mezcla.py, subs.py y entrega.py desde el directorio del proyecto, conservando audio/captions_es.json ajustado. La versión entregada usó final.py para recodificar las entradas corregidas. control.ts se empaqueta con esbuild para verificar las curvas y los impulsos. El punto de entrada del corto es player.ts, no el ejemplo Remotion de la plantilla.

Verificada la decodificación de 1.848 cuadros, sin duplicados consecutivos en la comparación reducida. H.264 1080 × 1920 y AAC de 61,60 s. Música de caja y efectos sintetizados, 302 eventos. Nivel entregado −14,6 LUFS, pico real −1,5 dBTP y rango 4,0 LU. Diferencia media en el empalme de 2,11 niveles por canal a 270 × 480.

El detector sin subtítulos marcó 180 avisos en 163 cuadros (141 parpadeos y 39 saltos). No pasó el umbral automático. Se vieron los seis más fuertes y una hoja con los 180 recortes antes, durante y después. Cambian ojos, boca, manivela, ondas, paquetes, dientes del engranaje y aguja. La revisión visual en muestras no detectó fallos graves. Se conservaron las acciones intencionales. El indicador no es una medida de fallos confirmados.
