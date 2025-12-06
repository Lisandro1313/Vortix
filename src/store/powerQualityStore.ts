import { create } from 'zustand';

// Tipos de eventos de calidad energética
export interface PowerQualityEvent {
  id: string;
  timestamp: Date;
  type: 'voltage_sag' | 'voltage_swell' | 'harmonic_spike' | 'frequency_deviation' | 'phase_unbalance' | 'transient';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  affectedPhases: ('L1' | 'L2' | 'L3')[];
  duration: number; // milliseconds
  magnitude: number;
  resolved: boolean;
}

// Métricas de calidad en tiempo real
export interface PowerQualityMetrics {
  timestamp: Date;
  
  // Voltage quality
  voltageL1: number;
  voltageL2: number;
  voltageL3: number;
  voltageDeviation: number; // % from nominal
  
  // Frequency
  frequency: number;
  frequencyDeviation: number;
  
  // Harmonics
  thdVoltage: number; // Total Harmonic Distortion - voltage
  thdCurrent: number; // Total Harmonic Distortion - current
  harmonics: {
    order: number;
    magnitude: number;
  }[];
  
  // Phase balance
  phaseUnbalance: number; // %
  
  // Power factor
  powerFactor: number;
  
  // Transients count
  transientsLast24h: number;
}

// Predicción de fallas basada en IA
export interface EquipmentFailurePrediction {
  equipmentId: string;
  equipmentName: string;
  failureType: string; // Tipo de fallo predicho
  failureProbability: number; // 0-100%
  estimatedTimeToFailure: number; // hours
  rootCause: string;
  recommendedAction: string;
  criticalityScore: number;
  affectedByEvents: string[]; // IDs of power quality events
}

interface PowerQualityState {
  currentMetrics: PowerQualityMetrics | null;
  events: PowerQualityEvent[];
  predictions: EquipmentFailurePrediction[];
  metricsHistory: PowerQualityMetrics[];
  
  // Actions
  updateMetrics: (metrics: PowerQualityMetrics) => void;
  addEvent: (event: PowerQualityEvent) => void;
  resolveEvent: (eventId: string) => void;
  updatePredictions: (predictions: EquipmentFailurePrediction[]) => void;
}

export const usePowerQualityStore = create<PowerQualityState>((set, _get) => ({
  currentMetrics: null,
  events: [],
  predictions: [],
  metricsHistory: [],
  
  updateMetrics: (metrics) => {
    set(state => ({
      currentMetrics: metrics,
      metricsHistory: [...state.metricsHistory.slice(-100), metrics] // Keep last 100 readings
    }));
    
    // Detect anomalies and generate events
    detectAnomalies(metrics);
  },
  
  addEvent: (event) => {
    set(state => ({
      events: [event, ...state.events].slice(0, 50) // Keep last 50 events
    }));
  },
  
  resolveEvent: (eventId) => {
    set(state => ({
      events: state.events.map(e => 
        e.id === eventId ? { ...e, resolved: true } : e
      )
    }));
  },
  
  updatePredictions: (predictions) => {
    set({ predictions });
  }
}));

