import { motion } from 'framer-motion';
import { Brain, TrendingUp, Zap, AlertCircle } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface Prediction {
  metric: string;
  current: number;
  predicted: number;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
  insight: string;
}

export function PredictiveAnalysis() {
  const predictions: Prediction[] = [
    {
      metric: 'Consumo Energético',
      current: 285.4,
      predicted: 298.7,
      confidence: 87,
      trend: 'up',
      insight: 'Incremento del 4.7% esperado en próximas 24h'
    },
    {
      metric: 'Eficiencia Operativa',
      current: 92.3,
      predicted: 94.1,
      confidence: 82,
      trend: 'up',
      insight: 'Mejora gradual detectada en últimos 7 días'
    },
    {
      metric: 'Temperatura Promedio',
      current: 68.5,
      predicted: 71.2,
      confidence: 91,
      trend: 'up',
      insight: 'Aumento normal por carga de trabajo'
    },
    {
      metric: 'Riesgo de Falla',
      current: 12,
      predicted: 8,
      confidence: 75,
      trend: 'down',
      insight: 'Mantenimiento preventivo reduciendo riesgos'
    }
  ];

  // Datos históricos y predicción
  const chartData = {
    labels: ['12h', '11h', '10h', '9h', '8h', '7h', '6h', '5h', '4h', '3h', '2h', '1h', 'Ahora', '+1h', '+2h', '+3h'],
    datasets: [
      {
        label: 'Histórico',
        data: [265, 270, 268, 275, 280, 278, 282, 285, 283, 287, 286, 284, 285.4, null, null, null],
        borderColor: '#0066FF',
        backgroundColor: 'rgba(0, 102, 255, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Predicción',
        data: [null, null, null, null, null, null, null, null, null, null, null, null, 285.4, 290.2, 294.5, 298.7],
        borderColor: '#00C9FF',
        backgroundColor: 'rgba(0, 201, 255, 0.1)',
        borderDash: [5, 5],
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        labels: {
          color: '#9CA3AF',
          font: { size: 12 }
        }
      },
      tooltip: {
        backgroundColor: '#0A0E27',
        borderColor: '#0066FF',
        borderWidth: 1,
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 12,
        displayColors: true,
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#9CA3AF', font: { size: 11 } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#9CA3AF', font: { size: 11 } }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-xl">
          <Brain className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Análisis Predictivo con IA</h2>
          <p className="text-sm text-gray-400">Basado en Machine Learning y patrones históricos</p>
        </div>
      </div>

      {/* Main chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-darker/50 border border-primary/20 rounded-2xl p-6 h-80"
      >
        <Line data={chartData} options={chartOptions} />
      </motion.div>

      {/* Predictions grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {predictions.map((pred, index) => (
          <motion.div
            key={pred.metric}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-darker/80 to-darker/40 border border-primary/20 rounded-xl p-4 space-y-3"
          >
            <div className="flex items-start justify-between">
              <h3 className="text-sm font-medium text-gray-300">{pred.metric}</h3>
              {pred.trend === 'up' ? (
                <TrendingUp className="w-4 h-4 text-success" />
              ) : pred.trend === 'down' ? (
                <AlertCircle className="w-4 h-4 text-warning" />
              ) : (
                <Zap className="w-4 h-4 text-primary" />
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{pred.predicted}</span>
                <span className="text-xs text-gray-400">kW</span>
              </div>
              <div className="text-xs text-gray-500">
                Actual: {pred.current} kW
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Confianza</span>
                <span className="text-primary font-medium">{pred.confidence}%</span>
              </div>
              <div className="w-full bg-darker rounded-full h-1.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pred.confidence}%` }}
                  transition={{ delay: index * 0.1 + 0.3, duration: 0.5 }}
                  className="bg-gradient-to-r from-primary to-secondary h-full rounded-full"
                />
              </div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">{pred.insight}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
