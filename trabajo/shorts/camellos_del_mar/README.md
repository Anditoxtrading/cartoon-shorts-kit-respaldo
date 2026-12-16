# Los camellos que levantaban barcos

El proyecto usa las dependencias del directorio principal. El escenario aprobado está en Puerto.tsx. El montaje en film.ts comparte ese mundo y la función vuelo de vuelo.ts. Las poses se generan con reparto.ts y los objetos y entornos con objetos.ts, port.ts y reflejos.ts.

## Reproducción

Desde la raíz, ejecutar npx.cmd remotion studio shorts/camellos_del_mar/index.ts y abrir Camellos. La composición Puerto contiene la vista fija. La mezcla para la vista previa está en public/camellos_del_mar/final.wav. La tipografía y el color definitivo de cada palabra se aplican en la exportación con post.py y FFmpeg.

## Render por lotes en Windows

Las órdenes se ejecutan desde la carpeta del proyecto. El navegador local solo sirve el paquete compilado y las texturas. Para regenerar una escena, escoger un nuevo nombre de lote. El render omite fotogramas que ya existen en ese lote.

1. node shorts/camellos_del_mar/run.cjs prueba07 540 "0:1849:11"
2. python shorts/camellos_del_mar/sheet_frames.py prueba07
3. node shorts/camellos_del_mar/run.cjs master 1080 "9001,0:1849"
4. python shorts/camellos_del_mar/post.py thumb
5. python shorts/camellos_del_mar/exportar.py
6. python shorts/camellos_del_mar/entrega.py
7. Para reproducir la ?ltima exportaci?n, generar el lote coral a 1080 con la lista "1238:1381,1473:1662" y ejecutar python shorts/camellos_del_mar/cierre.py. Este paso usa la mezcla ajustada y reserva margen de pico para AAC.

El último paso añade final.wav y verifica la película decodificada. El sonido original y la narración preparada se conservan como take.wav y audio/voice_es.wav. La banda musical y los efectos se generan con sonido.py. Los tiempos por palabra están en audio/captions_es.json. Las revisiones se registran en la receta.
