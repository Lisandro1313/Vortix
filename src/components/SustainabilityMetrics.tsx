import { motion } from 'framer-motion';
import { Leaf, Droplets, Wind, Zap } from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

export function SustainabilityMetrics() {
  const metrics = [
    {
      icon: Leaf,
      label: 'Emisiones CO₂',
      value: '142.5',
      unit: 'ton/mes',
      change: -12.3,
      color: 'success',
      description: 'Reducción vs. mes anterior'
    },
    {
      icon: Zap,
      label: 'Eficiencia Energética',
      value: '87.3',
      unit: '%',
      change: 5.2,
      color: 'primary',
      description: 'Score de eficiencia'
    },
    {
      icon: Droplets,
      label: 'Ahorro de Agua',
      value: '1,247',
      unit: 'L/día',
      change: 8.7,
      color: 'secondary',
      description: 'Por refrigeración eficiente'
    },
    {
      icon: Wind,
      label: 'Energía Renovable',
      value: '34.2',
      unit: '%',
      change: 15.4,
      color: 'success',
      description: 'Del consumo total'
    }
  ];

  const costData = {
    labels: ['Energía Consumida', 'Energía Ahorrada', 'Potencial de Ahorro'],
    datasets: [{
      data: [65, 25, 10],
      backgroundColor: [
        'rgba(255, 51, 102, 0.8)',
        'rgba(0, 255, 136, 0.8)',
        'rgba(255, 184, 0, 0.8)',
      ],
      borderColor: ['#FF3366', '#00FF88', '#FFB800'],
      borderWidth: 2,
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#9CA3AF',
          font: { size: 12 },
          padding: 15
        }
      },
      tooltip: {
        backgroundColor: '#0A0E27',
        borderColor: '#0066FF',
        borderWidth: 1,
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 12,
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-br from-success/20 to-secondary/20 rounded-xl">
          <Leaf className="w-6 h-6 text-success" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Métricas de Sostenibilidad</h2>
          <p className="text-sm text-gray-400">Impacto ambiental y eficiencia energética</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          const isPositive = metric.change > 0;
          
          return (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-gradient-to-br from-darker/80 to-darker/40 border border-success/20 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className={`p-2.5 bg-${metric.color}/10 rounded-lg`}>
                  <Icon className={`w-5 h-5 text-${metric.color}`} />
                </div>
                <span className={`text-sm font-medium ${isPositive ? 'text-success' : 'text-danger'}`}>
                  {isPositive ? '+' : ''}{metric.change}%
                </span>
              </div>

              <div>
                <p className="text-xs text-gray-400 mb-1">{metric.label}</p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold text-white">{metric.value}</span>
                  <span className="text-xs text-gray-500">{metric.unit}</span>
                </div>
              </div>

              <p className="text-xs text-gray-500">{metric.description}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Cost breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-darker/50 border border-primary/20 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Distribución de Consumo</h3>
          <div className="h-64">
            <Doughnut data={costData} options={chartOptions} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-darker/50 border border-primary/20 rounded-xl p-6 space-y-4"
        >
          <h3 className="text-lg font-semibold text-white">Análisis de Costos</h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-danger/10 rounded-lg">
              <div>
                <p className="text-sm text-gray-400">Costo Actual Mensual</p>
                <p className="text-2xl font-bold text-white">$24,850</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">USD</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-success/10 rounded-lg">
              <div>
                <p className="text-sm text-gray-400">Ahorro Proyectado</p>
                <p className="text-2xl font-bold text-success">$3,720</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-success font-medium">-15%</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-warning/10 rounded-lg">
              <div>
                <p className="text-sm text-gray-400">Potencial Adicional</p>
                <p className="text-2xl font-bold text-warning">$2,485</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-warning font-medium">-10%</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <p className="text-xs text-gray-400 leading-relaxed">
              💡 Con las optimizaciones recomendadas, podrías ahorrar hasta <span className="text-success font-semibold">$6,205 USD/mes</span> (25% reducción)
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
