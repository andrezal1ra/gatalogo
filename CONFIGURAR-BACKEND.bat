@echo off
setlocal
cd /d "%~dp0"
if not exist .env copy .env.example .env >nul
echo Use o endereco informado pelo backend, por exemplo http://192.168.1.10:3000
echo A chave TheCatAPI agora fica somente no backend.
notepad.exe .env
