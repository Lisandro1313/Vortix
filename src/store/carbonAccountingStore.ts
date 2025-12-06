import { create } from 'zustand';

// Emission factors (kg CO2e per unit) - Updated 2025 standards
export const EMISSION_FACTORS = {
  // Scope 1 - Direct emissions
  naturalGas: 2.03, // kg CO2e per m³
  diesel: 2.68, // kg CO2e per liter
  gasoline: 2.31, // kg CO2e per liter
  propane: 1.51, // kg CO2e per kg
  
  // Scope 2 - Electricity (grid average)
  electricity: 0.475, // kg CO2e per kWh (EU average 2025)
  electricityRenewable: 0.015, // kg CO2e per kWh (renewable)
  
  // Scope 3 - Value chain
  freight: 0.062, // kg CO2e per ton-km
  businessTravel: 0.255, // kg CO2e per km
  wasteDisposal: 0.021, // kg CO2e per kg waste
  waterConsumption: 0.344, // kg CO2e per m³
};

export interface EmissionSource {
  id: string;
  name: string;
  category: 'scope1' | 'scope2' | 'scope3';
  type: string;
  consumption: number; // Units consumed
  unit: string;
  emissionFactor: number;
  totalEmissions: number; // kg CO2e
  timestamp: Date;
  machineId?: string;
}

export interface CarbonBudget {
  year: number;
  totalBudget: number; // tons CO2e
  scope1Budget: number;
  scope2Budget: number;
  scope3Budget: number;
  currentScope1: number;
  currentScope2: number;
  currentScope3: number;
}

export interface EmissionReduction {
  id: string;
  title: string;
  description: string;
  potentialReduction: number; // tons CO2e per year
  investmentRequired: number; // USD
  paybackPeriod: number; // months
  priority: 'critical' | 'high' | 'medium' | 'low';
  implemented: boolean;
}

export interface ComplianceReport {
  id: string;
  framework: 'CSRD' | 'GRI' | 'SASB' | 'TCFD' | 'CDP';
  period: string;
  status: 'draft' | 'pending_review' | 'approved' | 'submitted';
  totalEmissions: number;
  lastUpdated: Date;
  dueDate: Date;
}

interface CarbonAccountingState {
  emissionSources: EmissionSource[];
  carbonBudget: CarbonBudget | null;
  reductionOpportunities: EmissionReduction[];
  complianceReports: ComplianceReport[];
  totalEmissions: {
    scope1: number;
    scope2: number;
    scope3: number;
    total: number;
  };
  
  // Actions
  addEmissionSource: (source: EmissionSource) => void;
  updateCarbonBudget: (budget: CarbonBudget) => void;
  addReductionOpportunity: (opportunity: EmissionReduction) => void;
  implementReduction: (id: string) => void;
  generateComplianceReport: (framework: ComplianceReport['framework']) => void;
  calculateTotalEmissions: () => void;
}

export const useCarbonAccountingStore = create<CarbonAccountingState>((set, get) => ({
  emissionSources: [],
  carbonBudget: null,
  reductionOpportunities: [],
  complianceReports: [],
  totalEmissions: {
    scope1: 0,
    scope2: 0,
    scope3: 0,
    total: 0
  },
  
  addEmissionSource: (source) => {
    set(state => ({
      emissionSources: [...state.emissionSources, source]
    }));
    get().calculateTotalEmissions();
  },
  
  updateCarbonBudget: (budget) => {
    set({ carbonBudget: budget });
  },
  
  addReductionOpportunity: (opportunity) => {
    set(state => ({
      reductionOpportunities: [...state.reductionOpportunities, opportunity]
    }));
  },
  
  implementReduction: (id) => {
    set(state => ({
      reductionOpportunities: state.reductionOpportunities.map(r =>
        r.id === id ? { ...r, implemented: true } : r
      )
    }));
  },
  
  generateComplianceReport: (framework) => {
    const { totalEmissions } = get();
    const now = new Date();
    const dueDate = new Date(now.getFullYear(), 11, 31); // End of year
    
    const report: ComplianceReport = {
      id: `${framework}-${Date.now()}`,
      framework,
      period: `${now.getFullYear()}`,
      status: 'draft',
      totalEmissions: totalEmissions.total / 1000, // Convert to tons
      lastUpdated: now,
      dueDate
    };
    
    set(state => ({
      complianceReports: [...state.complianceReports, report]
    }));
  },
  
  calculateTotalEmissions: () => {
    const { emissionSources } = get();
    
    const scope1 = emissionSources
      .filter(s => s.category === 'scope1')
      .reduce((sum, s) => sum + s.totalEmissions, 0);
    
    const scope2 = emissionSources
      .filter(s => s.category === 'scope2')
      .reduce((sum, s) => sum + s.totalEmissions, 0);
    
    const scope3 = emissionSources
      .filter(s => s.category === 'scope3')
      .reduce((sum, s) => sum + s.totalEmissions, 0);
    
    set({
      totalEmissions: {
        scope1,
        scope2,
        scope3,
        total: scope1 + scope2 + scope3
      }
    });
  }
}));

