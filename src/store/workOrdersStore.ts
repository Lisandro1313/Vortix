import { create } from 'zustand';

export interface WorkOrder {
  id: string;
  predictionId: string;
  machineId: number;
  machineName: string;
  failureType: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  probability: number;
  rootCause: string;
  recommendedActions: string[];
  estimatedDowntime: number;
  estimatedCost: number;
  assignedTo: string; // technician username
  assignedToName: string; // technician full name
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  dueDate: Date;
  notes: string;
  partsUsed: string[];
  actualDowntime?: number;
  actualCost?: number;
}

interface WorkOrdersState {
  workOrders: WorkOrder[];
  addWorkOrder: (order: Omit<WorkOrder, 'id' | 'createdAt' | 'status' | 'notes' | 'partsUsed'>) => string;
  updateWorkOrderStatus: (id: string, status: WorkOrder['status'], notes?: string) => void;
  assignWorkOrder: (id: string, technicianUsername: string, technicianName: string) => void;
  addNotes: (id: string, notes: string) => void;
  addPartsUsed: (id: string, parts: string[]) => void;
  completeWorkOrder: (id: string, actualDowntime: number, actualCost: number, notes: string) => void;
  getWorkOrdersByTechnician: (username: string) => WorkOrder[];
  getWorkOrdersByStatus: (status: WorkOrder['status']) => WorkOrder[];
  cancelWorkOrder: (id: string, reason: string) => void;
}

