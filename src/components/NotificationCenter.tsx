import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, AlertCircle, Info, CheckCircle } from 'lucide-react';
import { useDataStore } from '../store/dataStore';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const { alerts } = useDataStore();

  // Convertir alerts a formato flat y limitar a las últimas 10
  const flatAlerts = alerts
    .flatMap((reading) => 
      reading.alerts?.map((alert: any) => ({
        id: `${reading.machine_id}-${alert.type}-${reading.timestamp}`,
        machineName: reading.machine_name,
        message: alert.message,
        severity: alert.severity,
        timestamp: reading.timestamp,
      })) || []
    )
    .slice(0, 10); // Máximo 10 en el historial

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5 text-danger" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-warning" />;
      case 'info':
        return <Info className="w-5 h-5 text-primary" />;
      default:
        return <CheckCircle className="w-5 h-5 text-success" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-danger/10 border-danger/30';
      case 'warning':
        return 'bg-warning/10 border-warning/30';
      case 'info':
        return 'bg-primary/10 border-primary/30';
      default:
        return 'bg-success/10 border-success/30';
    }
  };

  const formatTime = (timestamp: Date) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Ahora';
    if (diffMins < 60) return `Hace ${diffMins} min`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Hace ${diffHours}h`;
    
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-screen w-full max-w-md bg-vortix-dark border-l border-gray-800 z-50 shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-800 bg-gradient-to-r from-vortix-dark to-vortix-darker">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-bold text-white">Centro de Notificaciones</h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              <p className="text-sm text-gray-400">
                {flatAlerts.length} {flatAlerts.length === 1 ? 'alerta' : 'alertas'} recientes (máx. 10)
              </p>
            </div>

            {/* Alerts List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {flatAlerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <CheckCircle className="w-16 h-16 text-success mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold text-white mb-2">Todo en Orden</h3>
                  <p className="text-sm text-gray-400">No hay alertas en este momento</p>
                </div>
              ) : (
                flatAlerts.map((alert, index) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`border rounded-xl p-4 ${getSeverityColor(alert.severity)} backdrop-blur-sm`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        {getSeverityIcon(alert.severity)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className="text-sm font-semibold text-white truncate">
                            {alert.machineName}
                          </h4>
                          <span className="text-xs text-gray-400 flex-shrink-0">
                            {formatTime(alert.timestamp)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-300">{alert.message}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            alert.severity === 'critical' ? 'bg-danger/20 text-danger' :
                            alert.severity === 'warning' ? 'bg-warning/20 text-warning' :
                            alert.severity === 'info' ? 'bg-primary/20 text-primary' :
                            'bg-success/20 text-success'
                          }`}>
                            {alert.severity === 'critical' ? 'Crítico' :
                             alert.severity === 'warning' ? 'Advertencia' :
                             alert.severity === 'info' ? 'Info' : 'Normal'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer con estadísticas */}
            <div className="p-4 border-t border-gray-800 bg-vortix-darker">
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center">
                  <div className="text-xl font-bold text-danger">
                    {flatAlerts.filter(a => a.severity === 'critical').length}
                  </div>
                  <div className="text-xs text-gray-400">Críticas</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-warning">
                    {flatAlerts.filter(a => a.severity === 'warning').length}
                  </div>
                  <div className="text-xs text-gray-400">Advertencias</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-primary">
                    {flatAlerts.filter(a => a.severity === 'info').length}
                  </div>
                  <div className="text-xs text-gray-400">Info</div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
