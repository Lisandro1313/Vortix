import { useEffect, useMemo, useState } from 'react';
import { Leaf, TrendingDown, Target, FileText, CheckCircle2 } from 'lucide-react';
import { useCarbonAccountingStore, startCarbonAccountingSimulator } from '../store/carbonAccountingStore';
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { GlassPanel } from '../components/GlassPanel';
import { FullscreenWrapper } from '../components/FullscreenWrapper';
import { motion } from 'framer-motion';
import { generateComplianceReportPDF } from '../utils/pdfGenerator';
import { SecurityAuthModal } from '../components/SecurityAuthModal';
import { ImplementationProgressModal } from '../components/ImplementationProgressModal';

export default function CarbonAccounting() {
  const { totalEmissions, carbonBudget, reductionOpportunities, emissionSources, implementReduction } = useCarbonAccountingStore();
  const [authModal, setAuthModal] = useState<{ isOpen: boolean; opportunityId: string; action: string; description: string } | null>(null);
  const [progressModal, setProgressModal] = useState<{ isOpen: boolean; action: string; savings?: number } | null>(null);
  
  useEffect(() => {
    startCarbonAccountingSimulator();
  }, []);
  
  // Calculate stats
  const stats = useMemo(() => {
    if (!carbonBudget) return null;
    
    const totalBudgetUsed = ((totalEmissions.total / 1000) / carbonBudget.totalBudget) * 100;
    const scope1BudgetUsed = (carbonBudget.currentScope1 / carbonBudget.scope1Budget) * 100;
    const scope2BudgetUsed = (carbonBudget.currentScope2 / carbonBudget.scope2Budget) * 100;
    const scope3BudgetUsed = (carbonBudget.currentScope3 / carbonBudget.scope3Budget) * 100;
    
    const totalReductionPotential = reductionOpportunities
      .filter(r => !r.implemented)
      .reduce((sum, r) => sum + r.potentialReduction, 0);
    
    return {
      totalBudgetUsed,
      scope1BudgetUsed,
      scope2BudgetUsed,
      scope3BudgetUsed,
      totalReductionPotential,
      implementedReductions: reductionOpportunities.filter(r => r.implemented).length
    };
  }, [totalEmissions, carbonBudget, reductionOpportunities]);
  
  // Emissions by scope for pie chart
  const emissionsByScope = [
    { name: 'Scope 1', value: totalEmissions.scope1 / 1000, color: '#EF4444' },
    { name: 'Scope 2', value: totalEmissions.scope2 / 1000, color: '#F59E0B' },
    { name: 'Scope 3', value: totalEmissions.scope3 / 1000, color: '#10B981' }
  ];
  
  // Recent emissions trend (last 10 data points)
  const emissionsTrend = useMemo(() => {
    const recent = emissionSources.slice(-20);
    const grouped = recent.reduce((acc, source) => {
      const time = new Date(source.timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
      if (!acc[time]) {
        acc[time] = { time, scope1: 0, scope2: 0, scope3: 0 };
      }
      acc[time][source.category] += source.totalEmissions / 1000;
      return acc;
    }, {} as Record<string, any>);
    
    return Object.values(grouped);
  }, [emissionSources]);
  
  const getBudgetColor = (used: number) => {
    if (used >= 90) return 'text-red-400';
    if (used >= 75) return 'text-orange-400';
    if (used >= 50) return 'text-yellow-400';
    return 'text-green-400';
  };
  
  return (
    <FullscreenWrapper>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl">
              <Leaf className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Contabilidad de Carbono</h1>
              <p className="text-sm text-gray-400">
                Tracking en tiempo real Scope 1, 2, 3 • Compliance CSRD/GRI/SASB
              </p>
            </div>
          </div>
        </div>
        
        {/* Key Metrics */}
        {stats && carbonBudget && (
          <div className="grid grid-cols-5 gap-4">
            <GlassPanel>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-400">Emisiones Totales</div>
                <Leaf className="w-4 h-4 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-white">
                {(totalEmissions.total / 1000).toFixed(2)}
                <span className="text-lg text-gray-500 ml-1">t CO₂e</span>
              </div>
              <div className={`text-xs mt-1 ${getBudgetColor(stats.totalBudgetUsed)}`}>
                {stats.totalBudgetUsed.toFixed(1)}% del presupuesto
              </div>
              <div className="mt-2 bg-gray-700 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    stats.totalBudgetUsed >= 90 ? 'bg-red-500' :
                    stats.totalBudgetUsed >= 75 ? 'bg-orange-500' :
                    stats.totalBudgetUsed >= 50 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(stats.totalBudgetUsed, 100)}%` }}
                />
              </div>
            </GlassPanel>
            
            <GlassPanel>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-400">Scope 1</div>
                <div className="w-2 h-2 bg-red-500 rounded-full" />
              </div>
              <div className="text-3xl font-bold text-red-400">
                {carbonBudget.currentScope1.toFixed(1)}
                <span className="text-lg text-gray-500 ml-1">t</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                de {carbonBudget.scope1Budget} t presupuesto
              </div>
            </GlassPanel>
            
            <GlassPanel>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-400">Scope 2</div>
                <div className="w-2 h-2 bg-orange-500 rounded-full" />
              </div>
              <div className="text-3xl font-bold text-orange-400">
                {carbonBudget.currentScope2.toFixed(1)}
                <span className="text-lg text-gray-500 ml-1">t</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                de {carbonBudget.scope2Budget} t presupuesto
              </div>
            </GlassPanel>
            
            <GlassPanel>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-400">Scope 3</div>
                <div className="w-2 h-2 bg-green-500 rounded-full" />
              </div>
              <div className="text-3xl font-bold text-green-400">
                {carbonBudget.currentScope3.toFixed(1)}
                <span className="text-lg text-gray-500 ml-1">t</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                de {carbonBudget.scope3Budget} t presupuesto
              </div>
            </GlassPanel>
            
            <GlassPanel>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-400">Reducción Potencial</div>
                <TrendingDown className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-3xl font-bold text-blue-400">
                {stats.totalReductionPotential.toFixed(1)}
                <span className="text-lg text-gray-500 ml-1">t</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {reductionOpportunities.length - stats.implementedReductions} oportunidades
              </div>
            </GlassPanel>
          </div>
        )}
        
        {/* Charts Row */}
        <div className="grid grid-cols-2 gap-6">
          {/* Emissions Trend */}
          <GlassPanel>
            <h3 className="text-lg font-semibold text-white mb-4">Evolución de Emisiones</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={emissionsTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="time" stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 11 }} label={{ value: 't CO₂e', angle: -90, position: 'insideLeft', fill: '#9CA3AF' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                  labelStyle={{ color: '#9CA3AF' }}
                />
                <Legend />
                <Area type="monotone" dataKey="scope1" stackId="1" stroke="#EF4444" fill="#EF4444" fillOpacity={0.6} name="Scope 1" />
                <Area type="monotone" dataKey="scope2" stackId="1" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.6} name="Scope 2" />
                <Area type="monotone" dataKey="scope3" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.6} name="Scope 3" />
              </AreaChart>
            </ResponsiveContainer>
          </GlassPanel>
          
          {/* Emissions by Scope */}
          <GlassPanel>
            <h3 className="text-lg font-semibold text-white mb-4">Distribución por Scope</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={emissionsByScope}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {emissionsByScope.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                  formatter={(value: number) => `${value.toFixed(2)} t CO₂e`}
                />
              </PieChart>
            </ResponsiveContainer>
          </GlassPanel>
        </div>
        
        {/* Reduction Opportunities */}
        <GlassPanel>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Oportunidades de Reducción</h3>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Target className="w-4 h-4" />
              Ordenado por ROI
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {reductionOpportunities.map((opp, index) => {
              const colors = {
                critical: { bg: 'bg-red-500/10', border: 'border-red-500/50', text: 'text-red-400', badge: 'bg-red-500' },
                high: { bg: 'bg-orange-500/10', border: 'border-orange-500/50', text: 'text-orange-400', badge: 'bg-orange-500' },
                medium: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/50', text: 'text-yellow-400', badge: 'bg-yellow-500' },
                low: { bg: 'bg-blue-500/10', border: 'border-blue-500/50', text: 'text-blue-400', badge: 'bg-blue-500' }
              };
              const color = colors[opp.priority];
              
              return (
                <motion.div
                  key={opp.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-lg border ${color.border} ${color.bg} ${opp.implemented ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-white text-sm">{opp.title}</h4>
                        {opp.implemented && (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        )}
                      </div>
                      <p className="text-xs text-gray-400">{opp.description}</p>
                    </div>
                    <span className={`px-2 py-0.5 ${color.badge} text-white text-xs font-bold rounded uppercase`}>
                      {opp.priority}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    <div>
                      <div className="text-xs text-gray-500">Reducción</div>
                      <div className={`text-lg font-bold ${color.text}`}>
                        {opp.potentialReduction.toFixed(1)} t
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Inversión</div>
                      <div className="text-lg font-bold text-white">
                        ${(opp.investmentRequired / 1000).toFixed(0)}k
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Payback</div>
                      <div className="text-lg font-bold text-blue-400">
                        {opp.paybackPeriod} m
                      </div>
                    </div>
                  </div>
                  
                  {!opp.implemented && (
                    <button
                      onClick={() => setAuthModal({
                        isOpen: true,
                        opportunityId: opp.id,
                        action: opp.title,
                        description: opp.description
                      })}
                      className={`w-full px-4 py-2 bg-gradient-to-r ${color.text.replace('text-', 'from-')} to-${color.text.split('-')[1]}-600 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all`}
                    >
                      Implementar Ahora
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        </GlassPanel>
        
        {/* Compliance Section */}
        <div className="grid grid-cols-4 gap-4">
          {['CSRD', 'GRI', 'SASB', 'TCFD'].map((framework) => (
            <GlassPanel key={framework}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-400" />
                  <span className="font-semibold text-white">{framework}</span>
                </div>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              </div>
              
              <div className="text-xs text-gray-400 mb-3">
                Reporte automático basado en datos en tiempo real
              </div>
              
              <button
                onClick={() => {
                  generateComplianceReportPDF(
                    framework,
                    totalEmissions,
                    emissionSources,
                    carbonBudget,
                    reductionOpportunities
                  );
                }}
                className="w-full px-3 py-2 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/50 text-purple-400 rounded-lg text-xs font-medium transition-all hover:shadow-lg"
              >
                📄 Generar PDF
              </button>
            </GlassPanel>
          ))}
        </div>
        
        {/* Info Banner */}
        <div className="p-4 bg-gradient-to-r from-green-500/10 via-emerald-500/10 to-green-500/10 border border-green-500/20 rounded-lg">
          <div className="flex items-start gap-3">
            <Leaf className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <span className="font-semibold text-green-400">VORTIX Carbon Accounting:</span> Único sistema
              que calcula emisiones Scope 1, 2, 3 en TIEMPO REAL. Cumplimiento automático CSRD (obligatorio EU 2024).
              Ahorra $50k-$200k/año eliminando consultores externos. Evita multas de hasta €10M por incumplimiento.
              Reduce huella de carbono 25-40% con recomendaciones IA.
            </div>
          </div>
        </div>
      </div>

      {/* Security Modal */}
      {authModal && (
        <SecurityAuthModal
          isOpen={authModal.isOpen}
          onClose={() => setAuthModal(null)}
          onAuthorize={() => {
            const opportunity = reductionOpportunities.find(o => o.id === authModal.opportunityId);
            implementReduction(authModal.opportunityId);
            setAuthModal(null);
            setProgressModal({
              isOpen: true,
              action: authModal.action,
              savings: opportunity?.potentialReduction
            });
          }}
          action={authModal.action}
          description={authModal.description}
          criticalityLevel="high"
        />
      )}

      {/* Progress Modal */}
      {progressModal && (
        <ImplementationProgressModal
          isOpen={progressModal.isOpen}
          onClose={() => setProgressModal(null)}
          action={progressModal.action}
          estimatedSavings={progressModal.savings ? `${progressModal.savings.toFixed(1)} t CO₂e` : undefined}
        />
      )}
    </FullscreenWrapper>
  );
}