// Simulador de emisiones de carbono
export function startCarbonAccountingSimulator() {
  const { addEmissionSource, updateCarbonBudget, addReductionOpportunity } = useCarbonAccountingStore.getState();
  
  // Set carbon budget for current year
  const currentYear = new Date().getFullYear();
  updateCarbonBudget({
    year: currentYear,
    totalBudget: 5000, // tons CO2e
    scope1Budget: 1500,
    scope2Budget: 2500,
    scope3Budget: 1000,
    currentScope1: 0,
    currentScope2: 0,
    currentScope3: 0
  });
  
  // Generate initial reduction opportunities
  const opportunities: EmissionReduction[] = [
    {
      id: 'red-001',
      title: 'Cambiar a Energía Renovable',
      description: 'Contrato PPA (Power Purchase Agreement) con parque solar. Reducción del 85% en Scope 2.',
      potentialReduction: 425.5,
      investmentRequired: 150000,
      paybackPeriod: 36,
      priority: 'critical',
      implemented: false
    },
    {
      id: 'red-002',
      title: 'Optimizar Calderas a Gas Natural',
      description: 'Upgrade a calderas de condensación de alta eficiencia (98% vs 85% actual).',
      potentialReduction: 127.3,
      investmentRequired: 85000,
      paybackPeriod: 24,
      priority: 'high',
      implemented: false
    },
    {
      id: 'red-003',
      title: 'Programa de Transporte Sostenible',
      description: 'Flota eléctrica para logística local. Reducción Scope 3 de transporte.',
      potentialReduction: 45.8,
      investmentRequired: 220000,
      paybackPeriod: 48,
      priority: 'medium',
      implemented: false
    },
    {
      id: 'red-004',
      title: 'Sistema de Recuperación de Calor',
      description: 'Recuperar calor residual de compresores para precalentar agua de proceso.',
      potentialReduction: 68.2,
      investmentRequired: 45000,
      paybackPeriod: 18,
      priority: 'high',
      implemented: false
    }
  ];
  
  opportunities.forEach(opp => addReductionOpportunity(opp));
  
  // Simulate emission sources every 30 seconds
  setInterval(() => {
    const now = new Date();
    const hour = now.getHours();
    
    // Scope 1 - Natural gas consumption (higher during production hours)
    const isProductionHours = hour >= 6 && hour <= 22;
    const gasConsumption = isProductionHours ? 120 + Math.random() * 80 : 40 + Math.random() * 30; // m³/hour
    
    addEmissionSource({
      id: `scope1-gas-${Date.now()}`,
      name: 'Calderas Gas Natural',
      category: 'scope1',
      type: 'naturalGas',
      consumption: gasConsumption,
      unit: 'm³',
      emissionFactor: EMISSION_FACTORS.naturalGas,
      totalEmissions: gasConsumption * EMISSION_FACTORS.naturalGas,
      timestamp: now
    });
    
    // Scope 2 - Electricity consumption from grid
    const electricityConsumption = isProductionHours ? 850 + Math.random() * 250 : 320 + Math.random() * 180; // kWh
    
    addEmissionSource({
      id: `scope2-elec-${Date.now()}`,
      name: 'Consumo Eléctrico Red',
      category: 'scope2',
      type: 'electricity',
      consumption: electricityConsumption,
      unit: 'kWh',
      emissionFactor: EMISSION_FACTORS.electricity,
      totalEmissions: electricityConsumption * EMISSION_FACTORS.electricity,
      timestamp: now
    });
    
    // Scope 3 - Freight transport (occasional)
    if (Math.random() > 0.7) {
      const freightTonKm = 500 + Math.random() * 1500; // ton-km
      
      addEmissionSource({
        id: `scope3-freight-${Date.now()}`,
        name: 'Transporte de Carga',
        category: 'scope3',
        type: 'freight',
        consumption: freightTonKm,
        unit: 'ton-km',
        emissionFactor: EMISSION_FACTORS.freight,
        totalEmissions: freightTonKm * EMISSION_FACTORS.freight,
        timestamp: now
      });
    }
    
    // Update carbon budget current values
    const state = useCarbonAccountingStore.getState();
    if (state.carbonBudget) {
      updateCarbonBudget({
        ...state.carbonBudget,
        currentScope1: state.totalEmissions.scope1 / 1000, // Convert kg to tons
        currentScope2: state.totalEmissions.scope2 / 1000,
        currentScope3: state.totalEmissions.scope3 / 1000
      });
    }
  }, 30000); // Every 30 seconds
  
  // Keep only last 100 emission sources in memory
  setInterval(() => {
    const state = useCarbonAccountingStore.getState();
    if (state.emissionSources.length > 100) {
      const recent = state.emissionSources.slice(-100);
      useCarbonAccountingStore.setState({ emissionSources: recent });
    }
  }, 60000); // Every minute
}
