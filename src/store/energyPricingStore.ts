import { create } from 'zustand';

export interface EnergyPrice {
  timestamp: Date;
  price: number; // $/kWh
  demand: 'low' | 'medium' | 'high' | 'critical';
  gridLoad: number; // Porcentaje de carga de la red
  renewablePercentage: number; // % de energía renovable disponible
}

export interface DemandResponseEvent {
  id: string;
  type: 'peak_shaving' | 'load_shifting' | 'emergency_reduction';
  severity: 'low' | 'medium' | 'high' | 'critical';
  startTime: Date;
  endTime: Date;
  targetReduction: number; // kW a reducir
  incentive: number; // $ que ganan por participar
  status: 'pending' | 'active' | 'completed' | 'cancelled';
  actualReduction?: number;
}

export interface OptimizationSuggestion {
  id: string;
  machineId: number;
  machineName: string;
  action: 'shutdown' | 'reduce' | 'shift' | 'maintain';
  reason: string;
  savingsPerHour: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  implementedAt?: Date;
}

interface EnergyPricingState {
  currentPrice: number;
  priceHistory: EnergyPrice[];
  priceForecast: EnergyPrice[]; // Próximas 24 horas
  demandResponseEvents: DemandResponseEvent[];
  optimizationSuggestions: OptimizationSuggestion[];
  totalSavingsToday: number;
  totalIncentivesEarned: number;
  
  // Métodos
  updateCurrentPrice: (price: EnergyPrice) => void;
  addDemandResponseEvent: (event: DemandResponseEvent) => void;
  generateOptimizationSuggestions: (currentConsumption: number) => void;
  implementSuggestion: (suggestionId: string) => void;
  calculatePotentialSavings: () => number;
}

// Simulador de precios de energía basado en hora del día
const generatePriceForecast = (): EnergyPrice[] => {
  const forecast: EnergyPrice[] = [];
  const now = new Date();
  
  for (let i = 0; i < 24; i++) {
    const hour = (now.getHours() + i) % 24;
    const timestamp = new Date(now.getTime() + i * 3600000);
    
    // Precios más altos en horas pico (18:00-22:00)
    let basePrice = 0.12; // $/kWh base
    let demand: EnergyPrice['demand'] = 'low';
    let gridLoad = 40;
    let renewablePercentage = 60;
    
    if (hour >= 6 && hour < 9) {
      // Pico mañana
      basePrice = 0.22;
      demand = 'high';
      gridLoad = 85;
      renewablePercentage = 35;
    } else if (hour >= 18 && hour < 22) {
      // Pico noche (MÁS CARO)
      basePrice = 0.28;
      demand = 'critical';
      gridLoad = 95;
      renewablePercentage = 25;
    } else if (hour >= 12 && hour < 16) {
      // Mediodía - más solar
      basePrice = 0.08;
      demand = 'low';
      gridLoad = 50;
      renewablePercentage = 80;
    } else if (hour >= 22 || hour < 6) {
      // Madrugada - MÁS BARATO
      basePrice = 0.06;
      demand = 'low';
      gridLoad = 30;
      renewablePercentage = 70;
    } else {
      basePrice = 0.15;
      demand = 'medium';
      gridLoad = 65;
      renewablePercentage = 50;
    }
    
    // Añadir variabilidad
    const variation = (Math.random() - 0.5) * 0.02;
    
    forecast.push({
      timestamp,
      price: Number((basePrice + variation).toFixed(4)),
      demand,
      gridLoad: Math.min(100, Math.max(0, gridLoad + (Math.random() - 0.5) * 10)),
      renewablePercentage: Math.min(100, Math.max(0, renewablePercentage + (Math.random() - 0.5) * 15))
    });
  }
  
  return forecast;
};

