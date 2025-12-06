const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'vortix-secret-key-2024';

app.use(cors());
app.use(express.json());

// Simulador de datos eléctricos en tiempo real
class ElectricalDataSimulator {
    constructor() {
        this.machines = [
            { id: 1, name: 'Motor Principal A1', nominalVoltage: 380, nominalCurrent: 125, nominalPower: 75000 },
            { id: 2, name: 'Compresor Industrial B2', nominalVoltage: 380, nominalCurrent: 95, nominalPower: 55000 },
            { id: 3, name: 'Bomba Hidráulica C1', nominalVoltage: 220, nominalCurrent: 45, nominalPower: 15000 },
            { id: 4, name: 'Horno Industrial D3', nominalVoltage: 380, nominalCurrent: 180, nominalPower: 95000 },
            { id: 5, name: 'Enfriador E4', nominalVoltage: 380, nominalCurrent: 68, nominalPower: 38000 },
            { id: 6, name: 'Prensa Hidráulica F1', nominalVoltage: 380, nominalCurrent: 110, nominalPower: 65000 },
            { id: 7, name: 'Transportadora G2', nominalVoltage: 220, nominalCurrent: 25, nominalPower: 8500 },
            { id: 8, name: 'Soldadora Automática H3', nominalVoltage: 380, nominalCurrent: 85, nominalPower: 48000 },
        ];
    }

    generateReading(machine) {
        // Generar variaciones realistas
        const voltageVariation = (Math.random() - 0.5) * 0.1; // ±5%
        const currentVariation = (Math.random() - 0.5) * 0.2; // ±10%
        const tempBase = 45 + Math.random() * 30; // 45-75°C
        const efficiency = 0.85 + Math.random() * 0.12; // 85-97%

        const voltage = machine.nominalVoltage * (1 + voltageVariation);
        const current = machine.nominalCurrent * (1 + currentVariation);
        const power = voltage * current * Math.sqrt(3) * efficiency;
        const powerFactor = efficiency;
        const temperature = tempBase + (current / machine.nominalCurrent) * 15;
        const frequency = 50 + (Math.random() - 0.5) * 0.3;

        // Detectar condiciones críticas
        const alerts = [];

        if (voltage > machine.nominalVoltage * 1.1) {
            alerts.push({ type: 'overvoltage', severity: 'warning', message: 'Sobrevoltaje detectado' });
        }
        if (voltage < machine.nominalVoltage * 0.9) {
            alerts.push({ type: 'undervoltage', severity: 'warning', message: 'Bajo voltaje detectado' });
        }
        if (current > machine.nominalCurrent * 1.15) {
            alerts.push({ type: 'overcurrent', severity: 'critical', message: 'Sobrecorriente peligrosa' });
        }
        if (temperature > 80) {
            alerts.push({ type: 'overheating', severity: 'critical', message: 'Temperatura crítica' });
        }
        if (temperature > 70) {
            alerts.push({ type: 'temperature_warning', severity: 'warning', message: 'Temperatura elevada' });
        }
        if (powerFactor < 0.87) {
            alerts.push({ type: 'low_power_factor', severity: 'info', message: 'Factor de potencia bajo' });
        }

        return {
            machineId: machine.id,
            machine_name: machine.name,
            voltage: parseFloat(voltage.toFixed(2)),
            current: parseFloat(current.toFixed(2)),
            power: parseFloat(power.toFixed(2)),
            power_factor: parseFloat(powerFactor.toFixed(3)),
            temperature: parseFloat(temperature.toFixed(1)),
            frequency: parseFloat(frequency.toFixed(2)),
            timestamp: new Date().toISOString(),
            status: alerts.some(a => a.severity === 'critical') ? 'critical' :
                alerts.some(a => a.severity === 'warning') ? 'warning' : 'normal',
            alerts
        };
    }

    getAllReadings() {
        return this.machines.map(machine => this.generateReading(machine));
    }
}

const simulator = new ElectricalDataSimulator();

// Enviar datos en tiempo real cada 2 segundos
setInterval(() => {
    const readings = simulator.getAllReadings();
    io.emit('electrical-data', readings);

    // Enviar alertas críticas
    readings.forEach(reading => {
        if (reading.alerts.length > 0) {
            io.emit('alert', {
                machineId: reading.machineId,
                machine_name: reading.machine_name,
                alerts: reading.alerts,
                timestamp: reading.timestamp
            });
        }
    });
}, 2000);

// WebSocket connection
io.on('connection', (socket) => {
    console.log('Cliente conectado:', socket.id);

    // Enviar datos iniciales
    socket.emit('electrical-data', simulator.getAllReadings());

    socket.on('disconnect', () => {
        console.log('Cliente desconectado:', socket.id);
    });
});

// API REST Endpoints
app.get('/api/health', (req, res) => {
    res.json({ status: 'online', timestamp: new Date().toISOString() });
});

app.get('/api/machines', (req, res) => {
    res.json(simulator.machines);
});

app.get('/api/readings', (req, res) => {
    res.json(simulator.getAllReadings());
});

app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;

    // Demo credentials - Admin
    if (username === 'admin' && password === 'admin123') {
        const token = jwt.sign({ username, role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
        res.json({
            success: true,
            token,
            user: {
                username: 'admin',
                fullName: 'Administrador del Sistema',
                email: 'admin@vortix.com',
                role: 'admin'
            }
        });
    }
    // Demo credentials - Técnico Juan García
    else if (username === 'jgarcia' && password === 'tech123') {
        const token = jwt.sign({ username, role: 'technician' }, JWT_SECRET, { expiresIn: '24h' });
        res.json({
            success: true,
            token,
            user: {
                username: 'jgarcia',
                fullName: 'Juan García',
                email: 'jgarcia@vortix.com',
                role: 'technician'
            }
        });
    }
    // Demo credentials - Técnico María López
    else if (username === 'mlopez' && password === 'tech123') {
        const token = jwt.sign({ username, role: 'technician' }, JWT_SECRET, { expiresIn: '24h' });
        res.json({
            success: true,
            token,
            user: {
                username: 'mlopez',
                fullName: 'María López',
                email: 'mlopez@vortix.com',
                role: 'technician'
            }
        });
    }
    // Demo credentials - Técnico Roberto Rodríguez
    else if (username === 'rrodriguez' && password === 'tech123') {
        const token = jwt.sign({ username, role: 'technician' }, JWT_SECRET, { expiresIn: '24h' });
        res.json({
            success: true,
            token,
            user: {
                username: 'rrodriguez',
                fullName: 'Roberto Rodríguez',
                email: 'rrodriguez@vortix.com',
                role: 'technician'
            }
        });
    }
    else {
        res.status(401).json({ success: false, message: 'Credenciales inválidas' });
    }
});

server.listen(PORT, () => {
    console.log(`
  ⚡ VORTIX Server Online
  📡 Puerto: ${PORT}
  🌐 WebSocket: Activo
  🔌 Simulador: Generando datos eléctricos...
  `);
});
