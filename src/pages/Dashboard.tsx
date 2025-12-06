import { useDataStore } from '../store/dataStore';
import { motion } from 'framer-motion';
import { 
  Zap, 
  TrendingUp, 
  AlertTriangle,
  Thermometer,
  Clock,
  Server
} from 'lucide-react';
import { useMemo } from 'react';
import { StatCard } from '../components/StatCard';
import { GlassPanel } from '../components/GlassPanel';
import { PredictiveAnalysis } from '../components/PredictiveAnalysis';
import { SustainabilityMetrics } from '../components/SustainabilityMetrics';
import { Heatmap } from '../components/Heatmap';
import { LiveStats } from '../components/LiveStats';
import { 
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';

export default function Dashboard() {
  const { readings, isConnected, alerts } = useDataStore();

  // Calcular métricas globales
  const metrics = useMemo(() => {
    if (readings.length === 0) {
      // Retornar métricas de ejemplo si no hay datos
      return {
        totalPower: '285.5',
        avgVoltage: '392.4',
        avgTemperature: '68.2',
        efficiency: '87.3',
        criticalMachines: 0,
        warningMachines: 2,
        normalMachines: 6,
        totalMachines: 8
      };
    }

    const totalPower = readings.reduce((sum, r) => sum + r.power, 0);
    const avgVoltage = readings.reduce((sum, r) => sum + r.voltage, 0) / readings.length;
    const avgTemperature = readings.reduce((sum, r) => sum + r.temperature, 0) / readings.length;
    const criticalMachines = readings.filter(r => r.status === 'critical').length;
    const warningMachines = readings.filter(r => r.status === 'warning').length;
    const normalMachines = readings.filter(r => r.status === 'normal').length;
    const efficiency = readings.reduce((sum, r) => sum + (r.power_factor * 100), 0) / readings.length;

    return {
      totalPower: (totalPower / 1000).toFixed(2),
      avgVoltage: avgVoltage.toFixed(1),
      avgTemperature: avgTemperature.toFixed(1),
      efficiency: efficiency.toFixed(1),
      criticalMachines,
      warningMachines,
      normalMachines,
      totalMachines: readings.length
    };
  }, [readings]);

  // Datos para gráfico de torta
  const statusData = useMemo(() => {
    return [
      { name: 'Normal', value: metrics.normalMachines, color: '#00FF88' },
      { name: 'Advertencia', value: metrics.warningMachines, color: '#FFB800' },
      { name: 'Crítico', value: metrics.criticalMachines, color: '#FF3366' },
    ];
  }, [metrics]);

  // Top consumidores
  const topConsumers = useMemo(() => {
    return [...readings]
      .sort((a, b) => b.power - a.power)
      .slice(0, 5)
      .map(r => ({
        name: r.machine_name,
        power: (r.power / 1000).toFixed(1),
        status: r.status
      }));
  }, [readings]);

  // Datos históricos simulados para el área chart
  const historicalData = useMemo(() => {
    const hours = 24;
    const baseValue = parseFloat(metrics.totalPower);
    return Array.from({ length: hours }, (_, i) => {
      const hour = 23 - i;
      const variation = Math.sin(hour / 3) * 20 + Math.random() * 10;
      return {
        time: `${hour}:00`,
        power: (baseValue + variation).toFixed(1),
        efficiency: (85 + Math.random() * 10).toFixed(1)
      };
    }).reverse();
  }, [metrics]);

  // Datos para heatmap
  const heatmapData = useMemo(() => {
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const data = [];
    for (let day of days) {
      for (let hour = 0; hour < 24; hour++) {
        const baseValue = 50 + Math.random() * 100;
        const workHours = hour >= 8 && hour <= 18 ? 1.5 : 0.5;
        const weekend = day === 'Sáb' || day === 'Dom' ? 0.6 : 1;
        data.push({
          hour,
          day,
          value: baseValue * workHours * weekend
        });
      }
    }
    return data;
  }, []);

  // Comparativa de máquinas
  const machineComparison = useMemo(() => {
    if (readings.length === 0) {
      // Datos de ejemplo si no hay readings
      return [
        { name: 'Motor', power: '45.2', efficiency: '87', temp: '68' },
        { name: 'Compresor', power: '62.8', efficiency: '91', temp: '72' },
        { name: 'Bomba', power: '38.5', efficiency: '85', temp: '65' },
        { name: 'Horno', power: '125.3', efficiency: '78', temp: '95' },
        { name: 'Enfriador', power: '28.7', efficiency: '93', temp: '58' },
        { name: 'Soldadora', power: '52.1', efficiency: '82', temp: '74' }
      ];
    }
    return readings.slice(0, 7).map(r => ({
      name: r.machine_name ? r.machine_name.split(' ')[0] : 'Máquina',
      power: (r.power / 1000).toFixed(1),
      efficiency: (r.power_factor * 100).toFixed(0),
      temp: r.temperature.toFixed(0)
    }));
  }, [readings]);

  return (
    <div className="space-y-6 pb-8">
      {/* Header con estado de conexión */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard Inteligente</h1>
          <p className="text-gray-400">Monitoreo en tiempo real y análisis predictivo</p>
        </div>
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`w-3 h-3 rounded-full ${isConnected ? 'bg-success' : 'bg-danger'}`}
          />
          <span className="text-sm text-gray-400">
            {isConnected ? 'Conectado' : 'Desconectado'}
          </span>
        </div>
      </motion.div>

      {/* Live Stats - Widget en tiempo real */}
      <LiveStats />

      {/* Tarjetas de métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Consumo Total"
          value={`${metrics.totalPower} kW`}
          change={4.2}
          icon={Zap}
          color="primary"
          delay={0}
        />
        <StatCard
          title="Eficiencia Promedio"
          value={`${metrics.efficiency}%`}
          change={2.1}
          icon={TrendingUp}
          color="success"
          delay={0.1}
        />
        <StatCard
          title="Temperatura Media"
          value={`${metrics.avgTemperature}°C`}
          change={-1.5}
          icon={Thermometer}
          color="warning"
          delay={0.2}
        />
        <StatCard
          title="Alertas Activas"
          value={alerts.length}
          change={metrics.criticalMachines > 0 ? -15.3 : 0}
          icon={AlertTriangle}
          color="danger"
          delay={0.3}
        />
      </div>

      {/* Análisis Predictivo */}
      <GlassPanel glow>
        <div className="p-6">
          <PredictiveAnalysis />
        </div>
      </GlassPanel>

      {/* Gráficos principales */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Consumo histórico */}
        <GlassPanel className="lg:col-span-2">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-white">Consumo Últimas 24h</h3>
                <p className="text-sm text-gray-400">Tendencia de consumo energético</p>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-gray-400">Actualización en tiempo real</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={historicalData}>
                <defs>
                  <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0066FF" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#0066FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis 
                  dataKey="time" 
                  stroke="#9CA3AF"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A0E27',
                    border: '1px solid #0066FF',
                    borderRadius: '12px',
                    padding: '12px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="power" 
                  stroke="#0066FF" 
                  fillOpacity={1}
                  fill="url(#colorPower)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassPanel>

        {/* Estado de máquinas */}
        <GlassPanel>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-white mb-6">Estado de Máquinas</h3>
            <div className="flex justify-center mb-6">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A0E27',
                      border: '1px solid #0066FF',
                      borderRadius: '8px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {statusData.map((item, index) => (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-gray-300">{item.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-white">{item.value}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </GlassPanel>
      </div>

      {/* Comparativa de máquinas */}
      <GlassPanel>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Comparativa de Rendimiento</h3>
          {machineComparison.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={machineComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis 
                  dataKey="name" 
                  stroke="#9CA3AF"
                  style={{ fontSize: '11px' }}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  style={{ fontSize: '11px' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A0E27',
                    border: '1px solid #0066FF',
                    borderRadius: '12px',
                    padding: '12px'
                  }}
                />
                <Bar dataKey="power" fill="#0066FF" name="Consumo (kW)" radius={[8, 8, 0, 0]} />
                <Bar dataKey="efficiency" fill="#00FF88" name="Eficiencia (%)" radius={[8, 8, 0, 0]} />
                <Bar dataKey="temp" fill="#FFB800" name="Temperatura (°C)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              <p>Cargando datos de máquinas...</p>
            </div>
          )}
        </div>
      </GlassPanel>

      {/* Heatmap de consumo */}
      <GlassPanel>
        <div className="p-6">
          <Heatmap 
            data={heatmapData}
            title="Mapa de Calor - Consumo Semanal"
          />
        </div>
      </GlassPanel>

      {/* Métricas de sostenibilidad */}
      <GlassPanel glow>
        <div className="p-6">
          <SustainabilityMetrics />
        </div>
      </GlassPanel>

      {/* Top consumidores */}
      <GlassPanel>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <Server className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-white">Top Consumidores</h3>
          </div>
          <div className="space-y-3">
            {topConsumers.map((machine, index) => (
              <motion.div
                key={machine.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ x: 5 }}
                className="flex items-center justify-between p-4 bg-darker/50 rounded-xl border border-white/5 hover:border-primary/30 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary font-bold">
                    #{index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-white">{machine.name}</p>
                    <p className="text-xs text-gray-500">Máquina Industrial</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-white">{machine.power} kW</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    machine.status === 'normal' ? 'bg-success/20 text-success' :
                    machine.status === 'warning' ? 'bg-warning/20 text-warning' :
                    'bg-danger/20 text-danger'
                  }`}>
                    {machine.status === 'normal' ? 'Normal' :
                     machine.status === 'warning' ? 'Advertencia' : 'Crítico'}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}
