import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface HeatmapProps {
  data: Array<{ hour: number; day: string; value: number }>;
  title: string;
}

export function Heatmap({ data, title }: HeatmapProps) {
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const maxValue = useMemo(() => Math.max(...data.map(d => d.value)), [data]);

  const getColor = (value: number) => {
    const intensity = value / maxValue;
    if (intensity > 0.8) return 'bg-danger';
    if (intensity > 0.6) return 'bg-warning';
    if (intensity > 0.4) return 'bg-primary';
    if (intensity > 0.2) return 'bg-secondary';
    return 'bg-gray-700';
  };

  const getOpacity = (value: number) => {
    return (value / maxValue) * 0.9 + 0.1;
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <div className="flex gap-2">
        {/* Day labels */}
        <div className="flex flex-col gap-1 justify-start pt-6">
          {days.map(day => (
            <div key={day} className="h-4 text-xs text-gray-400 flex items-center">
              {day}
            </div>
          ))}
        </div>
        
        {/* Heatmap grid */}
        <div className="flex-1 overflow-x-auto">
          <div className="flex gap-1">
            {hours.map(hour => (
              <div key={hour} className="flex flex-col gap-1">
                <div className="h-6 text-[10px] text-gray-400 flex items-center justify-center">
                  {hour}h
                </div>
                {days.map((day, dayIndex) => {
                  const cellData = data.find(d => d.hour === hour && d.day === day);
                  const value = cellData?.value || 0;
                  
                  return (
                    <motion.div
                      key={`${day}-${hour}`}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: getOpacity(value) }}
                      transition={{ delay: (hour + dayIndex) * 0.01 }}
                      whileHover={{ scale: 1.2, zIndex: 10 }}
                      className={`w-4 h-4 rounded ${getColor(value)} cursor-pointer relative group`}
                      title={`${day} ${hour}:00 - ${value.toFixed(0)}kW`}
                    >
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-darker/90 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                        {value.toFixed(1)} kW
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-gray-400">
        <span>Menos</span>
        <div className="flex gap-1">
          <div className="w-4 h-4 rounded bg-gray-700" />
          <div className="w-4 h-4 rounded bg-secondary opacity-50" />
          <div className="w-4 h-4 rounded bg-primary opacity-70" />
          <div className="w-4 h-4 rounded bg-warning opacity-80" />
          <div className="w-4 h-4 rounded bg-danger" />
        </div>
        <span>Más</span>
      </div>
    </div>
  );
}
