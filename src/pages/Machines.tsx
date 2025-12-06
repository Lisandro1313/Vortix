import { useDataStore } from '../store/dataStore'
import { Search, Filter, TrendingUp, TrendingDown, Activity } from 'lucide-react'
import { useState, useMemo } from 'react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'

export default function Machines() {
  const { readings } = useDataStore()
  const [search, setSearch] = useState('')
  const [selectedMachine, setSelectedMachine] = useState<number | null>(null)

  const filteredMachines = useMemo(() => {
    if (!search) return readings
    return readings.filter(r =>
      r.machine_name?.toLowerCase().includes(search.toLowerCase())
    )
  }, [readings, search])

  const selectedReading = useMemo(() => {
    return readings.find(r => r.machineId === selectedMachine)
  }, [readings, selectedMachine])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Gestión de Máquinas</h2>
        <p className="text-gray-400">Monitoreo detallado de equipos industriales</p>
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Buscar máquina..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10 w-full"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Machines List */}
        <div className="lg:col-span-1 space-y-3">
          {filteredMachines.map((reading) => (
            <MachineListItem
              key={reading.machineId}
              reading={reading}
              isSelected={selectedMachine === reading.machineId}
              onClick={() => setSelectedMachine(reading.machineId)}
            />
          ))}
        </div>

        {/* Machine Detail */}
        <div className="lg:col-span-2">
          {selectedReading ? (
            <MachineDetail reading={selectedReading} />
          ) : (
            <div className="card h-full flex items-center justify-center">
              <div className="text-center text-gray-400">
                <Activity className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Selecciona una máquina para ver los detalles</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function MachineListItem({ reading, isSelected, onClick }: any) {
  const statusConfig = {
    normal: { bg: 'bg-vortix-success/10', border: 'border-vortix-success/30', dot: 'bg-vortix-success' },
    warning: { bg: 'bg-vortix-warning/10', border: 'border-vortix-warning/30', dot: 'bg-vortix-warning' },
    critical: { bg: 'bg-vortix-critical/10', border: 'border-vortix-critical/30', dot: 'bg-vortix-critical animate-pulse' },
  }

  const config = statusConfig[reading.status]

  return (
    <div
      onClick={onClick}
      className={`${config.bg} border ${config.border} rounded-lg p-4 cursor-pointer transition-all hover:scale-105 ${
        isSelected ? 'ring-2 ring-vortix-primary' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-white text-sm">{reading.machine_name}</h3>
        <div className={`w-2 h-2 rounded-full ${config.dot}`}></div>
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <div className="text-gray-400">Potencia</div>
          <div className="text-white font-semibold">{(reading.power / 1000).toFixed(1)} kW</div>
        </div>
        <div>
          <div className="text-gray-400">Temp</div>
          <div className={`font-semibold ${reading.temperature > 70 ? 'text-vortix-warning' : 'text-white'}`}>
            {reading.temperature.toFixed(1)}°C
          </div>
        </div>
      </div>
    </div>
  )
}

function MachineDetail({ reading }: any) {
  // Generar datos históricos simulados para los gráficos
  const historicalData = useMemo(() => {
    const data = []
    const now = Date.now()
    for (let i = 20; i >= 0; i--) {
      const variance = (Math.random() - 0.5) * 0.1
      data.push({
        time: new Date(now - i * 60000).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        power: reading.power * (1 + variance),
        temperature: reading.temperature * (1 + variance * 0.5),
        current: reading.current * (1 + variance),
        voltage: reading.voltage * (1 + variance * 0.3),
      })
    }
    return data
  }, [reading])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">{reading.machine_name}</h2>
            <div className="flex items-center space-x-4 text-sm text-gray-400">
              <span>ID: {reading.machineId}</span>
              <span>•</span>
              <span>Actualizado: {new Date(reading.timestamp).toLocaleTimeString('es-ES')}</span>
            </div>
          </div>
          <span className={`badge badge-${reading.status === 'normal' ? 'success' : reading.status === 'warning' ? 'warning' : 'critical'}`}>
            {reading.status === 'normal' ? 'NORMAL' : reading.status === 'warning' ? 'ADVERTENCIA' : 'CRÍTICO'}
          </span>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricBox
            label="Voltaje"
            value={`${reading.voltage.toFixed(1)} V`}
            trend="+2.3%"
            trendUp={true}
          />
          <MetricBox
            label="Corriente"
            value={`${reading.current.toFixed(1)} A`}
            trend="-1.5%"
            trendUp={false}
          />
          <MetricBox
            label="Potencia"
            value={`${(reading.power / 1000).toFixed(1)} kW`}
            trend="+5.2%"
            trendUp={true}
          />
          <MetricBox
            label="Temperatura"
            value={`${reading.temperature.toFixed(1)}°C`}
            trend="+3.8%"
            trendUp={true}
            warning={reading.temperature > 70}
          />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Power Chart */}
        <div className="card">
          <div className="card-header">
            <span>Consumo de Potencia (kW)</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="time" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
              <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0A0E27',
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }}
              />
              <Line
                type="monotone"
                dataKey="power"
                stroke="#0066FF"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Temperature Chart */}
        <div className="card">
          <div className="card-header">
            <span>Temperatura (°C)</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="time" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
              <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0A0E27',
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }}
              />
              <Line
                type="monotone"
                dataKey="temperature"
                stroke="#FFB800"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Additional Info */}
      <div className="card">
        <div className="card-header">
          <span>Parámetros Eléctricos</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          <ParamBox label="Factor de Potencia" value={reading.power_factor?.toFixed(3) || '0.000'} unit="" />
          <ParamBox label="Frecuencia" value={reading.frequency?.toFixed(2) || '60.00'} unit="Hz" />
          <ParamBox label="Energía (estimado)" value={(reading.power * 24 / 1000).toFixed(1)} unit="kWh/día" />
        </div>
      </div>

      {/* Alerts */}
      {reading.alerts && reading.alerts.length > 0 && (
        <div className="card bg-vortix-warning/10 border-vortix-warning/30">
          <div className="card-header">
            <span className="text-vortix-warning">Alertas Activas</span>
          </div>
          <div className="space-y-2">
            {reading.alerts.map((alert: any, i: number) => (
              <div key={i} className="flex items-center space-x-3 text-sm">
                <div className={`w-2 h-2 rounded-full ${
                  alert.severity === 'critical' ? 'bg-vortix-critical animate-pulse' :
                  alert.severity === 'warning' ? 'bg-vortix-warning' : 'bg-vortix-primary'
                }`}></div>
                <span className="text-white">{alert.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function MetricBox({ label, value, trend, trendUp, warning }: any) {
  return (
    <div className={`p-4 rounded-lg ${warning ? 'bg-vortix-warning/20 border border-vortix-warning/30' : 'bg-gray-900/50'}`}>
      <div className="text-sm text-gray-400 mb-1">{label}</div>
      <div className={`text-2xl font-bold mb-1 ${warning ? 'text-vortix-warning' : 'text-white'}`}>
        {value}
      </div>
      <div className={`flex items-center text-xs ${trendUp ? 'text-vortix-success' : 'text-vortix-danger'}`}>
        {trendUp ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
        {trend}
      </div>
    </div>
  )
}

function ParamBox({ label, value, unit }: any) {
  return (
    <div>
      <div className="text-sm text-gray-400 mb-2">{label}</div>
      <div className="text-xl font-bold text-white">
        {value} <span className="text-sm font-normal text-gray-400">{unit}</span>
      </div>
    </div>
  )
}
