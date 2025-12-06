# INSTALACIÓN RÁPIDA - VORTIX

## Requisitos

- Node.js 18 o superior
- npm (incluido con Node.js)

## Pasos de Instalación

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Iniciar el Servidor Backend

Abrir una terminal y ejecutar:

```bash
npm run server
```

Deberías ver:

```
⚡ VORTIX Server Online
📡 Puerto: 3001
🌐 WebSocket: Activo
🔌 Simulador: Generando datos eléctricos...
```

### 3. Iniciar la Aplicación

Abrir OTRA terminal (mantener el servidor corriendo) y ejecutar:

```bash
npm run dev
```

Esto abrirá la aplicación Electron automáticamente.

### 4. Iniciar Sesión

```
Usuario: admin
Contraseña: admin123
```

## Solución de Problemas

### Error: "Puerto 3001 ya en uso"

Cerrar cualquier aplicación usando ese puerto o cambiar el puerto en `server/index.js`

### Error: "Cannot find module"

Ejecutar nuevamente:

```bash
npm install
```

### La aplicación no se abre

Verificar que el servidor esté corriendo en la otra terminal

## Compilar para Producción

```bash
npm run build
```

El ejecutable estará en la carpeta `dist/`