// Función para detectar anomalías en tiempo real
function detectAnomalies(metrics: PowerQualityMetrics) {
  const { addEvent } = usePowerQualityStore.getState();
  
  // Detectar voltage sags (caídas)
  const nominalVoltage = 220; // V
  const sagThreshold = 0.9; // 90% del nominal
  
  [
    { phase: 'L1' as const, voltage: metrics.voltageL1 },
    { phase: 'L2' as const, voltage: metrics.voltageL2 },
    { phase: 'L3' as const, voltage: metrics.voltageL3 }
  ].forEach(({ phase, voltage }) => {
    if (voltage < nominalVoltage * sagThreshold) {
      const severity = voltage < nominalVoltage * 0.7 ? 'critical' : 
                      voltage < nominalVoltage * 0.8 ? 'high' : 'medium';
      
      addEvent({
        id: `sag-${Date.now()}-${phase}`,
        timestamp: new Date(),
        type: 'voltage_sag',
        severity,
        description: `Voltage sag detected on ${phase}: ${voltage.toFixed(1)}V (${((voltage/nominalVoltage)*100).toFixed(1)}% nominal)`,
        affectedPhases: [phase],
        duration: 0,
        magnitude: ((nominalVoltage - voltage) / nominalVoltage) * 100,
        resolved: false
      });
    }
  });
  
  // Detectar voltage swells (subidas)
  const swellThreshold = 1.1; // 110% del nominal
  
  [
    { phase: 'L1' as const, voltage: metrics.voltageL1 },
    { phase: 'L2' as const, voltage: metrics.voltageL2 },
    { phase: 'L3' as const, voltage: metrics.voltageL3 }
  ].forEach(({ phase, voltage }) => {
    if (voltage > nominalVoltage * swellThreshold) {
      const severity = voltage > nominalVoltage * 1.2 ? 'critical' : 'high';
      
      addEvent({
        id: `swell-${Date.now()}-${phase}`,
        timestamp: new Date(),
        type: 'voltage_swell',
        severity,
        description: `Voltage swell detected on ${phase}: ${voltage.toFixed(1)}V (${((voltage/nominalVoltage)*100).toFixed(1)}% nominal)`,
        affectedPhases: [phase],
        duration: 0,
        magnitude: ((voltage - nominalVoltage) / nominalVoltage) * 100,
        resolved: false
      });
    }
  });
  
  // Detectar THD crítico
  if (metrics.thdVoltage > 8.0) {
    addEvent({
      id: `thd-v-${Date.now()}`,
      timestamp: new Date(),
      type: 'harmonic_spike',
      severity: metrics.thdVoltage > 12 ? 'critical' : 'high',
      description: `High voltage THD detected: ${metrics.thdVoltage.toFixed(2)}% (limit: 8%)`,
      affectedPhases: ['L1', 'L2', 'L3'],
      duration: 0,
      magnitude: metrics.thdVoltage,
      resolved: false
    });
  }
  
  if (metrics.thdCurrent > 15.0) {
    addEvent({
      id: `thd-c-${Date.now()}`,
      timestamp: new Date(),
      type: 'harmonic_spike',
      severity: metrics.thdCurrent > 20 ? 'critical' : 'high',
      description: `High current THD detected: ${metrics.thdCurrent.toFixed(2)}% (limit: 15%)`,
      affectedPhases: ['L1', 'L2', 'L3'],
      duration: 0,
      magnitude: metrics.thdCurrent,
      resolved: false
    });
  }
  
  // Detectar desviación de frecuencia
  const nominalFrequency = 50; // Hz
  const frequencyTolerance = 0.5; // Hz
  
  if (Math.abs(metrics.frequency - nominalFrequency) > frequencyTolerance) {
    addEvent({
      id: `freq-${Date.now()}`,
      timestamp: new Date(),
      type: 'frequency_deviation',
      severity: Math.abs(metrics.frequency - nominalFrequency) > 1.0 ? 'critical' : 'medium',
      description: `Frequency deviation: ${metrics.frequency.toFixed(3)}Hz (nominal: ${nominalFrequency}Hz)`,
      affectedPhases: ['L1', 'L2', 'L3'],
      duration: 0,
      magnitude: Math.abs(metrics.frequency - nominalFrequency),
      resolved: false
    });
  }
  
  // Detectar desbalance de fases
  if (metrics.phaseUnbalance > 2.0) {
    addEvent({
      id: `unbalance-${Date.now()}`,
      timestamp: new Date(),
      type: 'phase_unbalance',
      severity: metrics.phaseUnbalance > 5.0 ? 'critical' : 'high',
      description: `Phase unbalance detected: ${metrics.phaseUnbalance.toFixed(2)}% (limit: 2%)`,
      affectedPhases: ['L1', 'L2', 'L3'],
      duration: 0,
      magnitude: metrics.phaseUnbalance,
      resolved: false
    });
  }
}