export const useWorkOrdersStore = create<WorkOrdersState>((set, get) => ({
  workOrders: [
    // Demo work orders
    {
      id: 'WO-001',
      predictionId: 'PRED-MTR-003',
      machineId: 3,
      machineName: 'Motor Bomba Principal',
      failureType: 'Sobrecalentamiento de Rodamientos',
      priority: 'critical',
      probability: 87.5,
      rootCause: 'Vibración excesiva detectada por 48 horas. Temperatura del rodamiento 15°C sobre límite normal.',
      recommendedActions: [
        'Reemplazar rodamientos delanteros y traseros',
        'Verificar alineación del eje',
        'Lubricar con grasa de alta temperatura'
      ],
      estimatedDowntime: 8,
      estimatedCost: 125000,
      assignedTo: 'jgarcia',
      assignedToName: 'Juan García',
      status: 'in-progress',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      startedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      notes: 'Rodamientos ya ordenados. Llegada estimada mañana 8:00 AM.',
      partsUsed: ['Rodamiento SKF 6308', 'Grasa Shell Alvania EP2']
    },
    {
      id: 'WO-002',
      predictionId: 'PRED-COMP-007',
      machineId: 7,
      machineName: 'Compresor Industrial C2',
      failureType: 'Fuga de Refrigerante',
      priority: 'high',
      probability: 72.3,
      rootCause: 'Pérdida gradual de presión en circuito. Sensor detecta caída de 15% en últimas 72 horas.',
      recommendedActions: [
        'Inspección visual de mangueras y conexiones',
        'Test de fugas con detector electrónico',
        'Reemplazo de manguera principal si es necesario',
        'Recarga de refrigerante R-410A'
      ],
      estimatedDowntime: 6,
      estimatedCost: 85000,
      assignedTo: 'mlopez',
      assignedToName: 'María López',
      status: 'pending',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      notes: '',
      partsUsed: []
    },
    {
      id: 'WO-003',
      predictionId: 'PRED-HORNO-012',
      machineId: 12,
      machineName: 'Horno Industrial H3',
      failureType: 'Degradación de Resistencias',
      priority: 'medium',
      probability: 58.9,
      rootCause: 'Fluctuación de temperatura ±12°C. Consumo eléctrico aumentó 8% sin cambio en producción.',
      recommendedActions: [
        'Medición de resistencia eléctrica de cada elemento',
        'Reemplazo de resistencias con lectura fuera de rango',
        'Verificación de termostato',
        'Calibración de sensores de temperatura'
      ],
      estimatedDowntime: 12,
      estimatedCost: 215000,
      assignedTo: 'jgarcia',
      assignedToName: 'Juan García',
      status: 'pending',
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      notes: '',
      partsUsed: []
    },
    {
      id: 'WO-004',
      predictionId: 'PRED-MTR-001',
      machineId: 1,
      machineName: 'Motor Principal Línea A',
      failureType: 'Desbalance de Corriente',
      priority: 'high',
      probability: 81.2,
      rootCause: 'Corriente en fase B es 18% superior a fases A y C. THD aumentó a 12.5% (límite 8%).',
      recommendedActions: [
        'Inspección de conexiones de fase B',
        'Verificar integridad de cables de alimentación',
        'Test de aislamiento de bobinados',
        'Medición de inductancia por fase'
      ],
      estimatedDowntime: 4,
      estimatedCost: 95000,
      assignedTo: 'rrodriguez',
      assignedToName: 'Roberto Rodríguez',
      status: 'completed',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      startedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      notes: 'Conexión floja en terminal B2. Reapretado según torque especificado. THD bajó a 5.2%. Problema resuelto.',
      partsUsed: ['Terminal de cobre 50mm²'],
      actualDowntime: 3,
      actualCost: 45000
    }
  ],

  addWorkOrder: (orderData) => {
    const id = `WO-${String(get().workOrders.length + 1).padStart(3, '0')}`;
    const newOrder: WorkOrder = {
      ...orderData,
      id,
      status: 'pending',
      createdAt: new Date(),
      notes: '',
      partsUsed: []
    };
    
    set((state) => ({
      workOrders: [...state.workOrders, newOrder]
    }));
    
    return id;
  },

  updateWorkOrderStatus: (id, status, notes) => {
    set((state) => ({
      workOrders: state.workOrders.map(order => {
        if (order.id === id) {
          const updates: Partial<WorkOrder> = { status };
          
          if (status === 'in-progress' && !order.startedAt) {
            updates.startedAt = new Date();
          }
          
          if (notes) {
            updates.notes = order.notes ? `${order.notes}\n---\n${notes}` : notes;
          }
          
          return { ...order, ...updates };
        }
        return order;
      })
    }));
  },

  assignWorkOrder: (id, technicianUsername, technicianName) => {
    set((state) => ({
      workOrders: state.workOrders.map(order =>
        order.id === id
          ? { ...order, assignedTo: technicianUsername, assignedToName: technicianName }
          : order
      )
    }));
  },

  addNotes: (id, notes) => {
    set((state) => ({
      workOrders: state.workOrders.map(order =>
        order.id === id
          ? { ...order, notes: order.notes ? `${order.notes}\n---\n${notes}` : notes }
          : order
      )
    }));
  },

  addPartsUsed: (id, parts) => {
    set((state) => ({
      workOrders: state.workOrders.map(order =>
        order.id === id
          ? { ...order, partsUsed: [...order.partsUsed, ...parts] }
          : order
      )
    }));
  },

  completeWorkOrder: (id, actualDowntime, actualCost, notes) => {
    set((state) => ({
      workOrders: state.workOrders.map(order =>
        order.id === id
          ? {
              ...order,
              status: 'completed',
              completedAt: new Date(),
              actualDowntime,
              actualCost,
              notes: order.notes ? `${order.notes}\n---\n${notes}` : notes
            }
          : order
      )
    }));
  },

  getWorkOrdersByTechnician: (username) => {
    return get().workOrders.filter(order => order.assignedTo === username);
  },

  getWorkOrdersByStatus: (status) => {
    return get().workOrders.filter(order => order.status === status);
  },

  cancelWorkOrder: (id, reason) => {
    set((state) => ({
      workOrders: state.workOrders.map(order =>
        order.id === id
          ? {
              ...order,
              status: 'cancelled',
              notes: order.notes ? `${order.notes}\n---\nCANCELADO: ${reason}` : `CANCELADO: ${reason}`
            }
          : order
      )
    }));
  }
}));
