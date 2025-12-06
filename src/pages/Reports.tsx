import { useDataStore } from '../store/dataStore'
import { FileText, Download, Calendar, TrendingUp, Clock } from 'lucide-react'
import { useState, useMemo } from 'react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'
import jsPDF from 'jspdf'
import * as XLSX from 'xlsx'
import { ReportScheduler } from '../components/ReportScheduler'
import { GlassPanel } from '../components/GlassPanel'
import { motion } from 'framer-motion'

export default function Reports() {
  const { readings } = useDataStore()
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly'>('daily')

  // Calcular estadísticas
  const stats = useMemo(() => {
    if (readings.length === 0) return null

    const totalPower = readings.reduce((sum, r) => sum + r.power, 0)
    const avgVoltage = readings.reduce((sum, r) => sum + r.voltage, 0) / readings.length
    const avgCurrent = readings.reduce((sum, r) => sum + r.current, 0) / readings.length
    const avgTemperature = readings.reduce((sum, r) => sum + r.temperature, 0) / readings.length
    const maxPower = Math.max(...readings.map(r => r.power))
    const minPower = Math.min(...readings.map(r => r.power))

    // Estimación de consumo diario (kWh)
    const dailyConsumption = (totalPower * 24) / 1000

    // Estimación de costo (ejemplo: $0.15 por kWh)
    const estimatedCost = dailyConsumption * 0.15

    return {
      totalPower: (totalPower / 1000).toFixed(2),
      avgVoltage: avgVoltage.toFixed(1),
      avgCurrent: avgCurrent.toFixed(1),
      avgTemperature: avgTemperature.toFixed(1),
      maxPower: (maxPower / 1000).toFixed(2),
      minPower: (minPower / 1000).toFixed(2),
      dailyConsumption: dailyConsumption.toFixed(2),
      estimatedCost: estimatedCost.toFixed(2),
      machineCount: readings.length
    }
  }, [readings])

  // Datos para gráficos
  const chartData = useMemo(() => {
    return readings.map(r => ({
      name: r.machine_name ? r.machine_name.split(' ')[0] : 'Máquina',
      consumo: (r.power / 1000).toFixed(1),
      current: r.current.toFixed(1),
      temperature: r.temperature.toFixed(1),
      voltage: r.voltage.toFixed(1)
    }))
  }, [readings])

  const exportPDF = () => {
    if (!stats) {
      alert('No hay datos disponibles para generar el reporte');
      return;
    }

    const doc = new jsPDF()
    
    // Header
    doc.setFontSize(20)
    doc.text('VORTIX - Reporte Eléctrico', 20, 20)
    
    doc.setFontSize(12)
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-ES')}`, 20, 30)
    doc.text(`Tipo de reporte: ${reportType === 'daily' ? 'Diario' : reportType === 'weekly' ? 'Semanal' : 'Mensual'}`, 20, 37)
    
    // Stats
    doc.setFontSize(14)
    doc.text('Estadísticas Generales', 20, 50)
    
    doc.setFontSize(10)
    let y = 60
    doc.text(`Total de máquinas monitoreadas: ${stats.machineCount}`, 20, y); y += 7
    doc.text(`Consumo total actual: ${stats.totalPower} kW`, 20, y); y += 7
    doc.text(`Consumo estimado diario: ${stats.dailyConsumption} kWh`, 20, y); y += 7
    doc.text(`Costo estimado diario: $${stats.estimatedCost}`, 20, y); y += 7
    doc.text(`Voltaje promedio: ${stats.avgVoltage} V`, 20, y); y += 7
    doc.text(`Corriente promedio: ${stats.avgCurrent} A`, 20, y); y += 7
    doc.text(`Temperatura promedio: ${stats.avgTemperature}°C`, 20, y); y += 10
    
    // Machines table
    doc.setFontSize(14)
    doc.text('Detalle por Máquina', 20, y); y += 10
    
    doc.setFontSize(8)
    readings.slice(0, 15).forEach((reading, i) => {
      doc.text(`${reading.machine_name}: ${(reading.power/1000).toFixed(1)} kW | ${reading.temperature.toFixed(1)}°C | ${reading.status.toUpperCase()}`, 20, y)
      y += 6
    })
    
    // Save
    doc.save(`vortix-reporte-${reportType}-${new Date().toISOString().split('T')[0]}.pdf`)
    
    doc.save(`vortix-reporte-${new Date().toISOString().split('T')[0]}.pdf`)
  }

  const exportExcel = () => {
    const data = readings.map(r => ({
      'Máquina': r.machine_name,
      'Voltaje (V)': r.voltage.toFixed(2),
      'Corriente (A)': r.current.toFixed(2),
      'Potencia (kW)': (r.power / 1000).toFixed(2),
      'Factor Potencia': r.power_factor?.toFixed(3) || '0.000',
      'Temperatura (°C)': r.temperature.toFixed(1),
      'Frecuencia (Hz)': r.frequency.toFixed(2),
      'Estado': r.status.toUpperCase(),
      'Timestamp': r.timestamp
    }))

    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Reporte Eléctrico')
    XLSX.writeFile(wb, `vortix-reporte-${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-400">
          <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p>Esperando datos para generar reportes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Reportes y Análisis</h2>
          <p className="text-gray-400">Generación automática de informes técnicos</p>
        </div>
        
        <div className="flex gap-3">
          <button onClick={exportPDF} className="btn-primary flex items-center gap-2">
            <Download className="w-4 h-4" />
            Exportar PDF
          </button>
          <button onClick={exportExcel} className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" />
            Exportar Excel
          </button>
        </div>
      </div>

      {/* Programador de Reportes */}
      <GlassPanel>
        <ReportScheduler />
      </GlassPanel>

      {/* Report Type Selector */}
      <div className="card">
        <div className="flex gap-3">
          <button
            onClick={() => setReportType('daily')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              reportType === 'daily' ? 'bg-vortix-primary text-white' : 'bg-gray-800 text-gray-400'
            }`}
          >
            Diario
          </button>
          <button
            onClick={() => setReportType('weekly')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              reportType === 'weekly' ? 'bg-vortix-primary text-white' : 'bg-gray-800 text-gray-400'
            }`}
          >
            Semanal
          </button>
          <button
            onClick={() => setReportType('monthly')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              reportType === 'monthly' ? 'bg-vortix-primary text-white' : 'bg-gray-800 text-gray-400'
            }`}
          >
            Mensual
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Consumo Diario"
          value={`${stats.dailyConsumption} kWh`}
          subtitle="Estimación 24h"
          color="primary"
        />
        <StatCard
          title="Costo Estimado"
          value={`$${stats.estimatedCost}`}
          subtitle="Por día"
          color="warning"
        />
        <StatCard
          title="Potencia Actual"
          value={`${stats.totalPower} kW`}
          subtitle={`${stats.machineCount} máquinas`}
          color="secondary"
        />
        <StatCard
          title="Temp. Promedio"
          value={`${stats.avgTemperature}°C`}
          subtitle="General"
          color={parseFloat(stats.avgTemperature) > 70 ? 'danger' : 'success'}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Power by Machine */}
        <div className="card">
          <div className="card-header">
            <span>Consumo por Máquina (kW)</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
              <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0A0E27',
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="power" fill="#0066FF" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Temperature Distribution */}
        <div className="card">
          <div className="card-header">
            <span>Temperatura por Equipo (°C)</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
              <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0A0E27',
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="temperature" fill="#FFB800" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="card">
        <div className="card-header">
          <span>Detalle Completo de Equipos</span>
          <Calendar className="w-5 h-5 text-gray-400" />
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-800">
              <tr className="text-left">
                <th className="pb-3 text-sm font-semibold text-gray-400">Máquina</th>
                <th className="pb-3 text-sm font-semibold text-gray-400">Voltaje</th>
                <th className="pb-3 text-sm font-semibold text-gray-400">Corriente</th>
                <th className="pb-3 text-sm font-semibold text-gray-400">Potencia</th>
                <th className="pb-3 text-sm font-semibold text-gray-400">Temp</th>
                <th className="pb-3 text-sm font-semibold text-gray-400">FP</th>
                <th className="pb-3 text-sm font-semibold text-gray-400">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {readings.map((reading) => (
                <tr key={reading.machineId} className="hover:bg-gray-900/50 transition-colors">
                  <td className="py-3 text-white font-medium">{reading.machine_name}</td>
                  <td className="py-3 text-gray-300">{reading.voltage.toFixed(1)} V</td>
                  <td className="py-3 text-gray-300">{reading.current.toFixed(1)} A</td>
                  <td className="py-3 text-vortix-primary font-semibold">{(reading.power / 1000).toFixed(1)} kW</td>
                  <td className={`py-3 font-semibold ${
                    reading.temperature > 80 ? 'text-vortix-critical' :
                    reading.temperature > 70 ? 'text-vortix-warning' : 'text-gray-300'
                  }`}>
                    {reading.temperature.toFixed(1)}°C
                  </td>
                  <td className="py-3 text-gray-300">{reading.power_factor?.toFixed(3) || '0.000'}</td>
                  <td className="py-3">
                    <span className={`badge badge-${
                      reading.status === 'normal' ? 'success' :
                      reading.status === 'warning' ? 'warning' : 'critical'
                    }`}>
                      {reading.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, subtitle, color }: any) {
  const colors = {
    primary: 'bg-vortix-primary/20 border-vortix-primary/30 text-vortix-primary',
    secondary: 'bg-vortix-secondary/20 border-vortix-secondary/30 text-vortix-secondary',
    success: 'bg-vortix-success/20 border-vortix-success/30 text-vortix-success',
    warning: 'bg-vortix-warning/20 border-vortix-warning/30 text-vortix-warning',
    danger: 'bg-vortix-danger/20 border-vortix-danger/30 text-vortix-danger',
  }

  return (
    <div className={`${colors[color]} border rounded-lg p-6`}>
      <div className="text-sm opacity-80 mb-2">{title}</div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className="text-xs opacity-70">{subtitle}</div>
    </div>
  )
}
