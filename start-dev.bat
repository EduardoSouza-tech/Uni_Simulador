@echo off
echo ========================================
echo  Iniciando Aplicacao de Uniformes
echo ========================================
echo.

echo Iniciando Backend (porta 5000)...
start "Backend - Uniformes" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak >nul

echo Iniciando Frontend (porta 3000)...
start "Frontend - Uniformes" cmd /k "cd frontend && npm start"

echo.
echo ========================================
echo  Aplicacao iniciada!
echo ========================================
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Pressione qualquer tecla para abrir o navegador...
pause >nul

start http://localhost:3000

echo.
echo Para parar a aplicacao, feche as janelas do terminal.
