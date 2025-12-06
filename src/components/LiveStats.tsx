import { motion } from 'framer-motion';
import { Activity, Zap, TrendingUp, AlertTriangle } from 'lucide-react';
import { useDataStore } from '../store/dataStore';
import { useMemo, useEffect, useState } from 'react';

export function LiveStats() {
  const { readings, alerts } = useDataStore();
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(true);
      setTimeout(() => setPulse(false), 300);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const stats = useMemo(() => {
    if (readings.length === 0) return null;

    const latestReadings = readings.slice(-8);
    const totalPower = latestReadings.reduce((sum, r) => sum + r.power, 0) / 1000;
    const avgEfficiency = latestReadings.reduce((sum, r) => sum + r.power_factor, 0) / latestReadings.length;
    const activeCount = new Set(latestReadings.map(r => r.machine_name)).size;
    const criticalCount = alerts.filter(a => a.severity === 'critical').length;

    return {
      power: totalPower.toFixed(1),
      efficiency: (avgEfficiency * 100).toFixed(1),
      active: activeCount,
      critical: criticalCount
    };
  }, [readings, alerts]);

  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <motion.div
        animate={{ scale: pulse ? 1.02 : 1 }}
        className="bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 rounded-xl p-4"
      >
        <div className="flex items-center justify-between mb-2">
          <Zap className="w-5 h-5 text-primary" />
          <motion.div
            animate={{ opacity: pulse ? [1, 0.5, 1] : 1 }}
            className="w-2 h-2 bg-primary rounded-full"
          />
        </div>
        <div className="text-2xl font-bold text-white">{stats.power}</div>
        <div className="text-xs text-gray-400">kW en uso</div>
      </motion.div>

      <motion.div
        animate={{ scale: pulse ? 1.02 : 1 }}
        className="bg-gradient-to-br from-success/20 to-success/5 border border-success/30 rounded-xl p-4"
      >
        <div className="flex items-center justify-between mb-2">
          <TrendingUp className="w-5 h-5 text-success" />
          <motion.div
            animate={{ opacity: pulse ? [1, 0.5, 1] : 1 }}
            className="w-2 h-2 bg-success rounded-full"
          />
        </div>
        <div className="text-2xl font-bold text-white">{stats.efficiency}%</div>
        <div className="text-xs text-gray-400">Eficiencia</div>
      </motion.div>

      <motion.div
        animate={{ scale: pulse ? 1.02 : 1 }}
        className="bg-gradient-to-br from-secondary/20 to-secondary/5 border border-secondary/30 rounded-xl p-4"
      >
        <div className="flex items-center justify-between mb-2">
          <Activity className="w-5 h-5 text-secondary" />
          <motion.div
            animate={{ opacity: pulse ? [1, 0.5, 1] : 1 }}
            className="w-2 h-2 bg-secondary rounded-full"
          />
        </div>
        <div className="text-2xl font-bold text-white">{stats.active}</div>
        <div className="text-xs text-gray-400">Activas</div>
      </motion.div>

      <motion.div
        animate={{ scale: pulse ? 1.02 : 1 }}
        className="bg-gradient-to-br from-danger/20 to-danger/5 border border-danger/30 rounded-xl p-4"
      >
        <div className="flex items-center justify-between mb-2">
          <AlertTriangle className="w-5 h-5 text-danger" />
          <motion.div
            animate={{ opacity: pulse ? [1, 0.5, 1] : 1 }}
            className="w-2 h-2 bg-danger rounded-full animate-pulse"
          />
        </div>
        <div className="text-2xl font-bold text-white">{stats.critical}</div>
        <div className="text-xs text-gray-400">Críticas</div>
      </motion.div>
    </div>
  );
}
