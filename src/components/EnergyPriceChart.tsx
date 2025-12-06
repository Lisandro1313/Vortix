import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Zap, DollarSign, Activity } from 'lucide-react';
import { useEnergyPricingStore } from '../store/energyPricingStore';
import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

export function EnergyPriceChart() {
  const { priceForecast, currentPrice } = useEnergyPricingStore();

  const chartData = useMemo(() => {
    return priceForecast.slice(0, 24).map(p => ({
      time: p.timestamp.getHours() + ':00',
      price: p.price,
      demand: p.demand,
      renewable: p.renewablePercentage
    }));
  }, [priceForecast]);

  const priceStats = useMemo(() => {
    const prices = priceForecast.slice(0, 24).map(p => p.price);
    const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const peakHour = priceForecast.find(p => p.price === maxPrice);
    const offPeakHour = priceForecast.find(p => p.price === minPrice);
    
    return {
      avg: avgPrice,
      min: minPrice,
      max: maxPrice,
      current: currentPrice,
      peakTime: peakHour?.timestamp.getHours() || 0,
      offPeakTime: offPeakHour?.timestamp.getHours() || 0,
      savingsPotential: (maxPrice - minPrice) * 100 // Asumiendo 100kW consumo
    };
  }, [priceForecast, currentPrice]);

  const getPriceStatus = () => {
    const { avg, current } = priceStats;
    if (current > avg * 1.3) return { status: 'Muy Alto', color: 'text-danger', icon: TrendingUp };
    if (current > avg * 1.1) return { status: 'Alto', color: 'text-warning', icon: TrendingUp };
    if (current < avg * 0.8) return { status: 'Muy Bajo', color: 'text-success', icon: TrendingDown };
    if (current < avg * 0.9) return { status: 'Bajo', color: 'text-success', icon: TrendingDown };
    return { status: 'Normal', color: 'text-gray-400', icon: Activity };
  };

  const priceStatus = getPriceStatus();
  const StatusIcon = priceStatus.icon;

  return (
    <div className="space-y-6">
      {/* Header con precio actual */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white mb-1">Precio de Energía en Tiempo Real</h3>
          <p className="text-sm text-gray-400">Próximas 24 horas con predicción de demanda</p>
        </div>
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-right"
        >
          <div className="text-3xl font-bold text-primary flex items-center gap-2">
            <DollarSign className="w-8 h-8" />
            {currentPrice.toFixed(4)}
            <span className="text-lg text-gray-400">/kWh</span>
          </div>
          <div className={`flex items-center gap-2 ${priceStatus.color} text-sm font-medium`}>
            <StatusIcon className="w-4 h-4" />
            {priceStatus.status}
          </div>
        </motion.div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-success/10 border border-success/30 rounded-xl p-4">
          <div className="text-xs text-success mb-1">Precio Mínimo</div>
          <div className="text-xl font-bold text-white">${priceStats.min.toFixed(4)}</div>
          <div className="text-xs text-gray-400">{priceStats.offPeakTime}:00 hrs</div>
        </div>

        <div className="bg-danger/10 border border-danger/30 rounded-xl p-4">
          <div className="text-xs text-danger mb-1">Precio Máximo</div>
          <div className="text-xl font-bold text-white">${priceStats.max.toFixed(4)}</div>
          <div className="text-xs text-gray-400">{priceStats.peakTime}:00 hrs</div>
        </div>

        <div className="bg-primary/10 border border-primary/30 rounded-xl p-4">
          <div className="text-xs text-primary mb-1">Precio Promedio</div>
          <div className="text-xl font-bold text-white">${priceStats.avg.toFixed(4)}</div>
          <div className="text-xs text-gray-400">24h</div>
        </div>

        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4">
          <div className="text-xs text-warning mb-1">Ahorro Potencial</div>
          <div className="text-xl font-bold text-white">${priceStats.savingsPotential.toFixed(0)}</div>
          <div className="text-xs text-gray-400">Optimizando horarios</div>
        </div>
      </div>

      {/* Gráfico de precios */}
      <div className="bg-darker/50 border border-primary/20 rounded-xl p-6">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0066ff" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#0066ff" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis 
              dataKey="time" 
              stroke="#94a3b8"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#94a3b8"
              style={{ fontSize: '12px' }}
              tickFormatter={(value) => `$${value.toFixed(2)}`}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1e293b', 
                border: '1px solid #334155',
                borderRadius: '8px'
              }}
              formatter={(value: number) => [`$${value.toFixed(4)}/kWh`, 'Precio']}
            />
            <ReferenceLine 
              y={priceStats.avg} 
              stroke="#94a3b8" 
              strokeDasharray="3 3"
              label={{ value: 'Promedio', fill: '#94a3b8', fontSize: 12 }}
            />
            <Area 
              type="monotone" 
              dataKey="price" 
              stroke="#0066ff" 
              strokeWidth={2}
              fill="url(#priceGradient)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Leyenda de demanda */}
      <div className="flex items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-success"></div>
          <span className="text-gray-400">Demanda Baja</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-warning"></div>
          <span className="text-gray-400">Demanda Media</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-danger"></div>
          <span className="text-gray-400">Demanda Alta</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-critical animate-pulse"></div>
          <span className="text-gray-400">Demanda Crítica</span>
        </div>
      </div>

      {/* Recomendación inteligente */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/30 rounded-xl p-4"
      >
        <div className="flex items-start gap-3">
          <Zap className="w-5 h-5 text-primary mt-0.5" />
          <div className="flex-1">
            <h4 className="font-semibold text-white mb-1">💡 Recomendación Inteligente</h4>
            <p className="text-sm text-gray-300">
              {priceStatus.status === 'Muy Alto' || priceStatus.status === 'Alto' 
                ? `⚠️ Precio elevado. Considera reducir consumo de máquinas no críticas. Próximo precio bajo a las ${priceStats.offPeakTime}:00 hrs.`
                : priceStatus.status === 'Muy Bajo' || priceStatus.status === 'Bajo'
                ? `✅ Momento óptimo para operaciones intensivas. Aprovechar hasta las ${priceStats.peakTime}:00 hrs.`
                : `ℹ️ Precio estable. Monitorear pico a las ${priceStats.peakTime}:00 hrs ($${priceStats.max.toFixed(4)}/kWh).`
              }
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
