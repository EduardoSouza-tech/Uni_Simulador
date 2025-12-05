@echo off
echo ========================================
echo  Instalando Aplicacao de Uniformes
echo ========================================
echo.

echo [1/4] Instalando dependencias do Backend...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo Erro ao instalar dependencias do backend!
    pause
    exit /b 1
)
cd ..

echo.
echo [2/4] Instalando dependencias do Frontend...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo Erro ao instalar dependencias do frontend!
    pause
    exit /b 1
)
cd ..

echo.
echo [3/4] Verificando MongoDB...
echo IMPORTANTE: Certifique-se de que o MongoDB esta rodando!
echo - Se estiver usando MongoDB local, execute: mongod
echo - Se estiver usando MongoDB Atlas, configure o .env

echo.
echo [4/4] Instalacao concluida!
echo.
echo ========================================
echo  Proximos Passos:
echo ========================================
echo 1. Inicie o MongoDB (se local): mongod
echo 2. Execute: start-dev.bat
echo.
pause
