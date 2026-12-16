# Respalda la skill cartoon-shorts-kit, las recetas y la memoria en GitHub.
# Uso:  powershell -ExecutionPolicy Bypass -File C:\cartoon-kit\respaldo-github\respaldar.ps1
# Copia solo texto y codigo (nada de videos, wav, texturas ni node_modules).

param([switch]$SoloCopiar)
$ErrorActionPreference = 'Stop'
$repo    = $PSScriptRoot
$skill   = Join-Path $env:USERPROFILE '.claude\skills\cartoon-shorts-kit'
$trabajo = Join-Path $env:USERPROFILE 'OneDrive\Desktop\shorts ricks clips'
$memoria = Join-Path $env:USERPROFILE '.claude\projects\C--cartoon-kit\memory'

function Copy-Espejo($origen, $destino, [string[]]$extra) {
    if (-not (Test-Path $origen)) { Write-Warning "No existe: $origen"; return }
    $parametros = @($origen, $destino) + $extra + @('/MIR', '/NFL', '/NDL', '/NJH', '/NJS', '/NP', '/R:1', '/W:1')
    & robocopy @parametros | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "robocopy fallo ($LASTEXITCODE) copiando $origen" }
}

$texto = @('*.md','*.ts','*.tsx','*.js','*.mjs','*.py','*.json','*.txt','*.ps1','*.sh','*.css','*.html','*.yml','*.yaml','.gitignore','LICENSE*')
$fuera = @('/XD','node_modules','.git','__pycache__','out','public','deliver','Videos finales','Videos finales deepia','logs','qa','sfx_synth',
           '/XF','*.pyc','package-lock.json','/MAX:2000000')

# 1. La skill completa (la version buena, con las mejoras)
Copy-Espejo $skill (Join-Path $repo 'skill') @('/XD','node_modules','.git','__pycache__','out','/XF','*.pyc')
# 2. La carpeta de trabajo: recetas, MEJORAS.md, codigo de cada short, scripts
Copy-Espejo $trabajo (Join-Path $repo 'trabajo') ($texto + $fuera)
# 3. Los scripts de revision de out\dbg
Copy-Espejo (Join-Path $trabajo 'out\dbg') (Join-Path $repo 'trabajo-out-dbg') (@('*.py','*.json','*.md','/XD','__pycache__','/MAX:2000000'))
# 4. La memoria de Claude para este proyecto
Copy-Espejo $memoria (Join-Path $repo 'memoria') @('*.md')

if ($SoloCopiar) { Write-Host 'Copiado (sin subir).'; exit 0 }

Set-Location $repo
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -eq 0) { Write-Host 'Nada nuevo que respaldar.'; exit 0 }
git commit -q -m "Respaldo $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
git push -q origin main
Write-Host 'Respaldo subido a GitHub.'
