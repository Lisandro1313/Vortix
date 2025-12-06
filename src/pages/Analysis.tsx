import { motion } from 'framer-motion';
import { Activity, BarChart3, Clock, TrendingUp, Zap } from 'lucide-react';
import { useMemo } from 'react';
import { PeriodComparator } from '../components/PeriodComparator';
import { Timeline } from '../components/Timeline';
import { FullscreenWrapper } from '../components/FullscreenWrapper';
import { GlassPanel } from '../components/GlassPanel';
import { useDataStore } from '../store/dataStore';

export function Analysis() {
  const { readings, alerts } = useDataStore();

  // Generar eventos para el timeline
  const timelineEvents = useMemo(() => {
    const events: Event[] = alerts.slice(0, 20).map(alert => ({
      id: alert.id,
      type: 'alert' as const,
      severity: alert.severity,
      title: alert.type,
      description: alert.message,
      timestamp: new Date(alert.timestamp),
      machineId: alert.machineId,
      machineName: alert.machine_name
    }));

    // Agregar eventos del sistema
    events.push({
      id: 'system-1',
      type: 'system' as const,
      severity: 'info' as const,
      title: 'Sistema Iniciado',
      description: 'VORTIX v2.0 Premium Edition iniciado correctamente',
      timestamp: new Date(Date.now() - 3600000)
    });

    return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [alerts]);

  // Calcular métricas para comparación de períodos
  const comparisonMetrics = useMemo(() => {
    const now = Date.now();
    const oneDayAgo = now - 86400000;

    // Datos de hoy
    const todayReadings = readings.filter(r => new Date(r.timestamp).getTime() > oneDayAgo);
    const yesterdayReadings = readings.filter(r => {
      const time = new Date(r.timestamp).getTime();
      return time > oneDayAgo - 86400000 && time <= oneDayAgo;
    });

    const calcAvg = (arr: typeof readings, field: keyof typeof readings[0]) => {
      if (arr.length === 0) return 0;
      const sum = arr.reduce((acc, r) => acc + Number(r[field] || 0), 0);
      return sum / arr.length;
    };

    const todayConsumption = todayReadings.reduce((acc, r) => acc + r.power, 0) / 1000; // kWh
    const yesterdayConsumption = yesterdayReadings.reduce((acc, r) => acc + r.power, 0) / 1000;

    const todayEfficiency = calcAvg(todayReadings, 'power_factor') * 100;
    const yesterdayEfficiency = calcAvg(yesterdayReadings, 'power_factor') * 100;

    const todayTemp = calcAvg(todayReadings, 'temperature');
    const yesterdayTemp = calcAvg(yesterdayReadings, 'temperature');

    // Simular costo (precio por kWh)
    const pricePerKWh = 0.15;
    const todayCost = todayConsumption * pricePerKWh;
    const yesterdayCost = yesterdayConsumption * pricePerKWh;

    return [
      {
        label: 'Consumo Total',
        current: todayConsumption,
        previous: yesterdayConsumption,
        unit: 'kWh',
        format: 'number' as const
      },
      {
        label: 'Eficiencia Promedio',
        current: todayEfficiency,
        previous: yesterdayEfficiency,
        unit: '%',
        format: 'percentage' as const
      },
      {
        label: 'Temperatura Promedio',
        current: todayTemp,
        previous: yesterdayTemp,
        unit: '°C',
        format: 'number' as const
      },
      {
        label: 'Costo Energético',
        current: todayCost,
        previous: yesterdayCost,
        unit: '',
        format: 'currency' as const
      },
      {
        label: 'Alertas Generadas',
        current: alerts.filter(a => new Date(a.timestamp).getTime() > oneDayAgo).length,
        previous: alerts.filter(a => {
          const time = new Date(a.timestamp).getTime();
          return time > oneDayAgo - 86400000 && time <= oneDayAgo;
        }).length,
        unit: 'alertas',
        format: 'number' as const
      },
      {
        label: 'Máquinas Activas',
        current: new Set(todayReadings.map(r => r.machine_name)).size,
        previous: new Set(yesterdayReadings.map(r => r.machine_name)).size,
        unit: 'máquinas',
        format: 'number' as const
      }
    ];
  }, [readings, alerts]);

  // Estadísticas generales
  const stats = useMemo(() => {
    const totalPower = readings.reduce((acc, r) => acc + r.power, 0) / 1000;
    const avgEfficiency = readings.reduce((acc, r) => acc + r.power_factor, 0) / readings.length;
    const criticalAlerts = alerts.filter(a => a.severity === 'critical').length;
    const activeMachines = new Set(readings.map(r => r.machine_name)).size;

    return { totalPower, avgEfficiency, criticalAlerts, activeMachines };
  }, [readings, alerts]);

  return (
    <FullscreenWrapper enabled>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-3xl font-bold text-white mb-2">Análisis Avanzado</h2>
          <p className="text-gray-400">Comparativas, tendencias y línea de tiempo de eventos</p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassPanel>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/20 rounded-xl">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Consumo Total</p>
                <p className="text-2xl font-bold text-white">{stats.totalPower.toFixed(1)} kWh</p>
              </div>
            </div>
          </GlassPanel>

          <GlassPanel>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-success/20 rounded-xl">
                <TrendingUp className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Eficiencia</p>
                <p className="text-2xl font-bold text-white">{(stats.avgEfficiency * 100).toFixed(1)}%</p>
              </div>
            </div>
          </GlassPanel>

          <GlassPanel>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-danger/20 rounded-xl">
                <Activity className="w-6 h-6 text-danger" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Alertas Críticas</p>
                <p className="text-2xl font-bold text-white">{stats.criticalAlerts}</p>
              </div>
            </div>
          </GlassPanel>

          <GlassPanel>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-secondary/20 rounded-xl">
                <BarChart3 className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Máquinas Activas</p>
                <p className="text-2xl font-bold text-white">{stats.activeMachines}</p>
              </div>
            </div>
          </GlassPanel>
        </div>

        {/* Comparador de Períodos */}
        <GlassPanel>
          <PeriodComparator
            metrics={comparisonMetrics}
            currentPeriod="Hoy"
            previousPeriod="Ayer"
          />
        </GlassPanel>

        {/* Timeline de Eventos */}
        <GlassPanel>
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-6 h-6 text-primary" />
              <h3 className="text-lg font-semibold text-white">Línea de Tiempo</h3>
            </div>
            <p className="text-sm text-gray-400">Historial de eventos y alertas del sistema</p>
          </div>
          <Timeline events={timelineEvents} />
        </GlassPanel>
      </div>
    </FullscreenWrapper>
  );
}
