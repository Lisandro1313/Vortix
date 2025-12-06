import { Brain, AlertTriangle, Clock, Wrench, TrendingUp, ChevronRight, FileText } from 'lucide-react';
import { usePowerQualityStore } from '../store/powerQualityStore';
import { motion } from 'framer-motion';
import { generateWorkOrderPDF } from '../utils/pdfGenerator';
import { SecurityAuthModal } from './SecurityAuthModal';
import { useState } from 'react';
import { notify } from './NotificationToast';

export default function FailurePredictions() {
  const { predictions } = usePowerQualityStore();
  const [authModal, setAuthModal] = useState<{
    isOpen: boolean;
    predictionData: any;
    action: string;
  } | null>(null);
  
  const getProbabilityColor = (probability: number) => {
    if (probability >= 70) {
      return {
        bg: 'bg-red-500/10',
        border: 'border-red-500/50',
        text: 'text-red-400',
        gradient: 'from-red-500 to-red-600',
        glow: 'shadow-red-500/50'
      };
    }
    if (probability >= 50) {
      return {
        bg: 'bg-orange-500/10',
        border: 'border-orange-500/50',
        text: 'text-orange-400',
        gradient: 'from-orange-500 to-orange-600',
        glow: 'shadow-orange-500/50'
      };
    }
    return {
      bg: 'bg-yellow-500/10',
      border: 'border-yellow-500/50',
      text: 'text-yellow-400',
      gradient: 'from-yellow-500 to-yellow-600',
      glow: 'shadow-yellow-500/50'
    };
  };
  
  const formatTimeToFailure = (hours: number) => {
    if (hours < 24) {
      return `${Math.floor(hours)}h`;
    }
    if (hours < 168) {
      return `${Math.floor(hours / 24)}d`;
    }
    return `${Math.floor(hours / 168)}sem`;
  };
  
  const getCriticalityLabel = (score: number) => {
    if (score >= 80) return 'Crítico';
    if (score >= 60) return 'Alto';
    if (score >= 40) return 'Medio';
    return 'Bajo';
  };
  
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">Predicciones de Fallas con IA</h3>
        </div>
        
        <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-500/10 border border-purple-500/30 rounded-lg">
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
          <span className="text-xs text-purple-400 font-medium">AI en tiempo real</span>
        </div>
      </div>
      
      {/* Info Banner */}
      <div className="p-4 bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-purple-500/10 border border-purple-500/20 rounded-lg">
        <div className="flex items-start gap-3">
          <TrendingUp className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-gray-300">
            <span className="font-semibold text-purple-400">Sistema Predictivo Activo:</span> Analizando
            patrones de degradación en calidad energética para predecir fallas 48-72 horas antes de que ocurran.
            Precisión actual: <span className="font-bold text-white">87.3%</span>
          </div>
        </div>
      </div>
      
      {/* Predictions List */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar">
        {predictions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <Brain className="w-16 h-16 mb-3 text-gray-600" />
            <p className="text-sm">Entrenando modelo predictivo...</p>
            <p className="text-xs text-gray-600 mt-1">Las predicciones aparecerán pronto</p>
          </div>
        ) : (
          predictions.map((prediction, index) => {
            const colors = getProbabilityColor(prediction.failureProbability);
            
            return (
              <motion.div
                key={prediction.equipmentId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-5 rounded-xl border ${colors.border} ${colors.bg} backdrop-blur-sm relative overflow-hidden group hover:shadow-lg transition-all duration-300`}
              >
                {/* Background gradient effect */}
                <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                
                <div className="relative z-10">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="text-white font-semibold">
                          {prediction.equipmentName}
                        </h4>
                        <span className={`px-2 py-0.5 bg-gradient-to-r ${colors.gradient} text-white text-xs font-bold rounded uppercase`}>
                          {getCriticalityLabel(prediction.criticalityScore)}
                        </span>
                      </div>
                      
                      <div className="text-xs text-gray-500">
                        ID: {prediction.equipmentId}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-xs text-gray-400 mb-1">Probabilidad de Falla</div>
                      <div className={`text-3xl font-bold ${colors.text}`}>
                        {prediction.failureProbability.toFixed(0)}%
                      </div>
                    </div>
                  </div>
                  
                  {/* Probability Bar */}
                  <div className="mb-4">
                    <div className="bg-gray-700/50 rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${prediction.failureProbability}%` }}
                        transition={{ duration: 1, delay: index * 0.1 }}
                        className={`h-full rounded-full bg-gradient-to-r ${colors.gradient}`}
                      />
                    </div>
                  </div>
                  
                  {/* Time to Failure */}
                  <div className="flex items-center gap-2 mb-4 p-3 bg-gray-800/50 rounded-lg">
                    <Clock className={`w-4 h-4 ${colors.text}`} />
                    <div className="flex-1">
                      <div className="text-xs text-gray-400">Tiempo Estimado a Falla</div>
                      <div className="text-sm font-semibold text-white">
                        {formatTimeToFailure(prediction.estimatedTimeToFailure)}
                        <span className="text-xs text-gray-500 ml-2">
                          ({prediction.estimatedTimeToFailure.toFixed(0)} horas)
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Root Cause */}
                  <div className="mb-4">
                    <div className="flex items-start gap-2 mb-2">
                      <AlertTriangle className={`w-4 h-4 ${colors.text} flex-shrink-0 mt-0.5`} />
                      <div className="flex-1">
                        <div className="text-xs text-gray-400 mb-1">Causa Raíz Identificada</div>
                        <p className="text-sm text-gray-200">
                          {prediction.rootCause}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Recommended Action */}
                  <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Wrench className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="text-xs text-blue-400 font-semibold mb-1">
                          Acción Recomendada
                        </div>
                        <p className="text-sm text-gray-200">
                          {prediction.recommendedAction}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex-1 text-xs text-gray-500">
                      Basado en {prediction.affectedByEvents.length > 0 
                        ? `${prediction.affectedByEvents.length} eventos recientes`
                        : 'análisis histórico'}
                    </div>
                    
                    <button 
                      onClick={() => {
                        setAuthModal({
                          isOpen: true,
                          predictionData: {
                            id: prediction.equipmentId,
                            machineId: parseInt(prediction.equipmentId.split('-')[1]),
                            machineName: prediction.equipmentName,
                            failureType: prediction.failureType,
                            probability: prediction.failureProbability,
                            timeToFailure: prediction.estimatedTimeToFailure,
                            rootCause: prediction.rootCause,
                            recommendedActions: [prediction.recommendedAction],
                            estimatedDowntime: Math.ceil(prediction.estimatedTimeToFailure * 0.2),
                            estimatedCost: Math.floor(50000 + prediction.failureProbability * 5000)
                          },
                          action: `Crear Orden de Trabajo - ${prediction.equipmentName}`
                        });
                      }}
                      className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r ${colors.gradient} text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 group`}
                    >
                      <FileText className="w-4 h-4" />
                      <span>Crear Orden de Trabajo</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                  
                  {/* Criticality Score */}
                  <div className="mt-4 pt-4 border-t border-gray-700/50 flex items-center justify-between">
                    <div className="text-xs text-gray-400">
                      Score de Criticidad
                    </div>
                    <div className="flex items-center gap-2">
                      {[...Array(5)].map((_, i) => (
                        <div
                          key={i}
                          className={`w-8 h-1.5 rounded-full ${
                            i < Math.floor(prediction.criticalityScore / 20)
                              ? `bg-gradient-to-r ${colors.gradient}`
                              : 'bg-gray-700'
                          }`}
                        />
                      ))}
                      <span className={`text-sm font-bold ${colors.text} ml-2`}>
                        {prediction.criticalityScore}/100
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
      
      {/* Summary Stats */}
      {predictions.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-gradient-to-br from-red-500/10 to-red-600/5 border border-red-500/20">
            <div className="text-xs text-gray-400 mb-1">Riesgo Crítico</div>
            <div className="text-2xl font-bold text-red-400">
              {predictions.filter(p => p.failureProbability >= 70).length}
            </div>
            <div className="text-xs text-gray-500 mt-1">equipos</div>
          </div>
          
          <div className="p-3 rounded-lg bg-gradient-to-br from-orange-500/10 to-orange-600/5 border border-orange-500/20">
            <div className="text-xs text-gray-400 mb-1">Riesgo Alto</div>
            <div className="text-2xl font-bold text-orange-400">
              {predictions.filter(p => p.failureProbability >= 50 && p.failureProbability < 70).length}
            </div>
            <div className="text-xs text-gray-500 mt-1">equipos</div>
          </div>
          
          <div className="p-3 rounded-lg bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20">
            <div className="text-xs text-gray-400 mb-1">Ahorro Potencial</div>
            <div className="text-2xl font-bold text-blue-400">
              ${(predictions.reduce((acc, p) => acc + (p.failureProbability * 1000), 0)).toLocaleString('es-ES', { maximumFractionDigits: 0 })}
            </div>
            <div className="text-xs text-gray-500 mt-1">evitando paradas</div>
          </div>
        </div>
      )}

      {/* Security Modal */}
      {authModal && (
        <SecurityAuthModal
          isOpen={authModal.isOpen}
          onClose={() => setAuthModal(null)}
          onAuthorize={() => {
            generateWorkOrderPDF(authModal.predictionData);
            setAuthModal(null);
            notify.success(`📄 Orden de trabajo generada para ${authModal.predictionData.machineName}`);
          }}
          action={authModal.action}
          description={`Generará una orden de trabajo para ${authModal.predictionData.failureType}`}
          criticalityLevel={
            authModal.predictionData.probability >= 70 ? 'critical' : 
            authModal.predictionData.probability >= 50 ? 'high' : 'medium'
          }
        />
      )}
    </div>
  );
}
