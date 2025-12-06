import { motion } from 'framer-motion';
import { Download, Calendar, Clock, FileSpreadsheet, FileText, Mail } from 'lucide-react';
import { useState } from 'react';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';

interface ScheduledReport {
  id: string;
  name: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  format: 'pdf' | 'excel';
  email?: string;
  lastRun?: Date;
  nextRun: Date;
  active: boolean;
}

export function ReportScheduler() {
  const [schedules, setSchedules] = useState<ScheduledReport[]>([
    {
      id: '1',
      name: 'Reporte Diario de Consumo',
      frequency: 'daily',
      format: 'pdf',
      email: 'admin@empresa.com',
      lastRun: new Date(Date.now() - 86400000),
      nextRun: new Date(Date.now() + 3600000),
      active: true
    },
    {
      id: '2',
      name: 'Análisis Semanal Completo',
      frequency: 'weekly',
      format: 'excel',
      email: 'gerencia@empresa.com',
      nextRun: new Date(Date.now() + 604800000),
      active: true
    }
  ]);

  const [showForm, setShowForm] = useState(false);

  const executeReport = (schedule: ScheduledReport) => {
    // Generar reporte según formato
    if (schedule.format === 'pdf') {
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(20);
      doc.text('VORTIX - Reporte Programado', 20, 20);
      
      doc.setFontSize(12);
      doc.text(`Nombre: ${schedule.name}`, 20, 35);
      doc.text(`Frecuencia: ${getFrequencyLabel(schedule.frequency)}`, 20, 42);
      doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, 20, 49);
      
      doc.setFontSize(10);
      doc.text('Este es un reporte generado automáticamente por el sistema VORTIX.', 20, 65);
      doc.text('Los datos se actualizan en tiempo real desde el sistema de monitoreo.', 20, 72);
      
      // Save
      doc.save(`${schedule.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast.success(`📄 Reporte PDF generado: ${schedule.name}`);
    } else {
      // Excel
      const ws = XLSX.utils.json_to_sheet([
        { 
          'Reporte': schedule.name,
          'Frecuencia': getFrequencyLabel(schedule.frequency),
          'Generado': new Date().toLocaleString('es-ES')
        }
      ]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Reporte');
      XLSX.writeFile(wb, `${schedule.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.xlsx`);
      
      toast.success(`📊 Reporte Excel generado: ${schedule.name}`);
    }
    
    // Actualizar última ejecución
    setSchedules(schedules.map(s => 
      s.id === schedule.id 
        ? { ...s, lastRun: new Date() }
        : s
    ));
  };

  const deleteReport = (scheduleId: string) => {
    setSchedules(schedules.filter(s => s.id !== scheduleId));
    toast.success('🗑️ Reporte eliminado');
  };

  const getFrequencyLabel = (freq: string) => {
    switch (freq) {
      case 'daily': return 'Diario';
      case 'weekly': return 'Semanal';
      case 'monthly': return 'Mensual';
      default: return freq;
    }
  };

  const getFrequencyIcon = (freq: string) => {
    switch (freq) {
      case 'daily': return Clock;
      case 'weekly': return Calendar;
      case 'monthly': return Calendar;
      default: return Clock;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Reportes Programados</h3>
          <p className="text-sm text-gray-400">Automatiza la generación y envío de reportes</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(!showForm)}
          className="btn-primary"
        >
          + Nuevo Reporte
        </motion.button>
      </div>

      {/* Lista de reportes programados */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {schedules.map((schedule, index) => {
          const FreqIcon = getFrequencyIcon(schedule.frequency);
          
          return (
            <motion.div
              key={schedule.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-gradient-to-br from-darker/80 to-darker/40 border border-primary/20 rounded-xl p-5"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="font-semibold text-white mb-1">{schedule.name}</h4>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <div className="flex items-center gap-1">
                      <FreqIcon className="w-3 h-3" />
                      <span>{getFrequencyLabel(schedule.frequency)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {schedule.format === 'pdf' ? (
                        <FileText className="w-3 h-3" />
                      ) : (
                        <FileSpreadsheet className="w-3 h-3" />
                      )}
                      <span>{schedule.format.toUpperCase()}</span>
                    </div>
                    {schedule.email && (
                      <div className="flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        <span>{schedule.email}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={schedule.active}
                    onChange={() => {
                      setSchedules(schedules.map(s => 
                        s.id === schedule.id ? { ...s, active: !s.active } : s
                      ));
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-success"></div>
                </label>
              </div>

              <div className="space-y-2 text-xs">
                {schedule.lastRun && (
                  <div className="flex justify-between text-gray-500">
                    <span>Última ejecución:</span>
                    <span>{schedule.lastRun.toLocaleDateString('es-ES')} {schedule.lastRun.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-400">
                  <span>Próxima ejecución:</span>
                  <span className="text-primary font-medium">
                    {schedule.nextRun.toLocaleDateString('es-ES')} {schedule.nextRun.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-white/10 flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => executeReport(schedule)}
                  className="flex-1 bg-primary/20 hover:bg-primary/30 text-primary px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1"
                >
                  <Download className="w-3 h-3" />
                  Ejecutar Ahora
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => deleteReport(schedule.id)}
                  className="px-3 py-2 bg-danger/20 hover:bg-danger/30 text-danger rounded-lg text-xs font-medium transition-colors"
                >
                  Eliminar
                </motion.button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Formulario para nuevo reporte */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-darker/50 border border-primary/20 rounded-xl p-6"
        >
          <h4 className="text-white font-semibold mb-4">Configurar Nuevo Reporte</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Nombre del Reporte</label>
              <input type="text" className="input w-full" placeholder="Ej: Reporte Mensual" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Frecuencia</label>
              <select className="input w-full">
                <option value="daily">Diario</option>
                <option value="weekly">Semanal</option>
                <option value="monthly">Mensual</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Formato</label>
              <select className="input w-full">
                <option value="pdf">PDF</option>
                <option value="excel">Excel</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Email (opcional)</label>
              <input type="email" className="input w-full" placeholder="ejemplo@empresa.com" />
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <button className="btn-primary flex-1">Crear Reporte</button>
            <button 
              onClick={() => setShowForm(false)}
              className="btn-secondary flex-1"
            >
              Cancelar
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
