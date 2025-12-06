import { useEffect, useMemo } from 'react';
import { Activity, Zap, AlertTriangle, TrendingDown, Gauge } from 'lucide-react';
import { usePowerQualityStore, startPowerQualitySimulator } from '../store/powerQualityStore';
import VoltageWaveformChart from '../components/VoltageWaveformChart';
import PowerQualityEvents from '../components/PowerQualityEvents';
import FailurePredictions from '../components/FailurePredictions';
import { GlassPanel } from '../components/GlassPanel';
import { FullscreenWrapper } from '../components/FullscreenWrapper';

export default function PowerQuality() {
  const { currentMetrics, events } = usePowerQualityStore();
  
  // Initialize simulator on mount
  useEffect(() => {
    startPowerQualitySimulator();
  }, []);
  
  // Calculate summary statistics
  const stats = useMemo(() => {
    if (!currentMetrics) return null;
    
    const avgVoltage = (currentMetrics.voltageL1 + currentMetrics.voltageL2 + currentMetrics.voltageL3) / 3;
    const activeEvents = events.filter(e => !e.resolved).length;
    const criticalEvents = events.filter(e => !e.resolved && e.severity === 'critical').length;
    
    // Calculate power quality index (0-100, higher is better)
    let pqIndex = 100;
    pqIndex -= currentMetrics.thdVoltage * 3; // THD voltage penalty
    pqIndex -= currentMetrics.thdCurrent * 2; // THD current penalty
    pqIndex -= Math.abs(currentMetrics.voltageDeviation) * 5; // Voltage deviation penalty
    pqIndex -= currentMetrics.phaseUnbalance * 10; // Phase unbalance penalty
    pqIndex -= Math.abs(currentMetrics.frequencyDeviation) * 20; // Frequency deviation penalty
    pqIndex = Math.max(0, Math.min(100, pqIndex));
    
    return {
      avgVoltage,
      activeEvents,
      criticalEvents,
      pqIndex,
      frequency: currentMetrics.frequency,
      powerFactor: currentMetrics.powerFactor,
      phaseUnbalance: currentMetrics.phaseUnbalance
    };
  }, [currentMetrics, events]);
  
  const getPQIndexColor = (index: number) => {
    if (index >= 90) return 'text-green-400';
    if (index >= 70) return 'text-blue-400';
    if (index >= 50) return 'text-yellow-400';
    if (index >= 30) return 'text-orange-400';
    return 'text-red-400';
  };
  
  const getPQIndexLabel = (index: number) => {
    if (index >= 90) return 'Excelente';
    if (index >= 70) return 'Buena';
    if (index >= 50) return 'Aceptable';
    if (index >= 30) return 'Pobre';
    return 'Crítica';
  };
  
  return (
    <FullscreenWrapper>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-xl">
              <Activity className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Calidad Energética</h1>
              <p className="text-sm text-gray-400">
                Monitoreo en tiempo real y predicción de fallas basada en IA
              </p>
            </div>
          </div>
        </div>
        
        {/* Key Metrics */}
        {stats && (
          <div className="grid grid-cols-5 gap-4">
            <GlassPanel>
              <div className="flex items-center justify-between mb-1">
                <div className="text-xs text-gray-400">Índice de Calidad</div>
                <Gauge className={`w-3.5 h-3.5 ${getPQIndexColor(stats.pqIndex)}`} />
              </div>
              <div className={`text-2xl font-bold ${getPQIndexColor(stats.pqIndex)}`}>
                {stats.pqIndex.toFixed(1)}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {getPQIndexLabel(stats.pqIndex)}
              </div>
              <div className="mt-2 bg-gray-700 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${
                    stats.pqIndex >= 70 ? 'from-green-500 to-blue-500' : 
                    stats.pqIndex >= 50 ? 'from-yellow-500 to-orange-500' :
                    'from-orange-500 to-red-500'
                  }`}
                  style={{ width: `${stats.pqIndex}%` }}
                />
              </div>
            </GlassPanel>
            
            <GlassPanel>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-400">Voltaje Promedio</div>
                <Zap className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-3xl font-bold text-white">
                {stats.avgVoltage.toFixed(1)}
                <span className="text-lg text-gray-500 ml-1">V</span>
              </div>
              <div className={`text-xs mt-1 ${
                Math.abs(stats.avgVoltage - 220) < 5 ? 'text-green-400' : 'text-orange-400'
              }`}>
                {stats.avgVoltage > 220 ? '+' : ''}{((stats.avgVoltage - 220) / 220 * 100).toFixed(1)}% nominal
              </div>
            </GlassPanel>
            
            <GlassPanel>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-400">Frecuencia</div>
                <Activity className="w-4 h-4 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-white">
                {stats.frequency.toFixed(3)}
                <span className="text-lg text-gray-500 ml-1">Hz</span>
              </div>
              <div className={`text-xs mt-1 ${
                Math.abs(stats.frequency - 50) < 0.2 ? 'text-green-400' : 'text-orange-400'
              }`}>
                {stats.frequency > 50 ? '+' : ''}{(stats.frequency - 50).toFixed(3)} Hz
              </div>
            </GlassPanel>
            
            <GlassPanel>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-400">Factor de Potencia</div>
                <TrendingDown className="w-4 h-4 text-yellow-400" />
              </div>
              <div className="text-3xl font-bold text-white">
                {stats.powerFactor.toFixed(3)}
              </div>
              <div className={`text-xs mt-1 ${
                stats.powerFactor >= 0.95 ? 'text-green-400' : 
                stats.powerFactor >= 0.90 ? 'text-yellow-400' : 'text-orange-400'
              }`}>
                {stats.powerFactor >= 0.95 ? 'Excelente' : 
                 stats.powerFactor >= 0.90 ? 'Bueno' : 'Mejorable'}
              </div>
            </GlassPanel>
            
            <GlassPanel>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-400">Eventos Activos</div>
                <AlertTriangle className={`w-4 h-4 ${
                  stats.criticalEvents > 0 ? 'text-red-400' : 
                  stats.activeEvents > 0 ? 'text-orange-400' : 'text-green-400'
                }`} />
              </div>
              <div className={`text-3xl font-bold ${
                stats.criticalEvents > 0 ? 'text-red-400' : 
                stats.activeEvents > 0 ? 'text-orange-400' : 'text-green-400'
              }`}>
                {stats.activeEvents}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {stats.criticalEvents > 0 ? (
                  <span className="text-red-400">{stats.criticalEvents} críticos</span>
                ) : stats.activeEvents > 0 ? (
                  'Requieren atención'
                ) : (
                  'Sistema estable'
                )}
              </div>
            </GlassPanel>
          </div>
        )}
        
        {/* Voltage Waveform and THD */}
        <GlassPanel>
          <VoltageWaveformChart />
        </GlassPanel>
        
        {/* Events and Predictions Grid */}
        <div className="grid grid-cols-2 gap-6">
          <GlassPanel className="col-span-1">
            <PowerQualityEvents />
          </GlassPanel>
          
          <GlassPanel className="col-span-1">
            <FailurePredictions />
          </GlassPanel>
        </div>
        
        {/* Additional Metrics */}
        <div className="grid grid-cols-3 gap-4">
          <GlassPanel>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-400">Voltajes por Fase</div>
                <Zap className="w-4 h-4 text-blue-400" />
              </div>
              
              {currentMetrics && (
                <div className="space-y-2">
                  {[
                    { label: 'L1', voltage: currentMetrics.voltageL1, color: 'from-red-500 to-red-600' },
                    { label: 'L2', voltage: currentMetrics.voltageL2, color: 'from-yellow-500 to-yellow-600' },
                    { label: 'L3', voltage: currentMetrics.voltageL3, color: 'from-blue-500 to-blue-600' }
                  ].map(phase => (
                    <div key={phase.label}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-gray-400">Fase {phase.label}</span>
                        <span className="text-white font-semibold">{phase.voltage.toFixed(1)} V</span>
                      </div>
                      <div className="bg-gray-700 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${phase.color}`}
                          style={{ width: `${(phase.voltage / 250) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </GlassPanel>
          
          <GlassPanel>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-400">Desbalance de Fases</div>
                <AlertTriangle className={`w-4 h-4 ${
                  stats && stats.phaseUnbalance > 5 ? 'text-red-400' :
                  stats && stats.phaseUnbalance > 2 ? 'text-orange-400' : 'text-green-400'
                }`} />
              </div>
              
              {stats && (
                <>
                  <div className={`text-4xl font-bold ${
                    stats.phaseUnbalance > 5 ? 'text-red-400' :
                    stats.phaseUnbalance > 2 ? 'text-orange-400' : 'text-green-400'
                  }`}>
                    {stats.phaseUnbalance.toFixed(2)}%
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    Límite recomendado: 2%
                  </div>
                  
                  {stats.phaseUnbalance > 2 && (
                    <div className="p-2 bg-orange-500/10 border border-orange-500/30 rounded text-xs text-orange-300">
                      ⚠️ Puede causar sobrecalentamiento en motores
                    </div>
                  )}
                </>
              )}
            </div>
          </GlassPanel>
          
          <GlassPanel>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-400">Transientes 24h</div>
                <Zap className="w-4 h-4 text-purple-400" />
              </div>
              
              {currentMetrics && (
                <>
                  <div className="text-4xl font-bold text-purple-400">
                    {currentMetrics.transientsLast24h}
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    Picos de voltaje detectados
                  </div>
                  
                  {currentMetrics.transientsLast24h > 10 && (
                    <div className="p-2 bg-purple-500/10 border border-purple-500/30 rounded text-xs text-purple-300">
                      ℹ️ Considerar protección adicional
                    </div>
                  )}
                </>
              )}
            </div>
          </GlassPanel>
        </div>
        
        {/* Info Footer */}
        <div className="p-4 bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-purple-500/10 border border-purple-500/20 rounded-lg">
          <div className="flex items-start gap-3">
            <Activity className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <span className="font-semibold text-purple-400">VORTIX Power Quality Monitoring:</span> Sistema
              único en el mercado que combina monitoreo en tiempo real de calidad energética con predicción de
              fallas basada en IA. Detecta voltage sags, distorsión armónica, desbalances y transientes ANTES
              de que causen paradas de producción o daños en equipos. Cumple con estándares IEEE 519 e IEC 61000.
            </div>
          </div>
        </div>
      </div>
    </FullscreenWrapper>
  );
}
