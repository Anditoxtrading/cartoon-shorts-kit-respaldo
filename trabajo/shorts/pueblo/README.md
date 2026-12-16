# El pueblo que desaparecía cada noche

Trabajar desde la raíz del proyecto. El archivo de entrada del render es player.ts empaquetado por run.cjs. El escenario aprobado queda en fija.ts. El metraje usa film.ts, vuelo.ts, reparto.ts, taller.ts, aldea.ts, mundo.ts y secreto.ts. No se requiere modificar kit.

## Producción

La voz original es take.wav. El archivo audio/voice_es.wav conserva su velocidad y recorta pausas. Los tiempos de audio/voice_es.json proceden de transcribe.py y se concilian con script_es.txt mediante alinear.py. El archivo audio/captions_es.json gobierna la articulación y las palabras en pantalla. El fotograma 9002 es la portada, fuera de la película.

## Reconstrucción en Windows

Ejecutar en la raíz del proyecto con las dependencias ya instaladas. El capturador conserva los fotogramas que ya existen. Usar una carpeta nueva para pruebas al modificar la escena. Para reproducir el fundido del cierre, capturar desde el 0 en el mismo proceso.

```powershell
python shorts/pueblo/alinear.py
python shorts/pueblo/subs.py
python shorts/pueblo/mezcla.py
node_modules/.bin/esbuild.cmd shorts/pueblo/checks.ts --bundle --platform=node --outfile=out/pueblo/check.cjs
node out/pueblo/check.cjs
node shorts/pueblo/run.cjs pelicula 1080 0:2189,9002
python shorts/pueblo/entrega.py
python shorts/pueblo/portada.py
python shorts/pueblo/control.py
python checkers/flaw_scan.py out/pueblo/revision.mp4 out/pueblo/scan --meta shorts/pueblo/flaw_meta.json --sheets 8 --print 5
python shorts/pueblo/avisos.py
```

Los archivos de entrega se escriben en deliver. Se conservan las imágenes sin subtítulos en out/pueblo/pelicula y una copia reducida sin subtítulos para revisión en out/pueblo/revision.mp4.