// Simulador de métricas de calidad energética
export function startPowerQualitySimulator() {
  const { updateMetrics, updatePredictions } = usePowerQualityStore.getState();
  
  // Generar métricas cada 5 segundos
  setInterval(() => {
    const now = new Date();
    const hour = now.getHours();
    
    // Voltaje nominal con variaciones realistas
    const baseVoltage = 220;
    const voltageNoise = () => (Math.random() - 0.5) * 4;
    
    // Simular voltage sags ocasionales (más probables en horas pico)
    const sagProbability = hour >= 8 && hour <= 10 || hour >= 18 && hour <= 20 ? 0.05 : 0.01;
    const hasSag = Math.random() < sagProbability;
    const sagMagnitude = hasSag ? -15 - Math.random() * 25 : 0;
    
    // Harmonics más altos con más carga
    const loadFactor = (hour >= 8 && hour <= 18) ? 1.3 : 0.8;
    const thdVoltage = 2.5 + Math.random() * 4.5 * loadFactor;
    const thdCurrent = 8.0 + Math.random() * 8.0 * loadFactor;
    
    // Frecuencia con pequeñas variaciones
    const frequency = 50.0 + (Math.random() - 0.5) * 0.3;
    
    // Desbalance de fases
    const phaseUnbalance = 0.5 + Math.random() * 2.5;
    
    // Power factor
    const powerFactor = 0.85 + Math.random() * 0.13;
    
    // Generar armónicos individuales
    const harmonics = [3, 5, 7, 9, 11, 13].map(order => ({
      order,
      magnitude: (Math.random() * 3.5 * loadFactor) / order // Decrecen con el orden
    }));
    
    const metrics: PowerQualityMetrics = {
      timestamp: now,
      voltageL1: baseVoltage + voltageNoise() + sagMagnitude,
      voltageL2: baseVoltage + voltageNoise() + sagMagnitude * 0.9,
      voltageL3: baseVoltage + voltageNoise() + sagMagnitude * 0.85,
      voltageDeviation: ((sagMagnitude + voltageNoise()) / baseVoltage) * 100,
      frequency,
      frequencyDeviation: frequency - 50.0,
      thdVoltage,
      thdCurrent,
      harmonics,
      phaseUnbalance,
      powerFactor,
      transientsLast24h: Math.floor(Math.random() * 15)
    };
    
    updateMetrics(metrics);
  }, 5000); // Cada 5 segundos
  
  // Generar predicciones de fallas cada 30 segundos
  setInterval(() => {
    const predictions: EquipmentFailurePrediction[] = [
      {
        equipmentId: 'COMP-001',
        equipmentName: 'Compresor Principal',
        failureType: 'Fallo de rodamientos por vibración excesiva',
        failureProbability: 65 + Math.random() * 15,
        estimatedTimeToFailure: 48 + Math.random() * 24,
        rootCause: 'Exposición continua a distorsión armónica >12% THD',
        recommendedAction: 'Instalar filtro armónico pasivo. Inspeccionar rodamientos motor.',
        criticalityScore: 85,
        affectedByEvents: []
      },
      {
        equipmentId: 'TRANS-002',
        equipmentName: 'Transformador T2',
        failureType: 'Sobrecalentamiento de bobinados',
        failureProbability: 45 + Math.random() * 10,
        estimatedTimeToFailure: 72 + Math.random() * 48,
        rootCause: 'Sobrecalentamiento por harmonics de 3er orden (17.2%)',
        recommendedAction: 'Verificar temperatura bobinados. Considerar derating.',
        criticalityScore: 70,
        affectedByEvents: []
      },
      {
        equipmentId: 'MOTOR-015',
        equipmentName: 'Motor Bomba Hidráulica',
        failureType: 'Desgaste asimétrico por desbalance',
        failureProbability: 38 + Math.random() * 8,
        estimatedTimeToFailure: 120 + Math.random() * 72,
        rootCause: 'Desbalance de fases promedio 3.8% últimas 48h',
        recommendedAction: 'Balancear cargas entre fases. Revisar conexiones.',
        criticalityScore: 55,
        affectedByEvents: []
      }
    ];
    
    updatePredictions(predictions);
  }, 30000); // Cada 30 segundos
}
