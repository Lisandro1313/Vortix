import { motion } from 'framer-motion';
import { AlertTriangle, Clock, TrendingUp, Zap } from 'lucide-react';
import { useMemo } from 'react';

interface Event {
  id: string;
  type: 'alert' | 'system' | 'action';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  description: string;
  timestamp: Date;
  machineId?: number;
  machineName?: string;
}

interface TimelineProps {
  events: Event[];
}

export function Timeline({ events }: TimelineProps) {
  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [events]);

  const getIcon = (type: Event['type']) => {
    switch (type) {
      case 'alert': return AlertTriangle;
      case 'system': return Zap;
      case 'action': return TrendingUp;
      default: return Clock;
    }
  };

  const getColor = (severity: Event['severity']) => {
    switch (severity) {
      case 'critical': return 'bg-danger text-white';
      case 'warning': return 'bg-warning text-dark';
      case 'info': return 'bg-primary text-white';
      default: return 'bg-gray-600 text-white';
    }
  };

  return (
    <div className="relative">
      {/* Línea vertical del timeline */}
      <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-secondary to-transparent" />

      <div className="space-y-4">
        {sortedEvents.map((event, index) => {
          const Icon = getIcon(event.type);
          
          return (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="relative pl-20"
            >
              {/* Icono del evento */}
              <div className={`absolute left-4 w-8 h-8 rounded-full flex items-center justify-center ${getColor(event.severity)} shadow-lg`}>
                <Icon className="w-4 h-4" />
              </div>

              {/* Contenido del evento */}
              <motion.div
                whileHover={{ x: 5 }}
                className="bg-darker/50 border border-white/10 rounded-xl p-4 hover:border-primary/30 transition-all"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-white text-sm">{event.title}</h4>
                    {event.machineName && (
                      <p className="text-xs text-gray-500 mt-0.5">{event.machineName}</p>
                    )}
                  </div>
                  <span className="text-xs text-gray-400">
                    {event.timestamp.toLocaleTimeString('es-ES', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                </div>
                <p className="text-sm text-gray-300">{event.description}</p>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {sortedEvents.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No hay eventos recientes</p>
        </div>
      )}
    </div>
  );
}
