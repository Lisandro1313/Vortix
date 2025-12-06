import { motion } from 'framer-motion';
import { ArrowDown, ArrowUp } from 'lucide-react';

interface ComparisonMetric {
  label: string;
  current: number;
  previous: number;
  unit: string;
  format?: 'number' | 'percentage' | 'currency';
}

interface PeriodComparatorProps {
  metrics: ComparisonMetric[];
  currentPeriod: string;
  previousPeriod: string;
}

export function PeriodComparator({ metrics, currentPeriod, previousPeriod }: PeriodComparatorProps) {
  const formatValue = (value: number, format?: string) => {
    switch (format) {
      case 'percentage':
        return `${value.toFixed(1)}%`;
      case 'currency':
        return `$${value.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`;
      default:
        return value.toFixed(1);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white">Comparativa de Períodos</h3>
          <p className="text-sm text-gray-400">{currentPeriod} vs {previousPeriod}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric, index) => {
          const change = metric.current - metric.previous;
          const changePercent = metric.previous !== 0 
            ? ((change / metric.previous) * 100) 
            : 0;
          const isPositive = change > 0;
          const isImprovement = metric.label.includes('Eficiencia') ? isPositive : !isPositive;

          return (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="bg-gradient-to-br from-darker/80 to-darker/40 border border-primary/20 rounded-xl p-5"
            >
              <h4 className="text-sm text-gray-400 mb-3">{metric.label}</h4>
              
              {/* Valores actuales y anteriores */}
              <div className="flex items-end gap-3 mb-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">{currentPeriod}</p>
                  <p className="text-2xl font-bold text-white">
                    {formatValue(metric.current, metric.format)} {metric.unit}
                  </p>
                </div>
                <div className="pb-1">
                  <p className="text-xs text-gray-500 mb-1">{previousPeriod}</p>
                  <p className="text-lg text-gray-400">
                    {formatValue(metric.previous, metric.format)} {metric.unit}
                  </p>
                </div>
              </div>

              {/* Cambio y porcentaje */}
              <div className={`flex items-center gap-2 text-sm font-medium ${
                isImprovement ? 'text-success' : 'text-danger'
              }`}>
                {isPositive ? (
                  <ArrowUp className="w-4 h-4" />
                ) : (
                  <ArrowDown className="w-4 h-4" />
                )}
                <span>
                  {Math.abs(changePercent).toFixed(1)}%
                </span>
                <span className="text-gray-500">
                  ({isPositive ? '+' : ''}{formatValue(change, metric.format)} {metric.unit})
                </span>
              </div>

              {/* Barra de progreso visual */}
              <div className="mt-4 h-2 bg-darker rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(Math.abs(changePercent), 100)}%` }}
                  transition={{ delay: index * 0.1 + 0.3, duration: 0.5 }}
                  className={`h-full rounded-full ${
                    isImprovement 
                      ? 'bg-gradient-to-r from-success to-success/50' 
                      : 'bg-gradient-to-r from-danger to-danger/50'
                  }`}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
