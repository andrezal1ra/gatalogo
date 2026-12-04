@echo off
setlocal
cd /d "%~dp0"
title Gatalogo - SDK 58
where node >nul 2>nul
if errorlevel 1 (
  echo Instale Node.js 22.13+, 24.3+ ou 26+ em https://nodejs.org/
  pause
  exit /b 1
)
node -e "const [a,b]=process.versions.node.split('.').map(Number);if(!((a===22&&b>=13)||(a===24&&b>=3)||a>=26))process.exit(1)"
if errorlevel 1 (
  echo Node incompativel. Use Node 22.13+, 24.3+ ou 26+.
  pause
  exit /b 1
)
if not exist .env copy .env.example .env >nul
node -e "const s=require('fs').readFileSync('.env','utf8');if(!/^EXPO_PUBLIC_API_URL=https?:[^\r\n]+/m.test(s)||s.includes('SEU_IP'))process.exit(1)"
if errorlevel 1 (
  echo Configure o endereco da API com CONFIGURAR-BACKEND.bat antes de iniciar.
  pause
  exit /b 1
)
echo Instalando as versoes fixadas no projeto...
call npm.cmd ci --no-audit --no-fund
if errorlevel 1 goto erro
call npm.cmd run typecheck
if errorlevel 1 goto erro
echo Abra o Expo Go compativel com SDK 58. Mantenha esta janela aberta.
if /I "%~1"=="tunnel" (
  call npx.cmd expo start --tunnel --clear
) else (
  echo Use computador e celular na mesma rede Wi-Fi.
  call npx.cmd expo start --lan --clear
)
goto fim
:erro
echo Ocorreu um erro. Confira a mensagem acima.
pause
exit /b 1
:fim
pause
