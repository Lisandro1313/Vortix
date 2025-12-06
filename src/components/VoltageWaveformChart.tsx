import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { usePowerQualityStore } from '../store/powerQualityStore';
import { motion } from 'framer-motion';

export default function VoltageWaveformChart() {
  const { currentMetrics } = usePowerQualityStore();
  const [waveformData, setWaveformData] = useState<any[]>([]);
  
  // Generar forma de onda sinusoidal con harmonics
  useEffect(() => {
    if (!currentMetrics) return;
    
    const points = 100;
    const data = [];
    
    for (let i = 0; i < points; i++) {
      const angle = (i / points) * 2 * Math.PI;
      
      // Onda fundamental (50Hz)
      let voltage = Math.sin(angle) * currentMetrics.voltageL1;
      
      // Agregar harmonics simulados
      if (currentMetrics.harmonics && currentMetrics.harmonics.length > 0) {
        currentMetrics.harmonics.forEach(harmonic => {
          voltage += Math.sin(angle * harmonic.order) * (harmonic.magnitude * 10);
        });
      }
      
      data.push({
        time: i,
        voltage: voltage,
        ideal: Math.sin(angle) * 220 // Onda ideal
      });
    }
    
    setWaveformData(data);
  }, [currentMetrics]);
  
  if (!currentMetrics) return null;
  
  const getTHDStatus = (thd: number) => {
    if (thd > 12) return { status: 'Crítico', color: 'text-red-500', bgColor: 'bg-red-500/10', icon: AlertTriangle };
    if (thd > 8) return { status: 'Alto', color: 'text-orange-500', bgColor: 'bg-orange-500/10', icon: AlertTriangle };
    if (thd > 5) return { status: 'Moderado', color: 'text-yellow-500', bgColor: 'bg-yellow-500/10', icon: Activity };
    return { status: 'Normal', color: 'text-green-500', bgColor: 'bg-green-500/10', icon: CheckCircle2 };
  };
  
  const voltageStatus = getTHDStatus(currentMetrics.thdVoltage);
  const currentStatus = getTHDStatus(currentMetrics.thdCurrent);
  
  return (
    <div className="space-y-4">
      {/* Header with THD metrics */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Forma de Onda y Distorsión Armónica</h3>
        </div>
        
        <div className="flex gap-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${voltageStatus.bgColor}`}
          >
            <voltageStatus.icon className={`w-4 h-4 ${voltageStatus.color}`} />
            <div className="text-xs">
              <div className="text-gray-400">THD Voltaje</div>
              <div className={`font-bold ${voltageStatus.color}`}>
                {currentMetrics.thdVoltage.toFixed(2)}%
              </div>
            </div>
          </motion.div>
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${currentStatus.bgColor}`}
          >
            <currentStatus.icon className={`w-4 h-4 ${currentStatus.color}`} />
            <div className="text-xs">
              <div className="text-gray-400">THD Corriente</div>
              <div className={`font-bold ${currentStatus.color}`}>
                {currentMetrics.thdCurrent.toFixed(2)}%
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      
      {/* Waveform Chart */}
      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={waveformData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="time" 
              stroke="#9CA3AF"
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
              label={{ value: 'Tiempo (ms)', position: 'insideBottom', offset: -5, fill: '#9CA3AF' }}
            />
            <YAxis 
              stroke="#9CA3AF"
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
              label={{ value: 'Voltaje (V)', angle: -90, position: 'insideLeft', fill: '#9CA3AF' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: '1px solid #374151',
                borderRadius: '8px',
                padding: '8px'
              }}
              labelStyle={{ color: '#9CA3AF' }}
            />
            <ReferenceLine y={0} stroke="#4B5563" strokeDasharray="3 3" />
            
            {/* Onda ideal (referencia) */}
            <Line
              type="monotone"
              dataKey="ideal"
              stroke="#6B7280"
              strokeWidth={1}
              dot={false}
              strokeDasharray="5 5"
              name="Ideal"
            />
            
            {/* Onda real con distorsión */}
            <Line
              type="monotone"
              dataKey="voltage"
              stroke="#3B82F6"
              strokeWidth={2}
              dot={false}
              name="Real"
            />
          </LineChart>
        </ResponsiveContainer>
        
        <div className="mt-4 flex items-center justify-center gap-6 text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-gray-500" style={{ borderTop: '2px dashed' }}></div>
            <span>Onda Ideal (sin distorsión)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-blue-500"></div>
            <span>Onda Real (con harmonics)</span>
          </div>
        </div>
      </div>
      
      {/* Harmonics Breakdown */}
      <div className="grid grid-cols-6 gap-2">
        {currentMetrics.harmonics.map((harmonic) => {
          const percentage = (harmonic.magnitude / currentMetrics.thdVoltage) * 100;
          const isHigh = harmonic.magnitude > 3;
          
          return (
            <motion.div
              key={harmonic.order}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: harmonic.order * 0.05 }}
              className={`p-3 rounded-lg border ${
                isHigh 
                  ? 'border-orange-500/30 bg-orange-500/5' 
                  : 'border-gray-700/50 bg-gray-800/30'
              }`}
            >
              <div className="text-xs text-gray-400 mb-1">H{harmonic.order}</div>
              <div className={`text-lg font-bold ${
                isHigh ? 'text-orange-400' : 'text-blue-400'
              }`}>
                {harmonic.magnitude.toFixed(1)}%
              </div>
              <div className="mt-1 bg-gray-700 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isHigh ? 'bg-orange-500' : 'bg-blue-500'
                  }`}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
      
      {/* Warning Messages */}
      {currentMetrics.thdVoltage > 8 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg"
        >
          <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <div className="font-semibold text-orange-400 mb-1">
              THD de Voltaje Excede Límites IEEE 519
            </div>
            <div className="text-gray-300">
              Distorsión armónica actual: <span className="font-bold">{currentMetrics.thdVoltage.toFixed(2)}%</span> (límite: 8%).
              Esto puede causar sobrecalentamiento en transformadores y reducir vida útil de equipos.
            </div>
          </div>
        </motion.div>
      )}
      
      {currentMetrics.thdCurrent > 15 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-lg"
        >
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <div className="font-semibold text-red-400 mb-1">
              THD de Corriente Crítico
            </div>
            <div className="text-gray-300">
              Distorsión armónica de corriente: <span className="font-bold">{currentMetrics.thdCurrent.toFixed(2)}%</span> (límite: 15%).
              Riesgo de sobrecarga en cables neutros y fallas en equipos electrónicos sensibles.
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
