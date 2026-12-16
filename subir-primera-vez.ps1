# Crea el repositorio privado en GitHub y sube el primer respaldo.
$gh = 'C:\Program Files\GitHub CLI\gh.exe'
Set-Location $PSScriptRoot
& $gh auth status
if ($LASTEXITCODE -ne 0) { Write-Host 'NO HAY SESION DE GITHUB'; exit 1 }
& $gh auth setup-git
& $gh repo view Anditoxtrading/cartoon-shorts-kit-respaldo --json name 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
    & $gh repo create Anditoxtrading/cartoon-shorts-kit-respaldo --private --description 'Respaldo privado de la skill cartoon-shorts-kit, recetas y memoria' --source . --remote origin --push
} else {
    git remote add origin https://github.com/Anditoxtrading/cartoon-shorts-kit-respaldo.git 2>$null
    git push -u origin main
}
Write-Host "RESULTADO: $LASTEXITCODE"
& $gh repo view Anditoxtrading/cartoon-shorts-kit-respaldo --json name,visibility,url,pushedAt
