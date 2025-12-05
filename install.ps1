# Script para instalar dependências
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Instalando Aplicação de Uniformes" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/4] Instalando dependências do Backend..." -ForegroundColor Yellow
Set-Location backend
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Erro ao instalar dependências do backend!" -ForegroundColor Red
    Read-Host "Pressione Enter para sair"
    exit 1
}
Set-Location ..

Write-Host ""
Write-Host "[2/4] Instalando dependências do Frontend..." -ForegroundColor Yellow
Set-Location frontend
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Erro ao instalar dependências do frontend!" -ForegroundColor Red
    Read-Host "Pressione Enter para sair"
    exit 1
}
Set-Location ..

Write-Host ""
Write-Host "[3/4] Verificando MongoDB..." -ForegroundColor Yellow
Write-Host "IMPORTANTE: Certifique-se de que o MongoDB está rodando!" -ForegroundColor Magenta
Write-Host "- Se estiver usando MongoDB local, execute: mongod" -ForegroundColor White
Write-Host "- Se estiver usando MongoDB Atlas, configure o .env" -ForegroundColor White

Write-Host ""
Write-Host "[4/4] Instalação concluída!" -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Próximos Passos:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "1. Inicie o MongoDB (se local): mongod" -ForegroundColor White
Write-Host "2. Execute: .\start-dev.ps1" -ForegroundColor White
Write-Host ""

Read-Host "Pressione Enter para continuar"
