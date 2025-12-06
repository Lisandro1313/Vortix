@echo off
title VORTIX - Servidor Backend

echo.
echo ======================================
echo   ⚡ VORTIX - Iniciando Servidor
echo ======================================
echo.
echo Puerto: 3001
echo WebSocket: Activo
echo Simulador: Datos electricos en tiempo real
echo.
echo Presiona Ctrl+C para detener el servidor
echo ======================================
echo.

node server/index.js
