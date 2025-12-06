import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, Power, Clock, TrendingDown, CheckCircle, AlertCircle, Zap } from 'lucide-react';
import { useEnergyPricingStore } from '../store/energyPricingStore';
import { useDataStore } from '../store/dataStore';
import { useEffect } from 'react';
import toast from 'react-hot-toast';

export function OptimizationSuggestions() {
  const { optimizationSuggestions, implementSuggestion, calculatePotentialSavings, generateOptimizationSuggestions } = useEnergyPricingStore();
  const { readings } = useDataStore();

  // Generar sugerencias cada 5 minutos para que sean legibles
  useEffect(() => {
    // Generar al montar
    const totalConsumption = readings.reduce((sum, r) => sum + r.power, 0) / 1000;
    generateOptimizationSuggestions(totalConsumption);

    // Generar cada 5 minutos
    const interval = setInterval(() => {
      const totalConsumption = readings.reduce((sum, r) => sum + r.power, 0) / 1000;
      generateOptimizationSuggestions(totalConsumption);
    }, 300000); // 5 minutos

    return () => clearInterval(interval);
  }, [generateOptimizationSuggestions]); // Removido 'readings' para evitar regeneración constante

  const potentialSavings = calculatePotentialSavings();
  const pendingSuggestions = optimizationSuggestions.filter(s => !s.implementedAt);
  const implementedSuggestions = optimizationSuggestions.filter(s => s.implementedAt);

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'shutdown': return Power;
      case 'reduce': return TrendingDown;
      case 'shift': return Clock;
      default: return Zap;
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'shutdown': return 'Apagar Temporalmente';
      case 'reduce': return 'Reducir Potencia';
      case 'shift': return 'Desplazar Operación';
      case 'maintain': return 'Mantener';
      default: return action;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'shutdown': return 'border-danger bg-danger/10 text-danger';
      case 'reduce': return 'border-warning bg-warning/10 text-warning';
      case 'shift': return 'border-primary bg-primary/10 text-primary';
      default: return 'border-gray-600 bg-gray-800/50 text-gray-400';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-danger text-white';
      case 'high': return 'bg-warning text-dark';
      case 'medium': return 'bg-primary text-white';
      default: return 'bg-gray-600 text-white';
    }
  };

  const handleImplement = (suggestionId: string) => {
    const suggestion = optimizationSuggestions.find(s => s.id === suggestionId);
    if (suggestion) {
      implementSuggestion(suggestionId);
      toast.success(
        `✅ ${getActionLabel(suggestion.action)} implementado en ${suggestion.machineName}. Ahorro: $${suggestion.savingsPerHour.toFixed(2)}/h`,
        { duration: 4000 }
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header con ahorro potencial */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white mb-1 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-warning" />
            Optimización Automática
          </h3>
          <p className="text-sm text-gray-400">Recomendaciones basadas en IA para maximizar ahorros</p>
        </div>
        {potentialSavings > 0 && (
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="bg-gradient-to-r from-warning/20 to-primary/20 border border-warning/30 rounded-xl px-6 py-3"
          >
            <div className="text-xs text-warning mb-1">Ahorro Potencial/Hora</div>
            <div className="text-2xl font-bold text-white">${potentialSavings.toFixed(2)}</div>
          </motion.div>
        )}
      </div>

      {/* Sugerencias pendientes */}
      {pendingSuggestions.length > 0 ? (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-white flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-warning" />
            Sugerencias Activas ({pendingSuggestions.length})
          </h4>
          <AnimatePresence>
            {pendingSuggestions.map((suggestion, index) => {
              const ActionIcon = getActionIcon(suggestion.action);
              
              return (
                <motion.div
                  key={suggestion.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 100 }}
                  transition={{ delay: index * 0.1 }}
                  className={`border rounded-xl p-4 ${getActionColor(suggestion.action)}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="p-2 bg-white/10 rounded-lg">
                        <ActionIcon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h5 className="font-semibold text-white">{suggestion.machineName}</h5>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getPriorityColor(suggestion.priority)}`}>
                            {suggestion.priority.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-300 mb-2">{suggestion.reason}</p>
                        <div className="flex items-center gap-4 text-xs">
                          <div className="flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            <span className="font-medium">{getActionLabel(suggestion.action)}</span>
                          </div>
                          <div className="text-success font-bold">
                            Ahorro: ${suggestion.savingsPerHour.toFixed(2)}/hora
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleImplement(suggestion.id)}
                    className="w-full bg-gradient-to-r from-success to-primary hover:from-success/80 hover:to-primary/80 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Implementar Ahora
                  </motion.button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        <div className="bg-darker/50 border border-gray-700 rounded-xl p-8 text-center">
          <Lightbulb className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No hay sugerencias en este momento</p>
          <p className="text-sm text-gray-500 mt-1">Tu consumo está optimizado para las condiciones actuales</p>
        </div>
      )}

      {/* Sugerencias implementadas recientemente */}
      {implementedSuggestions.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-white flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-success" />
            Implementadas Recientemente ({implementedSuggestions.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {implementedSuggestions.slice(0, 4).map((suggestion, index) => {
              const ActionIcon = getActionIcon(suggestion.action);
              
              return (
                <motion.div
                  key={suggestion.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-success/10 border border-success/30 rounded-lg p-3"
                >
                  <div className="flex items-start gap-2 mb-2">
                    <CheckCircle className="w-4 h-4 text-success mt-0.5" />
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-white">{suggestion.machineName}</div>
                      <div className="text-xs text-gray-400">{getActionLabel(suggestion.action)}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">
                      {suggestion.implementedAt?.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-success font-bold">
                      +${suggestion.savingsPerHour.toFixed(2)}/h
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Explicación del sistema */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/30 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-warning" />
          ¿Cómo funciona la Optimización Automática?
        </h4>
        <div className="space-y-2 text-xs text-gray-300">
          <p>
            🤖 <strong>IA en tiempo real</strong> analiza precios de energía, demanda de la red y tu consumo actual.
          </p>
          <p>
            💡 <strong>Genera sugerencias</strong> específicas para cada máquina basadas en prioridad de producción.
          </p>
          <p>
            💰 <strong>Maximiza ahorros</strong> sin comprometer operaciones críticas. Puedes aceptar o rechazar cada recomendación.
          </p>
          <p className="text-primary font-semibold mt-3">
            ⚡ Empresas similares ahorran entre 25-40% en costos energéticos usando estas optimizaciones.
          </p>
        </div>
      </div>
    </div>
  );
}
