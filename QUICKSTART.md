# 🚀 INICIO RÁPIDO - VORTIX

## ⚡ Instalación en 3 Pasos

### Paso 1: Instalar Dependencias

Doble clic en: **`install.bat`**

O manualmente:

```bash
npm install
```

---

### Paso 2: Iniciar el Servidor

Doble clic en: **`start-server.bat`**

O manualmente:

```bash
npm run server
```

**¡IMPORTANTE!** Dejar esta ventana abierta.

---

### Paso 3: Iniciar la Aplicación

En otra terminal, doble clic en: **`start-app.bat`**

O manualmente:

```bash
npm run dev
```

---

## 🔐 Acceso al Sistema

```
Usuario: admin
Contraseña: admin123
```

---

## ✅ Verificación

Si todo está correcto verás:

### En el Servidor (Terminal 1):

```
⚡ VORTIX Server Online
📡 Puerto: 3001
🌐 WebSocket: Activo
🔌 Simulador: Generando datos eléctricos...
```

### En la Aplicación (Terminal 2):

Se abrirá automáticamente la ventana de VORTIX

---

## 🎯 Funcionalidades Principales

### 1. Dashboard

- Vista general del sistema
- 8 máquinas industriales simuladas
- Métricas en tiempo real
- Alertas automáticas

### 2. Máquinas

- Detalle de cada equipo
- Gráficos de tendencias
- Parámetros eléctricos
- Historial de lecturas

### 3. Alertas

- Sistema de notificaciones
- Filtrado por severidad
- Búsqueda avanzada
- Historial completo

### 4. Reportes

- Exportar a PDF
- Exportar a Excel
- Análisis de consumo
- Estimación de costos

### 5. Usuarios

- Gestión de accesos
- 4 roles: Admin, Supervisor, Técnico, Gerencia
- Control de permisos
- Auditoría

---

## 🔧 Datos Simulados

El sistema genera datos realistas para **8 máquinas industriales**:

1. Motor Principal A1 (75 kW)
2. Compresor Industrial B2 (55 kW)
3. Bomba Hidráulica C1 (15 kW)
4. Horno Industrial D3 (95 kW)
5. Enfriador E4 (38 kW)
6. Prensa Hidráulica F1 (65 kW)
7. Transportadora G2 (8.5 kW)
8. Soldadora Automática H3 (48 kW)

Cada máquina tiene:

- ⚡ Voltaje (220V o 380V)
- 🔌 Corriente (A)
- 💪 Potencia (kW)
- 🌡️ Temperatura (°C)
- 📊 Factor de potencia
- 🔄 Frecuencia (Hz)

---

## 🚨 Alertas Automáticas

El sistema detecta:

- ⚠️ Sobrevoltaje (>110% nominal)
- ⚠️ Bajo voltaje (<90% nominal)
- 🔥 Sobrecorriente (>115% nominal)
- 🌡️ Sobrecalentamiento (>80°C)
- 💡 Bajo factor de potencia (<0.87)

---

## 📊 Actualización en Tiempo Real

Los datos se actualizan cada **2 segundos** vía WebSocket.

---

## ❓ Problemas Comunes

### "Cannot find module"

```bash
npm install
```

### "Port 3001 already in use"

Cerrar otras aplicaciones usando el puerto 3001

### La app no conecta al servidor

Verificar que `start-server.bat` esté corriendo

---

## 📞 Soporte

Para cualquier consulta: soporte@vortix.com

---

**VORTIX** - Sistema Inteligente de Monitoreo Eléctrico Industrial
© 2024 - Todos los derechos reservados
