# 🔐 Credenciales de Acceso VORTIX

## Panel Administrativo

**Usuario:** `admin`  
**Contraseña:** `admin123`  
**Rol:** Administrador  
**Acceso:** Completo a todas las funcionalidades

---

## Panel de Técnicos

### Técnico 1: Juan García

**Usuario:** `jgarcia`  
**Contraseña:** `tech123`  
**Rol:** Técnico  
**Órdenes Asignadas:**

- WO-001 (EN PROGRESO): Motor Bomba Principal - Sobrecalentamiento de Rodamientos
- WO-003 (PENDIENTE): Horno Industrial H3 - Degradación de Resistencias

### Técnico 2: María López

**Usuario:** `mlopez`  
**Contraseña:** `tech123`  
**Rol:** Técnico  
**Órdenes Asignadas:**

- WO-002 (PENDIENTE): Compresor Industrial C2 - Fuga de Refrigerante

### Técnico 3: Roberto Rodríguez

**Usuario:** `rrodriguez`  
**Contraseña:** `tech123`  
**Rol:** Técnico  
**Órdenes Asignadas:**

- WO-004 (COMPLETADA): Motor Principal Línea A - Desbalance de Corriente

---

## 🔒 PIN de Seguridad (Acciones Críticas)

**PIN Demo:** `1234`

Este PIN se solicita antes de:

- Implementar reducciones de carbono
- Crear órdenes de trabajo
- Cambios críticos en configuración de planta

**Métodos de Autenticación:**

1. PIN numérico (4 dígitos)
2. Fingerprint biométrico (simulado en demo)

---

## 🚀 Instrucciones de Uso

### Para Administradores:

1. Login con `admin` / `admin123`
2. Acceso completo a Dashboard, Máquinas, Alertas, Reportes, etc.
3. Gestión de usuarios en `/users`
4. Implementación de mejoras en Carbon Accounting requiere PIN

### Para Técnicos:

1. Login con credenciales de técnico (ej: `jgarcia` / `tech123`)
2. Acceso automático a **Panel de Técnico** en sidebar
3. Ver órdenes de trabajo asignadas
4. Iniciar trabajo (cambia estado a "En Progreso")
5. Completar trabajo con datos reales (downtime, costo, notas)
6. Filtrar por estado: Todas / Pendientes / En Progreso / Completadas

---

## 📊 Estadísticas del Panel Técnico

- **Pendientes:** Órdenes sin iniciar
- **En Progreso:** Trabajos activos del técnico
- **Completadas:** Trabajos finalizados exitosamente
- **Tasa de Completitud:** Porcentaje de órdenes completadas vs totales

---

## 🔧 Funcionalidades Técnico

### Iniciar Trabajo

- Click en "Iniciar Trabajo" en orden pendiente
- Marca timestamp de inicio
- Cambia estado a "En Progreso"
- Notificación de confirmación

### Completar Trabajo

- Click en "Completar" en orden en progreso
- Formulario requiere:
  - **Downtime Real** (horas)
  - **Costo Real** ($)
  - **Notas de Finalización** (obligatorio)
- Marca timestamp de completado
- Notificación de éxito

### Información de Cada Orden

- ID único (ej: WO-001)
- Prioridad visual (Critical/High/Medium/Low)
- Máquina afectada
- Tipo de falla predicha
- Probabilidad de fallo (%)
- Causa raíz identificada por IA
- Acciones correctivas recomendadas
- Tiempos estimados vs reales
- Costos estimados vs reales
- Repuestos utilizados
- Fechas: creación, inicio, vencimiento, completado

---

## 🎯 Niveles de Prioridad

🔴 **CRITICAL** (>80% probabilidad)

- Riesgo inminente de fallo
- Requiere atención inmediata
- Mayor criticidad en autenticación

🟠 **HIGH** (60-80% probabilidad)

- Riesgo alto de fallo
- Atención urgente requerida

🟡 **MEDIUM** (40-60% probabilidad)

- Monitoreo activo
- Planificación de mantenimiento

🔵 **LOW** (<40% probabilidad)

- Mantenimiento preventivo programado

---

## 💡 Notas Importantes

1. **Seguridad:** Todas las acciones críticas requieren autenticación PIN
2. **Trazabilidad:** Sistema registra timestamps de cada acción
3. **Notificaciones:** Máximo 3 simultáneas para evitar saturación
4. **Reportes:** PDFs generados automáticamente para órdenes de trabajo
5. **Predicción IA:** Sistema analiza patrones 24/7 para anticipar fallas

---

## 🌟 Diferenciadores VORTIX

✅ **Energy Flexibility**: Optimización de costos según precios dinámicos  
✅ **Power Quality**: Predicción de fallas con IA + órdenes de trabajo automáticas  
✅ **Carbon Accounting**: Contabilidad de carbono Scope 1-2-3 en tiempo real  
✅ **Multi-Role System**: Roles diferenciados para admin y técnicos  
✅ **Security First**: Autenticación multicapa para acciones críticas  
✅ **Real-Time Monitoring**: WebSocket para datos eléctricos en vivo
