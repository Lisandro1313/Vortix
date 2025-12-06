export interface ElectricalReading {
  machineId: number
  machineName: string
  voltage: number
  current: number
  power: number
  powerFactor: number
  temperature: number
  frequency: number
  timestamp: string
  status: 'normal' | 'warning' | 'critical'
  alerts: Alert[]
}

export interface Alert {
  type: string
  severity: 'info' | 'warning' | 'critical'
  message: string
}

export interface User {
  username: string
  fullName: string
  email: string
  role: 'admin' | 'tecnico' | 'supervisor' | 'gerencia'
}

export interface Machine {
  id: number
  name: string
  type: string
  location: string
  voltage_nominal: number
  current_nominal: number
  power_nominal: number
  status: string
}
