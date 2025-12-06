import { motion, AnimatePresence } from 'framer-motion';
import { Bell, DollarSign, Zap, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { useEnergyPricingStore } from '../store/energyPricingStore';
import toast from 'react-hot-toast';

export function DemandResponsePanel() {
  const { demandResponseEvents, totalIncentivesEarned } = useEnergyPricingStore();

  const activeEvents = demandResponseEvents.filter(e => e.status === 'pending' || e.status === 'active');
  const completedEvents = demandResponseEvents.filter(e => e.status === 'completed');

  const handleAcceptEvent = (eventId: string) => {
    const event = demandResponseEvents.find(e => e.id === eventId);
    if (event) {
      toast.success(`✅ Participación confirmada. Incentivo: $${event.incentive.toFixed(2)}`);
    }
  };

  const handleRejectEvent = (_eventId: string) => {
    toast.error('❌ Evento rechazado');
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'peak_shaving': return Zap;
      case 'load_shifting': return Clock;
      case 'emergency_reduction': return AlertTriangle;
      default: return Bell;
    }
  };

  const getEventColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-danger bg-danger/10';
      case 'high': return 'border-warning bg-warning/10';
      case 'medium': return 'border-primary bg-primary/10';
      default: return 'border-gray-600 bg-gray-800/50';
    }
  };

  const getEventLabel = (type: string) => {
    switch (type) {
      case 'peak_shaving': return 'Reducción de Pico';
      case 'load_shifting': return 'Desplazamiento de Carga';
      case 'emergency_reduction': return 'Reducción de Emergencia';
      default: return 'Evento DR';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header con incentivos ganados */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white mb-1">Demand Response (DR)</h3>
          <p className="text-sm text-gray-400">Participa y gana incentivos por reducir consumo</p>
        </div>
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="bg-gradient-to-r from-success/20 to-primary/20 border border-success/30 rounded-xl px-6 py-3"
        >
          <div className="text-xs text-success mb-1">Incentivos Ganados Hoy</div>
          <div className="text-2xl font-bold text-white flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-success" />
            {totalIncentivesEarned.toFixed(2)}
          </div>
        </motion.div>
      </div>

      {/* Eventos activos/pendientes */}
      {activeEvents.length > 0 ? (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-white flex items-center gap-2">
            <Bell className="w-4 h-4 text-warning animate-pulse" />
            Eventos Activos ({activeEvents.length})
          </h4>
          <AnimatePresence>
            {activeEvents.map((event, index) => {
              const EventIcon = getEventIcon(event.type);
              const timeUntilStart = Math.floor((event.startTime.getTime() - Date.now()) / 60000);
              const duration = Math.floor((event.endTime.getTime() - event.startTime.getTime()) / 60000);
              
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1 }}
                  className={`border rounded-xl p-4 ${getEventColor(event.severity)}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-white/10 rounded-lg">
                        <EventIcon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h5 className="font-semibold text-white">{getEventLabel(event.type)}</h5>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {event.status === 'pending' ? `Inicia en ${timeUntilStart} min` : 'En curso'}
                        </p>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      event.severity === 'critical' ? 'bg-danger text-white' :
                      event.severity === 'high' ? 'bg-warning text-dark' :
                      'bg-primary text-white'
                    }`}>
                      {event.severity.toUpperCase()}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <div className="text-xs text-gray-400">Reducción Objetivo</div>
                      <div className="text-lg font-bold text-white">{event.targetReduction.toFixed(0)} kW</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400">Duración</div>
                      <div className="text-lg font-bold text-white">{duration} min</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400">Incentivo</div>
                      <div className="text-lg font-bold text-success">${event.incentive.toFixed(0)}</div>
                    </div>
                  </div>

                  {event.status === 'pending' && (
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleAcceptEvent(event.id)}
                        className="flex-1 bg-success hover:bg-success/80 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Aceptar Participación
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleRejectEvent(event.id)}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium text-sm"
                      >
                        <XCircle className="w-4 h-4" />
                      </motion.button>
                    </div>
                  )}

                  {event.status === 'active' && (
                    <div className="bg-success/20 border border-success/30 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-success text-sm font-medium">
                        <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                        Participando activamente - Reducción actual: {event.actualReduction || 0} kW
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        <div className="bg-darker/50 border border-gray-700 rounded-xl p-8 text-center">
          <Bell className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No hay eventos de Demand Response activos</p>
          <p className="text-sm text-gray-500 mt-1">Te notificaremos cuando haya oportunidades de participación</p>
        </div>
      )}

      {/* Resumen de participaciones completadas */}
      {completedEvents.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-white flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-success" />
            Eventos Completados ({completedEvents.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {completedEvents.slice(0, 6).map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="bg-darker/50 border border-success/30 rounded-lg p-3"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400">{getEventLabel(event.type)}</span>
                  <CheckCircle className="w-4 h-4 text-success" />
                </div>
                <div className="text-lg font-bold text-success">+${event.incentive.toFixed(0)}</div>
                <div className="text-xs text-gray-500">
                  {event.startTime.toLocaleDateString()} • {event.targetReduction.toFixed(0)} kW reducidos
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Información explicativa */}
      <div className="bg-primary/10 border border-primary/30 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-white mb-2">¿Qué es Demand Response?</h4>
        <p className="text-xs text-gray-300 mb-3">
          Es un programa donde tu empresa GANA DINERO por reducir consumo eléctrico durante picos de demanda. 
          Ayudas a estabilizar la red eléctrica y recibes incentivos económicos.
        </p>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="bg-white/5 rounded-lg p-2">
            <div className="text-primary font-semibold mb-1">1. Notificación</div>
            <div className="text-gray-400">Recibes alerta de evento DR</div>
          </div>
          <div className="bg-white/5 rounded-lg p-2">
            <div className="text-primary font-semibold mb-1">2. Reducción</div>
            <div className="text-gray-400">Reduces consumo según objetivo</div>
          </div>
          <div className="bg-white/5 rounded-lg p-2">
            <div className="text-primary font-semibold mb-1">3. Incentivo</div>
            <div className="text-gray-400">Recibes pago por participar</div>
          </div>
        </div>
      </div>
    </div>
  );
}
