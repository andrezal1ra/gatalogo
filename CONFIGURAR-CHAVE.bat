@echo off
setlocal
cd /d "%~dp0"
if not exist .env copy .env.example .env >nul
echo Cole sua chave depois de EXPO_PUBLIC_CAT_API_KEY=, salve e feche.
notepad.exe .env