export const useEnergyPricingStore = create<EnergyPricingState>((set, get) => ({
  currentPrice: 0.12,
  priceHistory: [],
  priceForecast: generatePriceForecast(),
  demandResponseEvents: [],
  optimizationSuggestions: [],
  totalSavingsToday: 0,
  totalIncentivesEarned: 0,
  
  updateCurrentPrice: (price) => {
    set((state) => ({
      currentPrice: price.price,
      priceHistory: [...state.priceHistory.slice(-100), price],
      priceForecast: generatePriceForecast() // Regenerar forecast
    }));
  },
  
  addDemandResponseEvent: (event) => {
    set((state) => ({
      demandResponseEvents: [...state.demandResponseEvents, event]
    }));
  },
  
  generateOptimizationSuggestions: (currentConsumption) => {
    const { priceForecast, currentPrice } = get();
    const suggestions: OptimizationSuggestion[] = [];
    
    // Encontrar próxima hora pico
    const nextPeakHour = priceForecast.find(f => f.demand === 'critical' || f.demand === 'high');
    
    if (nextPeakHour && nextPeakHour.price > currentPrice * 1.5) {
      // Sugerir reducción de carga
      suggestions.push({
        id: `opt-${Date.now()}-1`,
        machineId: 1,
        machineName: 'Motor A1',
        action: 'reduce',
        reason: `Precio subirá a $${nextPeakHour.price}/kWh en ${Math.floor((nextPeakHour.timestamp.getTime() - Date.now()) / 3600000)}h`,
        savingsPerHour: (nextPeakHour.price - currentPrice) * 15, // Asumiendo 15kW
        priority: 'high'
      });
      
      suggestions.push({
        id: `opt-${Date.now()}-2`,
        machineId: 5,
        machineName: 'Enfriador E4',
        action: 'shift',
        reason: 'Diferir operación a madrugada (ahorro 70%)',
        savingsPerHour: currentPrice * 0.7 * 12,
        priority: 'medium'
      });
    }
    
    // Si hay mucha carga en la red, sugerir apagado temporal
    if (priceForecast[0].gridLoad > 90) {
      suggestions.push({
        id: `opt-${Date.now()}-3`,
        machineId: 8,
        machineName: 'Soldadora H3',
        action: 'shutdown',
        reason: 'Red sobrecargada - Evitar penalizaciones',
        savingsPerHour: currentPrice * 8 * 1.5, // Penalización 1.5x
        priority: 'critical'
      });
    }
    
    set({ optimizationSuggestions: suggestions });
  },
  
  implementSuggestion: (suggestionId) => {
    set((state) => ({
      optimizationSuggestions: state.optimizationSuggestions.map(s =>
        s.id === suggestionId ? { ...s, implementedAt: new Date() } : s
      ),
      totalSavingsToday: state.totalSavingsToday + 
        (state.optimizationSuggestions.find(s => s.id === suggestionId)?.savingsPerHour || 0)
    }));
  },
  
  calculatePotentialSavings: () => {
    const { optimizationSuggestions } = get();
    return optimizationSuggestions
      .filter(s => !s.implementedAt)
      .reduce((total, s) => total + s.savingsPerHour, 0);
  }
}));

// Simulador que actualiza precios cada minuto
export const startEnergyPriceSimulator = () => {
  const store = useEnergyPricingStore.getState();
  
  setInterval(() => {
    const forecast = store.priceForecast;
    if (forecast.length > 0) {
      store.updateCurrentPrice(forecast[0]);
    }
  }, 60000); // Cada minuto
  
  // Generar eventos de Demand Response aleatorios
  setInterval(() => {
    if (Math.random() > 0.7) { // 30% probabilidad cada 5 min
      const event: DemandResponseEvent = {
        id: `dr-${Date.now()}`,
        type: Math.random() > 0.5 ? 'peak_shaving' : 'load_shifting',
        severity: Math.random() > 0.7 ? 'high' : 'medium',
        startTime: new Date(Date.now() + 3600000), // En 1 hora
        endTime: new Date(Date.now() + 7200000), // Duración 1 hora
        targetReduction: 50 + Math.random() * 100, // 50-150 kW
        incentive: 100 + Math.random() * 400, // $100-$500
        status: 'pending'
      };
      store.addDemandResponseEvent(event);
    }
  }, 300000); // Cada 5 minutos
};
