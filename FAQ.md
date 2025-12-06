# ❓ PREGUNTAS FRECUENTES - VORTIX

## 📋 Índice

1. [General](#general)
2. [Técnicas](#técnicas)
3. [Instalación](#instalación)
4. [Comerciales](#comerciales)
5. [Soporte](#soporte)

---

## 🏢 General

### ¿Qué es VORTIX?

VORTIX es un sistema inteligente de monitoreo eléctrico industrial en tiempo real. Permite controlar, analizar y optimizar el consumo energético de fábricas, plantas industriales y cooperativas eléctricas.

### ¿Para qué tipo de empresas está diseñado?

- Fábricas de producción
- Parques industriales
- Plantas de frío
- Cooperativas eléctricas
- Centros de distribución
- Cualquier instalación con equipos eléctricos industriales

### ¿Cuál es la diferencia con otros sistemas de monitoreo?

- **Tecnología moderna** (2024) vs sistemas legacy
- **Interfaz intuitiva** vs complejas
- **Funciona sin internet** (crítico para industria)
- **Precio competitivo** vs soluciones caras ($50k+)
- **ROI comprobable** en 3-6 meses

### ¿Es VORTIX una app móvil?

No. VORTIX es un **sistema de infraestructura crítica** compuesto por:

- Aplicación de escritorio (instalada localmente)
- Servidor backend (local o cloud)
- Base de datos (local)
- (Futuro) App móvil complementaria para visualización

---

## 🔧 Técnicas

### ¿Qué parámetros eléctricos monitorea?

- ⚡ Voltaje (V)
- 🔌 Corriente (A)
- 💪 Potencia activa (kW)
- 📊 Factor de potencia
- 🌡️ Temperatura de equipos
- 🔄 Frecuencia (Hz)
- ⚙️ Consumo energético (kWh)

### ¿Cada cuánto se actualizan los datos?

Cada **2 segundos** en tiempo real mediante WebSocket.

### ¿Qué base de datos utiliza?

**SQLite** para instalación local (incluida en el sistema).  
Opcionalmente **PostgreSQL** para instalaciones cloud.

### ¿Funciona sin internet?

**Sí**. VORTIX está diseñado para funcionar completamente offline. La conexión a internet es opcional para:

- Sincronización con cloud
- Acceso remoto
- Actualizaciones automáticas

### ¿Qué tipos de sensores soporta?

**Versión actual (1.0):**  
Datos simulados realistas para demostración.

**Versión futura (2.0):**

- Transformadores de corriente (CT)
- Sensores de voltaje AC
- Sensores de temperatura (DS18B20, termocuplas)
- PLCs industriales (Modbus, OPC UA)
- Dispositivos IoT (MQTT)

### ¿Es compatible con mi PLC?

_Próximamente_. VORTIX 2.0 soportará:

- Modbus TCP/RTU
- OPC UA
- Protocolos industriales estándar

### ¿Cuántas máquinas puede monitorear?

**Sin límite técnico**.  
El límite depende del plan contratado:

- Plan Básico: hasta 20 máquinas
- Plan Profesional: hasta 50 máquinas
- Plan Enterprise: ilimitadas

### ¿Qué sistemas operativos soporta?

**Aplicación de escritorio:**

- Windows 10/11 (principal)
- Linux (compatible)
- macOS (compatible)

**Servidor backend:**

- Cualquier SO con Node.js (Windows, Linux, macOS)

---

## 💻 Instalación

### ¿Qué requisitos necesito?

**Hardware mínimo:**

- Procesador: Intel Core i3 o equivalente
- RAM: 4 GB
- Disco: 10 GB libres
- Red: Ethernet o WiFi

**Software:**

- Node.js 18 o superior
- Windows 10 o superior

### ¿Cuánto tarda la instalación?

- Instalación de dependencias: 2-5 minutos
- Configuración inicial: 10-15 minutos
- Capacitación básica: 1-2 horas
- **Total:** Listo en menos de 3 horas

### ¿Necesito conocimientos técnicos para instalarlo?

**Para instalación básica:** No, incluye scripts automáticos (.bat)  
**Para instalación avanzada:** Conocimientos básicos de Node.js ayudan  
**Para uso diario:** No se requieren conocimientos técnicos

### ¿Incluye capacitación?

Sí, la implementación inicial incluye:

- 8 horas de capacitación presencial
- Manuales de usuario
- Videos tutoriales
- Soporte por 30 días

### ¿Puedo probarlo antes de comprar?

**Sí**. Ofrecemos:

- Demo online (30 minutos)
- Prueba piloto de 30 días
- Garantía de satisfacción

---

## 💰 Comerciales

### ¿Cuánto cuesta VORTIX?

**Implementación inicial:** $5,000 - $15,000 USD  
**Abono mensual:** $500 - $3,000 USD (según plan)

Ver [COMMERCIAL.md](COMMERCIAL.md) para detalles completos.

### ¿Qué incluye el precio inicial?

- Licencia de software
- Instalación en servidor
- Configuración personalizada
- Capacitación de usuarios (8 horas)
- Documentación
- Soporte por 30 días

### ¿Qué incluye el abono mensual?

- Mantenimiento del sistema
- Backups automáticos
- Actualizaciones de software
- Soporte técnico
- Mejoras y nuevas funcionalidades

### ¿Hay costos ocultos?

**No**. Todos los costos son transparentes:

- Implementación inicial (una vez)
- Abono mensual (recurrente)
- Servicios adicionales (opcional)
- Hardware/sensores (si es necesario)

### ¿Cuál es el ROI esperado?

**Típicamente:**

- ROI: 300-500% en el primer año
- Payback: 3-6 meses
- Ahorro promedio: $100k - $200k USD/año

### ¿Ofrecen financiamiento?

Sí, trabajamos con:

- Leasing tecnológico
- Pago en cuotas
- Descuentos por pago anual

### ¿Hay descuentos por volumen?

Sí:

- Múltiples plantas: 15% descuento
- Contratos plurianuales: 20% descuento
- Referidos: $1,000 crédito

---

## 📊 Funcionalidades

### ¿Qué reportes genera?

- Consumo diario, semanal, mensual
- Ranking de máquinas por consumo
- Análisis de horarios pico
- Estimación de costos
- Exportación a PDF y Excel
- Reportes personalizados

### ¿Tiene sistema de alertas?

**Sí**, detecta automáticamente:

- Sobrevoltaje / Bajo voltaje
- Sobrecorriente
- Sobrecalentamiento
- Bajo factor de potencia
- Picos de consumo anormales

### ¿Las alertas son en tiempo real?

**Sí**, las alertas se disparan instantáneamente cuando se detecta una anomalía. Aparecen en:

- Pantalla del sistema
- (Futuro) Email
- (Futuro) WhatsApp
- (Futuro) App móvil

### ¿Puedo crear usuarios con diferentes permisos?

**Sí**, VORTIX tiene 4 roles:

- **Administrador:** Control total
- **Supervisor:** Monitoreo y reportes
- **Técnico:** Operación diaria
- **Gerencia:** Solo lectura y reportes

### ¿Guarda historial de datos?

**Sí**, todo queda registrado:

- Lecturas eléctricas
- Alertas generadas
- Acciones de usuarios
- Cambios de configuración
- Sin límite de tiempo (depende del espacio en disco)

### ¿Puedo comparar períodos?

_Próximamente en v1.1_. Permitirá comparar:

- Día vs día
- Semana vs semana
- Mes vs mes
- Año vs año

---

## 🔒 Seguridad

### ¿Es seguro?

**Sí**, VORTIX implementa:

- Autenticación JWT
- Cifrado de contraseñas (bcrypt)
- Control de roles y permisos
- Auditoría completa de acciones
- Base de datos local (no en la nube por defecto)

### ¿Mis datos están en la nube?

**No por defecto**. Los datos se almacenan localmente en tu servidor. Opcionalmente puedes habilitar:

- Backup en cloud cifrado
- Sincronización para acceso remoto

### ¿Quién tiene acceso a mis datos?

**Solo tu empresa**. Los datos son 100% privados y locales. VORTIX no tiene acceso a tus datos operativos.

### ¿Qué pasa si hay un corte de internet?

**Nada**. VORTIX sigue funcionando normalmente en modo offline. Cuando se restaura la conexión, sincroniza automáticamente (si está configurado).

---

## 🛠️ Soporte

### ¿Qué tipo de soporte ofrecen?

**Plan Básico:**

- Email (respuesta en 24-48h)
- Base de conocimientos
- Actualizaciones automáticas

**Plan Profesional:**

- Email prioritario (respuesta en 4-8h)
- Chat en vivo
- Soporte telefónico

**Plan Enterprise:**

- Soporte 24/7
- Gerente de cuenta dedicado
- Soporte en sitio (según disponibilidad)

### ¿Hay soporte en español?

**Sí**, soporte completo en español:

- Interfaz en español
- Documentación en español
- Soporte técnico en español
- Capacitación en español

### ¿Con qué frecuencia se actualiza?

- **Parches de seguridad:** Inmediato
- **Correcciones de bugs:** Semanal
- **Nuevas funcionalidades:** Mensual
- **Versiones mayores:** Trimestral

### ¿Las actualizaciones son automáticas?

**Sí** (opcional). Puedes configurar:

- Actualizaciones automáticas
- Notificación de actualizaciones
- Actualización manual

### ¿Qué pasa si tengo un problema crítico?

**Plan Enterprise:** Soporte 24/7, respuesta inmediata  
**Plan Profesional:** Respuesta en 4h  
**Plan Básico:** Respuesta en 24h

Para problemas críticos que afecten la producción, priorizamos siempre.

---

## 🚀 Futuro

### ¿Habrá app móvil?

**Sí**, está en el roadmap para Q2 2025:

- iOS y Android
- Notificaciones push
- Vista rápida de estado
- Reportes móviles

### ¿Soportará inteligencia artificial?

**Sí**, en desarrollo para Q3 2025:

- Predicción de fallas
- Mantenimiento predictivo
- Optimización automática
- Detección de anomalías con ML

### ¿Habrá integración con otros sistemas?

**Sí**, planeamos integraciones con:

- ERP (SAP, Oracle, etc.)
- CMMS (sistemas de mantenimiento)
- Sistemas de gestión energética
- Plataformas de BI

### ¿Funcionará con energías renovables?

**Sí**, roadmap para 2026:

- Monitoreo de paneles solares
- Gestión de baterías
- Sistemas híbridos
- Balance energético

---

## 📞 Contacto

### ¿Cómo puedo agendar una demo?

- 📧 Email: ventas@vortix.com
- 📱 Teléfono: +54 9 XXX XXX XXXX
- 🌐 Web: www.vortix.com/demo

### ¿Dónde están ubicados?

**Oficina principal:** Argentina  
**Cobertura:** Latinoamérica  
**Soporte remoto:** Global

### ¿Trabajan con distribuidores/resellers?

**Sí**, tenemos programa de partners. Contactar: partners@vortix.com

---

## ❓ ¿Más Preguntas?

Si tu pregunta no está aquí:

- 📧 soporte@vortix.com
- 💬 Chat en vivo: www.vortix.com
- 📚 Documentación completa: [README.md](README.md)

---

**VORTIX** - Estamos aquí para ayudarte a transformar tu gestión eléctrica.

---

_Última actualización: Diciembre 2024_
