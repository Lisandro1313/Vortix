import { useDataStore } from '../store/dataStore'
import { Search, Filter, AlertTriangle, CheckCircle, Clock } from 'lucide-react'
import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function Alerts() {
  const { alerts } = useDataStore()
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all')
  const [search, setSearch] = useState('')

  const filteredAlerts = useMemo(() => {
    let filtered = alerts

    // Filtrar por severidad
    if (filter !== 'all') {
      filtered = filtered.filter(alert => 
        alert.alerts?.some((a: any) => a.severity === filter)
      )
    }

    // Filtrar por búsqueda
    if (search) {
      filtered = filtered.filter(alert =>
        alert.machine_name?.toLowerCase().includes(search.toLowerCase()) ||
        alert.alerts?.some((a: any) => 
          a.message.toLowerCase().includes(search.toLowerCase())
        )
      )
    }

    return filtered
  }, [alerts, filter, search])

  const stats = useMemo(() => {
    const critical = alerts.filter(a => a.alerts?.some((al: any) => al.severity === 'critical')).length
    const warning = alerts.filter(a => a.alerts?.some((al: any) => al.severity === 'warning')).length
    const info = alerts.filter(a => a.alerts?.some((al: any) => al.severity === 'info')).length
    
    return { critical, warning, info, total: alerts.length }
  }, [alerts])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Sistema de Alertas</h2>
        <p className="text-gray-400">Monitoreo y gestión de eventos críticos</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Alertas"
          value={stats.total}
          icon={<Clock className="w-5 h-5" />}
          color="primary"
        />
        <StatCard
          title="Críticas"
          value={stats.critical}
          icon={<AlertTriangle className="w-5 h-5" />}
          color="critical"
        />
        <StatCard
          title="Advertencias"
          value={stats.warning}
          icon={<AlertTriangle className="w-5 h-5" />}
          color="warning"
        />
        <StatCard
          title="Información"
          value={stats.info}
          icon={<CheckCircle className="w-5 h-5" />}
          color="success"
        />
      </div>

      {/* Filters and Search */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar por máquina o mensaje..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10 w-full"
            />
          </div>

          {/* Filter buttons */}
          <div className="flex gap-2">
            <FilterButton
              label="Todas"
              active={filter === 'all'}
              onClick={() => setFilter('all')}
              count={stats.total}
            />
            <FilterButton
              label="Críticas"
              active={filter === 'critical'}
              onClick={() => setFilter('critical')}
              count={stats.critical}
              color="critical"
            />
            <FilterButton
              label="Advertencias"
              active={filter === 'warning'}
              onClick={() => setFilter('warning')}
              count={stats.warning}
              color="warning"
            />
            <FilterButton
              label="Info"
              active={filter === 'info'}
              onClick={() => setFilter('info')}
              count={stats.info}
              color="success"
            />
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="card">
        <div className="card-header">
          <span>Historial de Alertas</span>
          <span className="text-sm text-gray-400">{filteredAlerts.length} eventos</span>
        </div>

        {filteredAlerts.length === 0 ? (
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No hay alertas que coincidan con los filtros</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAlerts.map((alert, index) => (
              <AlertCard key={index} alert={alert} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, color }: any) {
  const colors = {
    primary: 'bg-vortix-primary/20 border-vortix-primary/30 text-vortix-primary',
    success: 'bg-vortix-success/20 border-vortix-success/30 text-vortix-success',
    warning: 'bg-vortix-warning/20 border-vortix-warning/30 text-vortix-warning',
    critical: 'bg-vortix-critical/20 border-vortix-critical/30 text-vortix-critical',
  }

  return (
    <div className={`${colors[color]} border rounded-lg p-4`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-sm opacity-80">{title}</div>
        </div>
        {icon}
      </div>
    </div>
  )
}

function FilterButton({ label, active, onClick, count, color = 'primary' }: any) {
  const colors = {
    primary: 'bg-vortix-primary text-white',
    success: 'bg-vortix-success text-white',
    warning: 'bg-vortix-warning text-white',
    critical: 'bg-vortix-critical text-white',
  }

  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg font-medium transition-all ${
        active 
          ? colors[color]
          : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
      }`}
    >
      {label} {count > 0 && `(${count})`}
    </button>
  )
}

function AlertCard({ alert }: any) {
  const maxSeverity = alert.alerts?.reduce((max: string, a: any) => {
    if (a.severity === 'critical') return 'critical'
    if (a.severity === 'warning' && max !== 'critical') return 'warning'
    return max
  }, 'info')

  const severityConfig = {
    critical: {
      bg: 'bg-vortix-critical/10',
      border: 'border-vortix-critical/30',
      icon: <AlertTriangle className="w-5 h-5 text-vortix-critical" />,
      badge: 'badge-critical'
    },
    warning: {
      bg: 'bg-vortix-warning/10',
      border: 'border-vortix-warning/30',
      icon: <AlertTriangle className="w-5 h-5 text-vortix-warning" />,
      badge: 'badge-warning'
    },
    info: {
      bg: 'bg-vortix-primary/10',
      border: 'border-vortix-primary/30',
      icon: <CheckCircle className="w-5 h-5 text-vortix-primary" />,
      badge: 'badge-success'
    }
  }

  const config = severityConfig[maxSeverity as keyof typeof severityConfig] || severityConfig.info

  return (
    <div className={`${config.bg} border ${config.border} rounded-lg p-4`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          {config.icon}
          <div>
            <h3 className="font-semibold text-white">{alert.machineName}</h3>
            <p className="text-sm text-gray-400">
              {alert.timestamp ? format(new Date(alert.timestamp), "dd 'de' MMMM, HH:mm:ss", { locale: es }) : 'Ahora'}
            </p>
          </div>
        </div>
        <span className={`badge ${config.badge}`}>
          {maxSeverity === 'critical' ? 'CRÍTICO' : maxSeverity === 'warning' ? 'ADVERTENCIA' : 'INFO'}
        </span>
      </div>

      <div className="space-y-2">
        {alert.alerts?.map((a: any, i: number) => (
          <div key={i} className="flex items-center space-x-2 text-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
            <span className="text-gray-300">{a.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
