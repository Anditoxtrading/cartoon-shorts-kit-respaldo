# Respaldo: cartoon-shorts-kit + recetas

Copia de seguridad privada de todo lo que hace que los shorts salgan bien.

| Carpeta | Qué es | De dónde viene |
|---|---|---|
| `skill/` | La skill `cartoon-shorts-kit` con todas las mejoras (v1.2+) | `%USERPROFILE%\.claude\skills\cartoon-shorts-kit` |
| `trabajo/` | Copia de trabajo: `recetas/` (con `MEJORAS.md`), el código de cada short en `shorts/`, scripts de audio, `CLAUDE.md` | `OneDrive\Desktop\shorts ricks clips` |
| `trabajo-out-dbg/` | Scripts de revisión (hojas de contacto, `flaw_scan`, etc.) | `...\shorts ricks clips\out\dbg` |
| `memoria/` | La memoria de Claude para este proyecto (preferencias y reglas) | `%USERPROFILE%\.claude\projects\C--cartoon-kit\memory` |

No incluye videos, WAV, texturas ni `node_modules` (pesan gigas). Los videos finales siguen en OneDrive.

## Subir un respaldo nuevo

```powershell
powershell -ExecutionPolicy Bypass -File C:\cartoon-kit\respaldo-github\respaldar.ps1
```

## Restaurar en una laptop nueva

```powershell
git clone https://github.com/Anditoxtrading/cartoon-shorts-kit-respaldo.git C:\cartoon-kit\respaldo-github
```

```powershell
robocopy C:\cartoon-kit\respaldo-github\skill "$env:USERPROFILE\.claude\skills\cartoon-shorts-kit" /E
```

```powershell
robocopy C:\cartoon-kit\respaldo-github\memoria "$env:USERPROFILE\.claude\projects\C--cartoon-kit\memory" /E
```

```powershell
robocopy C:\cartoon-kit\respaldo-github\trabajo "$env:USERPROFILE\OneDrive\Desktop\shorts ricks clips" /E
```

Después, en la carpeta de trabajo: `npm install`. Las texturas y el cielo (`public/tex`, `public/sky`) se vuelven a descargar con los scripts de la skill.

Licencias del kit original: `skill/LICENSE`, `skill/LICENSE-mr-omi`, `skill/NOTICE.md`.
