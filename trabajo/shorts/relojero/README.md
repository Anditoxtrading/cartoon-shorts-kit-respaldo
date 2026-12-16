# El relojero que vendía minutos
Corto de ficción de ZUNARA. 2094 fotogramas, 30 fps, 1080 × 1920. La entrega está en Videos finales.

## Reproducir el trabajo
Usar la raíz del proyecto. El punto de entrada de esta producción es run.cjs. Las composiciones PirateShip de la plantilla no se usan. El render aprovecha el navegador local de Remotion y guarda cada fotograma en out/relojero.

- set.ts y acabados.ts construyen el interior con las texturas de la vista aprobada. lugares.ts contiene la plaza y la galería. film.ts coloca el reparto, los accesorios y sus acciones. vuelo.ts da la cámara y lente.ts controla el enfoque.
- La copia original de voz está en take.wav y la toma ajustada en audio/voice_es.wav. captions_es.json y PRODUCCION.md contienen la sincronización. Los tiempos están expresados en fotogramas.
- Para otra prueba se puede usar `node shorts/relojero/run.cjs pruebaNueva 540 0,82,275,720,888,1105,1204,1526,1682,1906,2093` y `python shorts/relojero/hoja.py pruebaNueva`. Los fotogramas existentes se reutilizan. Elegir otro nombre para recalcularlos.
- Para repetir el render usar `node shorts/relojero/run.cjs pelicula 1080 0:2093`. La portada usa la cámara 9001 de la carpeta bench. La mezcla y el texto se generan con mezcla.py y subs.py. Ejecutar entrega.py para codificar y control.py para verificar. portada.py genera las dos portadas.
- Las variantes anteriores de escenario y scripts de construcción se guardan como referencia. No regenerar set.ts ni film.ts con esos scripts. Los módulos vigentes ya tienen los ajustes de la revisión.

## Recursos
Se reutilizan las texturas de public/tex, public/torre_de_lluvia/tex y public/tirador_sordo/tex, y el cielo de public/sky. No se modificó kit/.

