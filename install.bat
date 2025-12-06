@echo off
echo.
echo ======================================
echo    ⚡ VORTIX - Instalacion Completa
echo ======================================
echo.

echo [1/3] Instalando dependencias...
call npm install

echo.
echo [2/3] Verificando instalacion...
echo.

if not exist "node_modules" (
    echo ❌ Error: No se instalaron las dependencias
    pause
    exit /b 1
)

echo ✅ Instalacion completada exitosamente!
echo.
echo ======================================
echo   PROXIMOS PASOS:
echo ======================================
echo.
echo 1. Ejecutar: npm run server
echo    (Mantener esta ventana abierta)
echo.
echo 2. En OTRA terminal ejecutar: npm run dev
echo.
echo 3. Credenciales de acceso:
echo    Usuario: admin
echo    Contraseña: admin123
echo.
echo ======================================
echo.

pause
