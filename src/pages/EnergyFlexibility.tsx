import { motion } from 'framer-motion';
import { Zap, DollarSign, TrendingDown, Activity, Leaf, FileDown } from 'lucide-react';
import { GlassPanel } from '../components/GlassPanel';
import { EnergyPriceChart } from '../components/EnergyPriceChart';
import { DemandResponsePanel } from '../components/DemandResponsePanel';
import { OptimizationSuggestions } from '../components/OptimizationSuggestions';
import { FullscreenWrapper } from '../components/FullscreenWrapper';
import { useEnergyPricingStore } from '../store/energyPricingStore';
import { useDataStore } from '../store/dataStore';
import { useMemo } from 'react';
import { generateSavingsReportPDF } from '../utils/pdfGenerator';

export function EnergyFlexibility() {
  const { 
    currentPrice, 
    totalSavingsToday, 
    totalIncentivesEarned, 
    priceForecast,
    demandResponseEvents,
    optimizationSuggestions 
  } = useEnergyPricingStore();
  const { readings } = useDataStore();

  const stats = useMemo(() => {
    const totalPower = readings.reduce((sum, r) => sum + r.power, 0) / 1000; // kW
    const estimatedDailyCost = totalPower * currentPrice * 24; // Costo diario estimado
    const avgPrice24h = priceForecast.slice(0, 24).reduce((sum, p) => sum + p.price, 0) / 24;
    const priceVariation = ((currentPrice - avgPrice24h) / avgPrice24h) * 100;
    
    // Calcular CO2 evitado (asumiendo 0.5 kg CO2/kWh)
    const co2Avoided = (totalSavingsToday / currentPrice) * 0.5;
    
    return {
      totalPower,
      estimatedDailyCost,
      priceVariation,
      co2Avoided,
      totalSavings: totalSavingsToday + totalIncentivesEarned
    };
  }, [readings, currentPrice, priceForecast, totalSavingsToday, totalIncentivesEarned]);

  return (
    <FullscreenWrapper enabled>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                <Zap className="w-8 h-8 text-primary" />
                Flexibilidad Energética
              </h2>
              <p className="text-gray-400">
                Optimiza costos, participa en Demand Response y gana incentivos en tiempo real
              </p>
            </div>
            
            <button
              onClick={() => {
                const acceptedEvents = demandResponseEvents.filter(e => e.status === 'completed');
                generateSavingsReportPDF(
                  totalSavingsToday + totalIncentivesEarned,
                  acceptedEvents,
                  {
                    totalSuggestions: optimizationSuggestions.length,
                    implemented: Math.floor(optimizationSuggestions.length * 0.65) // Estimado 65% implementadas
                  }
                );
              }}
              className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-medium hover:shadow-xl hover:shadow-green-500/30 transition-all"
            >
              <FileDown className="w-5 h-5" />
              <span>Descargar Reporte de Ahorro</span>
            </button>
          </div>
        </motion.div>

        {/* Stats Cards - KPIs principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-2">
              <Zap className="w-8 h-8 text-primary" />
              <motion.div
                animate={{ rotate: stats.priceVariation > 0 ? 180 : 0 }}
                transition={{ duration: 0.5 }}
              >
                <TrendingDown className={`w-5 h-5 ${stats.priceVariation > 0 ? 'text-danger' : 'text-success'}`} />
              </motion.div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              ${currentPrice.toFixed(4)}
            </div>
            <div className="text-xs text-gray-400">Precio Actual /kWh</div>
            <div className={`text-xs font-semibold mt-1 ${stats.priceVariation > 0 ? 'text-danger' : 'text-success'}`}>
              {stats.priceVariation > 0 ? '+' : ''}{stats.priceVariation.toFixed(1)}% vs promedio
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-success/20 to-success/5 border border-success/30 rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8 text-success" />
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              ${stats.totalSavings.toFixed(2)}
            </div>
            <div className="text-xs text-gray-400">Ahorros + Incentivos Hoy</div>
            <div className="text-xs text-success font-semibold mt-1">
              ↓ {((stats.totalSavings / stats.estimatedDailyCost) * 100).toFixed(1)}% costo diario
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-warning/20 to-warning/5 border border-warning/30 rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-8 h-8 text-warning" />
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {stats.totalPower.toFixed(1)}
            </div>
            <div className="text-xs text-gray-400">kW Consumo Actual</div>
            <div className="text-xs text-gray-400 mt-1">
              ≈ ${(stats.totalPower * currentPrice).toFixed(2)}/hora
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-danger/20 to-danger/5 border border-danger/30 rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8 text-danger" />
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              ${stats.estimatedDailyCost.toFixed(0)}
            </div>
            <div className="text-xs text-gray-400">Costo Diario Proyectado</div>
            <div className="text-xs text-gray-400 mt-1">
              ≈ ${(stats.estimatedDailyCost * 30).toFixed(0)}/mes
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-green-500/20 to-green-500/5 border border-green-500/30 rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-2">
              <Leaf className="w-8 h-8 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {stats.co2Avoided.toFixed(1)}
            </div>
            <div className="text-xs text-gray-400">kg CO₂ Evitado Hoy</div>
            <div className="text-xs text-green-500 font-semibold mt-1">
              🌱 Impacto sostenible
            </div>
          </motion.div>
        </div>

        {/* Gráfico de Precios de Energía */}
        <GlassPanel glow>
          <div className="p-6">
            <EnergyPriceChart />
          </div>
        </GlassPanel>

        {/* Layout de 2 columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sugerencias de Optimización */}
          <GlassPanel>
            <div className="p-6">
              <OptimizationSuggestions />
            </div>
          </GlassPanel>

          {/* Panel de Demand Response */}
          <GlassPanel>
            <div className="p-6">
              <DemandResponsePanel />
            </div>
          </GlassPanel>
        </div>

        {/* Banner informativo */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-primary/20 via-secondary/20 to-purple-500/20 border border-primary/30 rounded-2xl p-6"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary/20 rounded-xl">
              <Zap className="w-8 h-8 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2">
                💡 ¿Por qué la Flexibilidad Energética es el futuro?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div className="bg-white/5 rounded-lg p-4">
                  <h4 className="font-semibold text-primary mb-2">📉 Reduce Costos</h4>
                  <p className="text-sm text-gray-300">
                    Ahorra 25-40% en factura eléctrica consumiendo cuando la energía es más barata
                  </p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <h4 className="font-semibold text-success mb-2">💰 Genera Ingresos</h4>
                  <p className="text-sm text-gray-300">
                    Gana incentivos participando en programas de Demand Response de la red
                  </p>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <h4 className="font-semibold text-green-500 mb-2">🌱 Sostenibilidad</h4>
                  <p className="text-sm text-gray-300">
                    Consume más energía renovable y reduce tu huella de carbono
                  </p>
                </div>
              </div>
              <div className="mt-4 p-4 bg-warning/10 border border-warning/30 rounded-lg">
                <p className="text-sm text-gray-300">
                  <strong className="text-warning">⚡ Dato McKinsey 2025:</strong> La flexibilidad energética 
                  representa una oportunidad de <strong>€8 billones</strong> en Europa. Las empresas industriales 
                  que adoptan estas tecnologías pueden <strong>reducir costos hasta 40%</strong> y generar ingresos 
                  adicionales vendiendo flexibilidad a la red eléctrica.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </FullscreenWrapper>
  );
}
