import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wrench, 
  Clock, 
  CheckCircle2, 
  ChevronRight,
  Calendar,
  Play,
  Check,
  XCircle,
  Filter,
  TrendingUp
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useWorkOrdersStore, WorkOrder } from '../store/workOrdersStore';
import { GlassPanel } from '../components/GlassPanel';
import { FullscreenWrapper } from '../components/FullscreenWrapper';
import { notify } from '../components/NotificationToast';

export default function TechnicianPanel() {
  const { user } = useAuthStore();
  const { workOrders, updateWorkOrderStatus, completeWorkOrder } = useWorkOrdersStore();
  
  const [filter, setFilter] = useState<'all' | 'pending' | 'in-progress' | 'completed'>('all');
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completeForm, setCompleteForm] = useState({
    actualDowntime: '',
    actualCost: '',
    notes: ''
  });

  // Filtrar órdenes por técnico y estado
  const myOrders = workOrders.filter(order => {
    if (order.assignedTo !== user?.username) return false;
    if (filter === 'all') return order.status !== 'cancelled';
    return order.status === filter;
  });

  const getPriorityConfig = (priority: WorkOrder['priority']) => {
    const configs = {
      critical: {
        bg: 'bg-red-500/10',
        border: 'border-red-500/50',
        text: 'text-red-400',
        badge: 'bg-red-500',
        icon: '🔴'
      },
      high: {
        bg: 'bg-orange-500/10',
        border: 'border-orange-500/50',
        text: 'text-orange-400',
        badge: 'bg-orange-500',
        icon: '🟠'
      },
      medium: {
        bg: 'bg-yellow-500/10',
        border: 'border-yellow-500/50',
        text: 'text-yellow-400',
        badge: 'bg-yellow-500',
        icon: '🟡'
      },
      low: {
        bg: 'bg-blue-500/10',
        border: 'border-blue-500/50',
        text: 'text-blue-400',
        badge: 'bg-blue-500',
        icon: '🔵'
      }
    };
    return configs[priority];
  };

  const getStatusConfig = (status: WorkOrder['status']) => {
    const configs = {
      pending: {
        bg: 'bg-gray-500/10',
        text: 'text-gray-400',
        icon: Clock,
        label: 'Pendiente'
      },
      'in-progress': {
        bg: 'bg-blue-500/10',
        text: 'text-blue-400',
        icon: Play,
        label: 'En Progreso'
      },
      completed: {
        bg: 'bg-green-500/10',
        text: 'text-green-400',
        icon: CheckCircle2,
        label: 'Completada'
      },
      cancelled: {
        bg: 'bg-red-500/10',
        text: 'text-red-400',
        icon: XCircle,
        label: 'Cancelada'
      }
    };
    return configs[status];
  };

  const handleStartWork = (orderId: string) => {
    updateWorkOrderStatus(orderId, 'in-progress', `Trabajo iniciado por ${user?.fullName}`);
    notify.success('🔧 Orden de trabajo iniciada');
  };

  const handleCompleteWork = () => {
    if (!selectedOrder) return;
    
    const downtime = parseFloat(completeForm.actualDowntime);
    const cost = parseFloat(completeForm.actualCost);
    
    if (isNaN(downtime) || isNaN(cost) || !completeForm.notes) {
      notify.error('⚠️ Completa todos los campos');
      return;
    }
    
    completeWorkOrder(selectedOrder.id, downtime, cost, completeForm.notes);
    notify.success('✅ Orden de trabajo completada');
    setShowCompleteModal(false);
    setSelectedOrder(null);
    setCompleteForm({ actualDowntime: '', actualCost: '', notes: '' });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatDateTime = (date: Date) => {
    return new Date(date).toLocaleString('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Estadísticas
  const stats = {
    pending: myOrders.filter(o => o.status === 'pending').length,
    inProgress: myOrders.filter(o => o.status === 'in-progress').length,
    completed: myOrders.filter(o => o.status === 'completed').length,
    completionRate: myOrders.length > 0 
      ? (myOrders.filter(o => o.status === 'completed').length / myOrders.length * 100).toFixed(1)
      : '0'
  };

  return (
    <FullscreenWrapper>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Panel de Técnico</h1>
            <p className="text-gray-400">
              Bienvenido, <span className="text-blue-400 font-semibold">{user?.fullName}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 border border-blue-500/50 rounded-lg">
            <Wrench className="w-5 h-5 text-blue-400" />
            <span className="text-blue-400 font-semibold">Técnico Certificado</span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          <GlassPanel>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400 mb-1">Pendientes</div>
                <div className="text-3xl font-bold text-gray-400">{stats.pending}</div>
              </div>
              <Clock className="w-8 h-8 text-gray-400 opacity-50" />
            </div>
          </GlassPanel>

          <GlassPanel>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400 mb-1">En Progreso</div>
                <div className="text-3xl font-bold text-blue-400">{stats.inProgress}</div>
              </div>
              <Play className="w-8 h-8 text-blue-400 opacity-50" />
            </div>
          </GlassPanel>

          <GlassPanel>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400 mb-1">Completadas</div>
                <div className="text-3xl font-bold text-green-400">{stats.completed}</div>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-400 opacity-50" />
            </div>
          </GlassPanel>

          <GlassPanel>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400 mb-1">Tasa Completitud</div>
                <div className="text-3xl font-bold text-purple-400">{stats.completionRate}%</div>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-400 opacity-50" />
            </div>
          </GlassPanel>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <Filter className="w-4 h-4 text-gray-400" />
          <div className="flex gap-2">
            {(['all', 'pending', 'in-progress', 'completed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === f
                    ? 'bg-blue-500 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {f === 'all' ? 'Todas' : f === 'pending' ? 'Pendientes' : f === 'in-progress' ? 'En Progreso' : 'Completadas'}
              </button>
            ))}
          </div>
        </div>

        {/* Work Orders List */}
        <div className="grid gap-4">
          {myOrders.length === 0 ? (
            <GlassPanel>
              <div className="text-center py-12">
                <Wrench className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No tienes órdenes de trabajo {filter !== 'all' ? `en estado "${filter}"` : ''}</p>
              </div>
            </GlassPanel>
          ) : (
            myOrders.map((order, index) => {
              const priorityConfig = getPriorityConfig(order.priority);
              const statusConfig = getStatusConfig(order.status);
              const StatusIcon = statusConfig.icon;
              
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <GlassPanel className={`border-l-4 ${priorityConfig.border}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-xs font-mono text-gray-500">{order.id}</span>
                          <span className={`px-2 py-0.5 ${priorityConfig.badge} text-white text-xs font-bold rounded uppercase`}>
                            {order.priority}
                          </span>
                          <div className={`flex items-center gap-1.5 px-2 py-0.5 ${statusConfig.bg} rounded text-xs`}>
                            <StatusIcon className={`w-3 h-3 ${statusConfig.text}`} />
                            <span className={statusConfig.text}>{statusConfig.label}</span>
                          </div>
                        </div>
                        
                        <h3 className="text-lg font-bold text-white mb-1">{order.machineName}</h3>
                        <p className={`text-sm font-semibold ${priorityConfig.text} mb-2`}>
                          {priorityConfig.icon} {order.failureType}
                        </p>
                        
                        <div className="text-xs text-gray-400 bg-black/20 p-3 rounded-lg mb-3">
                          <span className="font-semibold text-gray-300">Causa Raíz:</span> {order.rootCause}
                        </div>
                        
                        <div className="mb-3">
                          <div className="text-xs text-gray-400 mb-1.5">Acciones Recomendadas:</div>
                          <ul className="space-y-1">
                            {order.recommendedActions.map((action, i) => (
                              <li key={i} className="text-xs text-gray-300 flex items-start gap-2">
                                <ChevronRight className="w-3 h-3 text-blue-400 mt-0.5 flex-shrink-0" />
                                <span>{action}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-3 mb-4 text-xs">
                      <div className="bg-black/20 p-2 rounded">
                        <div className="text-gray-500 mb-0.5">Probabilidad</div>
                        <div className={`font-bold ${priorityConfig.text}`}>{order.probability.toFixed(1)}%</div>
                      </div>
                      <div className="bg-black/20 p-2 rounded">
                        <div className="text-gray-500 mb-0.5">Downtime Est.</div>
                        <div className="font-bold text-white">{order.estimatedDowntime}h</div>
                      </div>
                      <div className="bg-black/20 p-2 rounded">
                        <div className="text-gray-500 mb-0.5">Costo Est.</div>
                        <div className="font-bold text-white">${(order.estimatedCost / 1000).toFixed(0)}k</div>
                      </div>
                      <div className="bg-black/20 p-2 rounded">
                        <div className="text-gray-500 mb-0.5">Vencimiento</div>
                        <div className="font-bold text-orange-400">{formatDate(order.dueDate)}</div>
                      </div>
                    </div>

                    {order.notes && (
                      <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                        <div className="text-xs text-blue-400 mb-1 font-semibold">📝 Notas:</div>
                        <div className="text-xs text-gray-300 whitespace-pre-line">{order.notes}</div>
                      </div>
                    )}

                    {order.partsUsed.length > 0 && (
                      <div className="mb-4">
                        <div className="text-xs text-gray-400 mb-1.5">🔧 Repuestos Utilizados:</div>
                        <div className="flex flex-wrap gap-2">
                          {order.partsUsed.map((part, i) => (
                            <span key={i} className="px-2 py-1 bg-green-500/10 border border-green-500/30 rounded text-xs text-green-400">
                              {part}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-700/50">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar className="w-3.5 h-3.5" />
                        Creada: {formatDateTime(order.createdAt)}
                      </div>
                      
                      {order.startedAt && (
                        <div className="flex items-center gap-2 text-xs text-blue-400">
                          <Play className="w-3.5 h-3.5" />
                          Iniciada: {formatDateTime(order.startedAt)}
                        </div>
                      )}
                      
                      {order.completedAt && (
                        <div className="flex items-center gap-2 text-xs text-green-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completada: {formatDateTime(order.completedAt)}
                        </div>
                      )}

                      <div className="ml-auto flex gap-2">
                        {order.status === 'pending' && (
                          <button
                            onClick={() => handleStartWork(order.id)}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-all"
                          >
                            <Play className="w-4 h-4" />
                            Iniciar Trabajo
                          </button>
                        )}
                        
                        {order.status === 'in-progress' && (
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowCompleteModal(true);
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-all"
                          >
                            <Check className="w-4 h-4" />
                            Completar
                          </button>
                        )}
                      </div>
                    </div>
                  </GlassPanel>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* Complete Work Modal */}
      <AnimatePresence>
        {showCompleteModal && selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-6"
            onClick={() => setShowCompleteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-green-500/30 rounded-2xl p-6 max-w-lg w-full"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Completar Orden de Trabajo</h3>
                  <p className="text-sm text-gray-400">{selectedOrder.id} - {selectedOrder.machineName}</p>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-sm text-gray-400 mb-1.5 block">Downtime Real (horas)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={completeForm.actualDowntime}
                    onChange={(e) => setCompleteForm({ ...completeForm, actualDowntime: e.target.value })}
                    className="w-full px-4 py-2 bg-black/30 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-green-500"
                    placeholder={`Estimado: ${selectedOrder.estimatedDowntime}h`}
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-400 mb-1.5 block">Costo Real ($)</label>
                  <input
                    type="number"
                    step="1000"
                    value={completeForm.actualCost}
                    onChange={(e) => setCompleteForm({ ...completeForm, actualCost: e.target.value })}
                    className="w-full px-4 py-2 bg-black/30 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-green-500"
                    placeholder={`Estimado: $${selectedOrder.estimatedCost.toLocaleString()}`}
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-400 mb-1.5 block">Notas de Finalización</label>
                  <textarea
                    value={completeForm.notes}
                    onChange={(e) => setCompleteForm({ ...completeForm, notes: e.target.value })}
                    className="w-full px-4 py-2 bg-black/30 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-green-500 h-24 resize-none"
                    placeholder="Describe el trabajo realizado, piezas usadas, observaciones..."
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowCompleteModal(false)}
                  className="flex-1 px-4 py-2.5 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCompleteWork}
                  className="flex-1 px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  Completar Orden
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </FullscreenWrapper>
  );
}
