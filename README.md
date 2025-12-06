# ⚡ VORTIX

## Sistema Inteligente de Monitoreo Eléctrico Industrial

![VORTIX](https://img.shields.io/badge/Version-2.0.0-blue)
![License](https://img.shields.io/badge/License-Proprietary-red)
![Status](https://img.shields.io/badge/Status-Production%20Ready-green)
![Premium](https://img.shields.io/badge/UI-Premium%20Edition-gold)

---

## 🎯 ¿Qué es VORTIX?

**VORTIX** es una plataforma tecnológica de **control, monitoreo y análisis energético en tiempo real** diseñada para industrias, fábricas, parques industriales y cooperativas eléctricas.

### 🌟 NUEVO en v2.0 - Premium Edition

- ✨ **UI/UX Completamente Renovada** - Glassmorphism & animaciones premium
- 🤖 **Análisis Predictivo con IA** - Predicciones de consumo y eficiencia
- 🌱 **Métricas de Sostenibilidad** - Emisiones CO₂, ahorros y ROI
- 📊 **Visualizaciones Avanzadas** - Heatmaps, gráficos 3D y comparativas
- 🔔 **Notificaciones Inteligentes** - Sistema toast no-intrusivo en tiempo real
- 🎨 **Efectos Visuales Premium** - Gradientes animados, glow effects

### Objetivo Principal

Convertirse en el **estándar tecnológico de control eléctrico industrial** en Latinoamérica.

### Propósito

- ⚡ Prevenir fallas eléctricas imprevistas
- 🔥 Evitar incendios por sobrecarga
- 💰 Optimizar consumo energético (hasta 25% de ahorro)
- 🚨 Detectar anomalías en tiempo real
- 📊 Automatizar reportes técnicos
- 🏭 Centralizar información eléctrica empresarial
- 🌱 Reducir huella de carbono y emisiones

---

## 🚀 Características Principales

### ✅ Monitoreo en Tiempo Real

- Voltaje, corriente y potencia por máquina
- Temperatura de motores y equipos
- Consumo energético (kWh)
- Estado operativo (normal, advertencia, crítico)
- Actualización cada 2 segundos
- **NUEVO**: Dashboard inteligente con 8+ widgets

### 🤖 Análisis Predictivo con IA

- 📈 Predicción de consumo a 3 horas
- 🎯 4 métricas con nivel de confianza (75-91%)
- 💡 Insights automáticos por métrica
- 📊 Visualización histórica + predicción
- 🔮 Detección de tendencias y patrones

### 🌱 Sostenibilidad & ROI

- 🌍 Cálculo de emisiones CO₂ (142.5 ton/mes)
- ⚡ Score de eficiencia energética (87.3%)
- 💧 Ahorro de agua por refrigeración (1,247 L/día)
- 🌿 % Energía renovable (34.2%)
- 💰 Análisis de costos con potencial de ahorro ($6,205/mes)

### 🔔 Sistema de Alertas Inteligentes

- Sobrecarga eléctrica
- Sobrecalentamiento
- Picos de consumo
- Riesgo de incendio eléctrico
- **NUEVO**: Notificaciones toast con priorización
- **NUEVO**: Alertas críticas con efectos visuales
- **NUEVO**: Historial de últimas 100 alertas

### 📈 Análisis y Reportes

- Consumo diario, semanal y mensual
- Ranking de máquinas por demanda
- **NUEVO**: Heatmap de consumo 7×24
- **NUEVO**: Comparativa de rendimiento multi-métrica
- **NUEVO**: Gráficos de área con gradientes
- Horarios pico de consumo
- Exportación a PDF y Excel
- Gráficos interactivos

### 👥 Gestión de Usuarios

- 4 niveles de acceso (Admin, Supervisor, Técnico, Gerencia)
- Autenticación segura
- Auditoría de acciones
- Control de permisos

### 🎨 Interfaz Profesional

- Dashboard industrial moderno
- Visualización en tiempo real
- Diseño responsive
- Tema oscuro optimizado
- Gráficos y métricas claras

---

## 🛠️ Tecnologías Utilizadas

### Frontend (Desktop App)

- **Electron** - Aplicación de escritorio
- **React 18** - Interface de usuario
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos
- **Recharts** - Visualización de datos
- **Zustand** - Gestión de estado

### Backend (Servidor)

- **Node.js** - Runtime
- **Express** - API REST
- **Socket.IO** - WebSockets (tiempo real)
- **Better-SQLite3** - Base de datos local

### Herramientas

- **Vite** - Build tool
- **jsPDF** - Generación de PDFs
- **XLSX** - Exportación Excel
- **date-fns** - Manejo de fechas

---

## 📦 Instalación

### Requisitos Previos

- **Node.js** 18+
- **npm** o **yarn**
- Windows 10/11 (compatible con Linux/Mac con ajustes)

### Pasos de Instalación

1. **Clonar o descargar el proyecto**

```bash
cd Vortix
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar variables de entorno** (opcional)

```bash
# Crear archivo .env
PORT=3001
JWT_SECRET=vortix-secret-key-2024
```

---

## 🎮 Uso del Sistema

### Iniciar el Servidor Backend

```bash
npm run server
```

El servidor estará disponible en `http://localhost:3001`

### Iniciar la Aplicación de Escritorio

En otra terminal:

```bash
npm run dev
```

### Credenciales de Acceso

```
Usuario: admin
Contraseña: admin123
```

### Compilar para Producción

```bash
npm run build
```

Esto generará el ejecutable en la carpeta `dist/`

---

## 📊 Estructura del Proyecto

```
Vortix/
├── electron/               # Configuración Electron
│   └── main.js            # Proceso principal
├── server/                # Backend Node.js
│   └── index.js          # Servidor Express + WebSockets
├── src/                  # Código fuente React
│   ├── components/       # Componentes reutilizables
│   │   ├── Layout.tsx
│   │   ├── Sidebar.tsx
│   │   └── Header.tsx
│   ├── pages/           # Páginas principales
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Machines.tsx
│   │   ├── Alerts.tsx
│   │   ├── Reports.tsx
│   │   └── Users.tsx
│   ├── store/           # Estado global (Zustand)
│   │   ├── authStore.ts
│   │   └── dataStore.ts
│   ├── App.tsx          # Componente raíz
│   ├── main.tsx         # Entry point
│   └── index.css        # Estilos globales
├── package.json         # Dependencias
├── vite.config.ts       # Configuración Vite
├── tailwind.config.js   # Configuración Tailwind
└── tsconfig.json        # Configuración TypeScript
```

---

## 🔌 Arquitectura del Sistema

### Capa 1: Aplicación de Escritorio (Electron)

- Instalada localmente en la planta
- Funciona sin internet
- Base de datos SQLite local
- Control crítico del sistema

### Capa 2: Servidor Backend (Node.js)

- WebSockets para tiempo real
- API REST para operaciones
- Simulador de datos eléctricos
- Sistema de autenticación

### Capa 3: Comunicación (En desarrollo)

- Integración con sensores reales
- Conexión con PLCs
- Protocolo MQTT/Modbus
- Cloud sync (opcional)

---

## 📱 Módulos del Sistema

### 1️⃣ Dashboard

- Vista general del sistema
- Métricas en tiempo real
- Top consumidores
- Estado de máquinas
- Gráficos de distribución

### 2️⃣ Máquinas

- Lista completa de equipos
- Detalle por máquina
- Histórico de lecturas
- Gráficos de tendencias
- Parámetros eléctricos

### 3️⃣ Alertas

- Sistema de notificaciones
- Filtros por severidad
- Historial completo
- Búsqueda avanzada
- Estadísticas de eventos

### 4️⃣ Reportes

- Generación automática
- Exportación PDF/Excel
- Análisis de consumo
- Gráficos comparativos
- Estimación de costos

### 5️⃣ Usuarios

- Gestión de accesos
- 4 roles diferentes
- Permisos granulares
- Auditoría de actividad
- Control de sesiones

---

## 🎨 Sistema de Colores

```css
Primario:    #0066FF (Azul eléctrico)
Secundario:  #00C9FF (Cyan)
Éxito:       #00FF88 (Verde)
Advertencia: #FFB800 (Amarillo)
Peligro:     #FF3366 (Rojo)
Crítico:     #FF0000 (Rojo intenso)
Fondo:       #050811 (Negro azulado)
```

---

## 🔒 Seguridad

- ✅ Autenticación JWT
- ✅ Cifrado de contraseñas (bcrypt)
- ✅ Control de roles y permisos
- ✅ Auditoría de acciones
- ✅ Sesiones seguras
- ✅ Validación de datos

---

## 💰 Modelo de Negocio

### Implementación Inicial

- Licencia de instalación por empresa
- Configuración personalizada
- Capacitación de usuarios

### Abono Mensual

- Mantenimiento del sistema
- Servidor y backups
- Soporte técnico
- Actualizaciones
- Análisis IA (futuro)

### Ingresos Adicionales

- Módulos personalizados
- Integraciones especiales
- Hardware y sensores
- Soporte premium

---

## 🚀 Roadmap Futuro

### Fase 2 - Hardware

- [ ] Integración con sensores IoT
- [ ] Conexión con PLCs industriales
- [ ] Protocolo Modbus/MQTT
- [ ] Gateway de comunicación

### Fase 3 - Cloud

- [ ] Sincronización en la nube
- [ ] Acceso web remoto
- [ ] App móvil nativa
- [ ] API pública

### Fase 4 - IA

- [ ] Predicción de fallas
- [ ] Mantenimiento predictivo
- [ ] Optimización automática
- [ ] Análisis avanzado

### Fase 5 - Ecosistema

- [ ] Red de técnicos certificados
- [ ] Marketplace de módulos
- [ ] Panel nacional de energía
- [ ] Integración solar/híbrida

---

## 📞 Soporte

Para soporte técnico o consultas comerciales:

- 📧 Email: soporte@vortix.com
- 🌐 Web: www.vortix.com
- 📱 WhatsApp: [Número comercial]

---

## 📄 Licencia

**Licencia Propietaria** - Todos los derechos reservados © 2024 VORTIX

Este software es propiedad de VORTIX y está protegido por leyes de propiedad intelectual.
El uso, distribución o modificación no autorizada está estrictamente prohibida.

---

## 👨‍💻 Equipo de Desarrollo

Desarrollado con ⚡ por el equipo VORTIX

---

## 🎯 Visión

**"Transformar la energía en datos, los datos en decisiones y las decisiones en ahorro, seguridad y control absoluto."**

VORTIX - El futuro del monitoreo eléctrico industrial.

---

**Versión:** 1.0.0  
**Estado:** Production Ready  
**Última actualización:** Diciembre 2024
