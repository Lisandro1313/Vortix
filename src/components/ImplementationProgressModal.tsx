import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Loader2, Zap, TrendingDown, Settings, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';

interface ImplementationProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  action: string;
  estimatedSavings?: number | string;
}

const steps = [
  { id: 1, label: 'Validando parámetros de seguridad', icon: AlertTriangle, duration: 1200 },
  { id: 2, label: 'Ajustando configuración del sistema', icon: Settings, duration: 1800 },
  { id: 3, label: 'Optimizando flujo energético', icon: Zap, duration: 2000 },
  { id: 4, label: 'Aplicando cambios en tiempo real', icon: TrendingDown, duration: 1500 },
  { id: 5, label: 'Verificando estabilidad del sistema', icon: CheckCircle2, duration: 1000 }
];

export function ImplementationProgressModal({
  isOpen,
  onClose,
  action,
  estimatedSavings
}: ImplementationProgressModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      // Reset al cerrar
      setCurrentStep(0);
      setProgress(0);
      setIsComplete(false);
      return;
    }

    // Ejecutar pasos secuencialmente
    let stepIndex = 0;
    let totalProgress = 0;

    const executeSteps = () => {
      if (stepIndex >= steps.length) {
        setIsComplete(true);
        setTimeout(() => {
          onClose();
        }, 2500);
        return;
      }

      setCurrentStep(stepIndex);
      const stepDuration = steps[stepIndex].duration;
      const progressIncrement = 100 / steps.length;

      // Animar progreso del paso actual
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev + (progressIncrement / (stepDuration / 50));
          if (newProgress >= totalProgress + progressIncrement) {
            clearInterval(progressInterval);
            return totalProgress + progressIncrement;
          }
          return newProgress;
        });
      }, 50);

      setTimeout(() => {
        clearInterval(progressInterval);
        totalProgress += progressIncrement;
        stepIndex++;
        executeSteps();
      }, stepDuration);
    };

    executeSteps();
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative w-full max-w-lg bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden"
          >
            {/* Header animado */}
            <div className="p-6 bg-gradient-to-r from-blue-500 to-purple-600">
              <motion.div
                animate={isComplete ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.5 }}
              >
                <h2 className="text-2xl font-bold text-white mb-1">
                  {isComplete ? '✅ Implementación Completada' : '⚡ Implementando Mejora'}
                </h2>
                <p className="text-sm text-white/80">{action}</p>
              </motion.div>
            </div>

            <div className="p-6">
              {/* Barra de progreso principal */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-300">Progreso Total</span>
                  <span className="text-sm font-bold text-blue-400">{Math.round(progress)}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 rounded-full"
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {/* Lista de pasos */}
              <div className="space-y-3 mb-6">
                {steps.map((step, index) => {
                  const isActive = index === currentStep;
                  const isCompleted = index < currentStep;
                  const Icon = step.icon;

                  return (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                        isActive
                          ? 'border-blue-500 bg-blue-500/10'
                          : isCompleted
                          ? 'border-green-500/50 bg-green-500/5'
                          : 'border-gray-700 bg-gray-800/50'
                      }`}
                    >
                      <div className={`flex-shrink-0 ${
                        isActive
                          ? 'text-blue-400'
                          : isCompleted
                          ? 'text-green-400'
                          : 'text-gray-500'
                      }`}>
                        {isActive ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          >
                            <Loader2 className="w-5 h-5" />
                          </motion.div>
                        ) : isCompleted ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Icon className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className={`text-sm font-medium ${
                          isActive ? 'text-white' : isCompleted ? 'text-green-400' : 'text-gray-400'
                        }`}>
                          {step.label}
                        </div>
                      </div>
                      {isCompleted && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="flex-shrink-0"
                        >
                          <CheckCircle2 className="w-4 h-4 text-green-400" />
                        </motion.div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {/* Info de ahorro estimado */}
              {estimatedSavings && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <TrendingDown className="w-6 h-6 text-green-400 flex-shrink-0" />
                    <div>
                      <div className="text-xs text-gray-400">Ahorro Estimado</div>
                      <div className="text-xl font-bold text-green-400">
                        {typeof estimatedSavings === 'number' ? `$${estimatedSavings.toFixed(2)}/hora` : estimatedSavings}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Mensaje de completado */}
              <AnimatePresence>
                {isComplete && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="mt-6 p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-6 h-6 text-green-400" />
                      <div>
                        <div className="text-sm font-semibold text-green-400">
                          ¡Implementación Exitosa!
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          Los cambios han sido aplicados y el sistema está operando normalmente
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
