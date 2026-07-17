@echo off
REM Script de inicialização do projeto Chat2 - Sistema Omnichannel WhatsApp
REM Para Windows (PowerShell recomendado)

echo.
echo ============================================
echo   SISTEMA DE ATENDIMENTO OMNICHANNEL
echo   Chat2 - WhatsApp via Evolution API
echo ============================================
echo.

echo [*] Iniciando Backend em novo terminal...
start "Backend - Bot Atendimento" cmd /k "cd bot-atendimento && npm run dev"

timeout /t 3 /nobreak

echo [*] Iniciando Frontend em novo terminal...
start "Frontend - Painel Atendimento" cmd /k "cd painel-atendimento && npm run dev"

echo.
echo ============================================
echo [✓] Servidores iniciados!
echo.
echo URLs:
echo   Backend (Express + Socket.io): http://localhost:3000
echo   Frontend (React + Vite):       http://localhost:5173
echo.
echo   Webhook: POST http://localhost:3000/webhook/evolution
echo.
echo Feche as janelas dos terminais para parar.
echo ============================================
echo.
pause
