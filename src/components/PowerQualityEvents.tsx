import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Zap, Activity } from 'lucide-react';
import { usePowerQualityStore, PowerQualityEvent } from '../store/powerQualityStore';
import { motion, AnimatePresence } from 'framer-motion';

export default function PowerQualityEvents() {
  const { events, resolveEvent } = usePowerQualityStore();
  const [activeEvents, setActiveEvents] = useState<PowerQualityEvent[]>([]);
  const [resolvedEvents, setResolvedEvents] = useState<PowerQualityEvent[]>([]);
  
  useEffect(() => {
    setActiveEvents(events.filter(e => !e.resolved));
    setResolvedEvents(events.filter(e => e.resolved).slice(0, 5)); // Last 5 resolved
  }, [events]);
  
  const getEventIcon = (type: PowerQualityEvent['type']) => {
    switch (type) {
      case 'voltage_sag':
      case 'voltage_swell':
        return Zap;
      case 'harmonic_spike':
        return Activity;
      case 'frequency_deviation':
        return Clock;
      case 'phase_unbalance':
        return AlertTriangle;
      case 'transient':
        return Zap;
      default:
        return AlertTriangle;
    }
  };
  
  const getSeverityColor = (severity: PowerQualityEvent['severity']) => {
    switch (severity) {
      case 'critical':
        return {
          bg: 'bg-red-500/10',
          border: 'border-red-500/50',
          text: 'text-red-400',
          badge: 'bg-red-500',
          glow: 'shadow-red-500/50'
        };
      case 'high':
        return {
          bg: 'bg-orange-500/10',
          border: 'border-orange-500/50',
          text: 'text-orange-400',
          badge: 'bg-orange-500',
          glow: 'shadow-orange-500/50'
        };
      case 'medium':
        return {
          bg: 'bg-yellow-500/10',
          border: 'border-yellow-500/50',
          text: 'text-yellow-400',
          badge: 'bg-yellow-500',
          glow: 'shadow-yellow-500/50'
        };
      case 'low':
        return {
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/50',
          text: 'text-blue-400',
          badge: 'bg-blue-500',
          glow: 'shadow-blue-500/50'
        };
    }
  };
  
  const getTypeLabel = (type: PowerQualityEvent['type']) => {
    switch (type) {
      case 'voltage_sag':
        return 'Voltage Sag';
      case 'voltage_swell':
        return 'Voltage Swell';
      case 'harmonic_spike':
        return 'Harmonic Distortion';
      case 'frequency_deviation':
        return 'Frequency Deviation';
      case 'phase_unbalance':
        return 'Phase Unbalance';
      case 'transient':
        return 'Transient';
      default:
        return type;
    }
  };
  
  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    
    if (diffSec < 60) return `Hace ${diffSec}s`;
    if (diffMin < 60) return `Hace ${diffMin}m`;
    if (diffHour < 24) return `Hace ${diffHour}h`;
    
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const handleResolve = (eventId: string) => {
    resolveEvent(eventId);
  };
  
  return (
    <div className="space-y-4">
      {/* Active Events */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-400" />
            Eventos Activos
            {activeEvents.length > 0 && (
              <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs font-bold rounded-full">
                {activeEvents.length}
              </span>
            )}
          </h3>
        </div>
        
        <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="popLayout">
            {activeEvents.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center justify-center py-8 text-gray-500"
              >
                <CheckCircle2 className="w-12 h-12 mb-2 text-green-500/50" />
                <p className="text-sm">No hay eventos activos</p>
                <p className="text-xs text-gray-600 mt-1">Calidad energética óptima</p>
              </motion.div>
            ) : (
              activeEvents.map((event, index) => {
                const Icon = getEventIcon(event.type);
                const colors = getSeverityColor(event.severity);
                
                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 rounded-lg border ${colors.border} ${colors.bg} backdrop-blur-sm relative overflow-hidden group`}
                  >
                    {/* Animated glow effect for critical events */}
                    {event.severity === 'critical' && (
                      <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-transparent to-red-500/10 animate-pulse" />
                    )}
                    
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`p-2 rounded-lg ${colors.bg} border ${colors.border}`}>
                            <Icon className={`w-4 h-4 ${colors.text}`} />
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-white text-sm">
                                {getTypeLabel(event.type)}
                              </span>
                              <span className={`px-2 py-0.5 ${colors.badge} text-white text-xs font-bold rounded uppercase`}>
                                {event.severity}
                              </span>
                            </div>
                            
                            <p className="text-sm text-gray-300 mb-2">
                              {event.description}
                            </p>
                            
                            <div className="flex items-center gap-4 text-xs text-gray-400">
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatTimestamp(event.timestamp)}
                              </div>
                              
                              {event.affectedPhases.length > 0 && (
                                <div className="flex items-center gap-1">
                                  <Zap className="w-3 h-3" />
                                  Fases: {event.affectedPhases.join(', ')}
                                </div>
                              )}
                              
                              {event.magnitude > 0 && (
                                <div className="flex items-center gap-1">
                                  <Activity className="w-3 h-3" />
                                  {event.magnitude.toFixed(1)}%
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => handleResolve(event.id)}
                          className="px-3 py-1.5 bg-gray-700/50 hover:bg-gray-600/50 text-gray-300 rounded-lg text-xs font-medium transition-all duration-200 opacity-0 group-hover:opacity-100"
                        >
                          Resolver
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </div>
      
      {/* Recently Resolved Events */}
      {resolvedEvents.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-green-400" />
            <h4 className="text-sm font-semibold text-gray-400">
              Eventos Resueltos Recientemente
            </h4>
          </div>
          
          <div className="space-y-1.5">
            {resolvedEvents.map((event, index) => {
              const Icon = getEventIcon(event.type);
              
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-3 rounded-lg bg-gray-800/30 border border-gray-700/30 backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="p-1.5 rounded bg-gray-700/50">
                        <Icon className="w-3 h-3 text-gray-400" />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-300 font-medium">
                            {getTypeLabel(event.type)}
                          </span>
                          <span className="text-xs text-gray-500">
                            • {formatTimestamp(event.timestamp)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 truncate">
                          {event.description}
                        </p>
                      </div>
                    </div>
                    
                    <CheckCircle2 className="w-4 h-4 text-green-500/50 flex-shrink-0" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
      
      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="p-3 rounded-lg bg-gradient-to-br from-red-500/10 to-red-600/5 border border-red-500/20">
          <div className="text-xs text-gray-400 mb-1">Críticos</div>
          <div className="text-2xl font-bold text-red-400">
            {activeEvents.filter(e => e.severity === 'critical').length}
          </div>
        </div>
        
        <div className="p-3 rounded-lg bg-gradient-to-br from-orange-500/10 to-orange-600/5 border border-orange-500/20">
          <div className="text-xs text-gray-400 mb-1">Altos</div>
          <div className="text-2xl font-bold text-orange-400">
            {activeEvents.filter(e => e.severity === 'high').length}
          </div>
        </div>
        
        <div className="p-3 rounded-lg bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/20">
          <div className="text-xs text-gray-400 mb-1">Medios</div>
          <div className="text-2xl font-bold text-yellow-400">
            {activeEvents.filter(e => e.severity === 'medium').length}
          </div>
        </div>
        
        <div className="p-3 rounded-lg bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/20">
          <div className="text-xs text-gray-400 mb-1">Resueltos 24h</div>
          <div className="text-2xl font-bold text-green-400">
            {resolvedEvents.length}
          </div>
        </div>
      </div>
    </div>
  );
}
