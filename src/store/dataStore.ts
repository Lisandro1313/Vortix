import { create } from 'zustand'
import { io, Socket } from 'socket.io-client'
import toast from 'react-hot-toast'

export interface ElectricalReading {
  machineId: number
  machine_name: string
  voltage: number
  current: number
  power: number
  power_factor: number
  temperature: number
  frequency: number
  timestamp: string
  status: 'normal' | 'warning' | 'critical'
  alerts: Array<{
    type: string
    severity: string
    message: string
  }>
}

interface DataState {
  readings: ElectricalReading[]
  alerts: any[]
  socket: Socket | null
  isConnected: boolean
  connect: () => void
  disconnect: () => void
}

export const useDataStore = create<DataState>((set, get) => ({
  readings: [],
  alerts: [],
  socket: null,
  isConnected: false,

  connect: () => {
    const socket = io('http://localhost:3001')

    socket.on('connect', () => {
      console.log('✅ Conectado al servidor VORTIX')
      set({ isConnected: true })
      toast.success('Conectado al sistema de monitoreo', {
        icon: '⚡',
        duration: 3000,
      })
    })

    socket.on('disconnect', () => {
      console.log('❌ Desconectado del servidor')
      set({ isConnected: false })
      toast.error('Desconectado del servidor')
    })

    socket.on('electrical-data', (data: ElectricalReading[]) => {
      set({ readings: data })
    })

    socket.on('alert', (alert: any) => {
      set((state) => ({
        // Solo mantener las últimas 3 alertas en el historial
        alerts: [alert, ...state.alerts].slice(0, 3),
      }))
      
      // Limitar notificaciones: máximo 3 simultáneas
      const activeToasts = document.querySelectorAll('[role="status"]');
      if (activeToasts.length >= 3) {
        return; // No mostrar más notificaciones si ya hay 3
      }
      
      // Notificación visual según severidad
      if (alert.severity === 'critical') {
        toast.error(`🚨 ${alert.message}`, {
          duration: 6000,
          style: {
            background: 'linear-gradient(135deg, #FF3366 0%, #FF0000 100%)',
            color: '#fff',
            fontWeight: 'bold',
          },
        })
      } else if (alert.severity === 'warning') {
        toast(`⚠️ ${alert.message}`, {
          duration: 4000,
          style: {
            background: 'linear-gradient(135deg, #FFB800 0%, #FF8C00 100%)',
            color: '#fff',
          },
        })
      }
    })

    set({ socket })
  },

  disconnect: () => {
    const { socket } = get()
    if (socket) {
      socket.disconnect()
      set({ socket: null, isConnected: false })
    }
  },
}))

