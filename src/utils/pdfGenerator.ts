// @ts-nocheck
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Extend jsPDF type to include autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: typeof autoTable;
    lastAutoTable: {
      finalY: number;
    };
  }
}

// Colores corporativos VORTIX
const COLORS = {
  primary: [0, 102, 255] as [number, number, number],
  secondary: [0, 201, 255] as [number, number, number],
  dark: [17, 24, 39] as [number, number, number],
  gray: [107, 114, 128] as [number, number, number],
  success: [34, 197, 94] as [number, number, number],
  warning: [251, 191, 36] as [number, number, number],
  danger: [239, 68, 68] as [number, number, number],
  white: [255, 255, 255] as [number, number, number]
};

// Header corporativo VORTIX
const addHeader = (doc: jsPDF, title: string, subtitle?: string) => {
  // Fondo header con gradiente simulado
  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 0, 210, 40, 'F');
  
  // Logo VORTIX (simulado con texto estilizado)
  doc.setTextColor(...COLORS.white);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('⚡ VORTIX', 15, 20);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Industrial Intelligence System', 15, 28);
  
  // Título del documento
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 15, 50);
  
  if (subtitle) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.gray);
    doc.text(subtitle, 15, 57);
  }
  
  // Fecha y hora
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.gray);
  const now = new Date();
  doc.text(`Generado: ${now.toLocaleDateString('es-ES')} ${now.toLocaleTimeString('es-ES')}`, 145, 15);
  
  // Línea separadora
  doc.setDrawColor(...COLORS.primary);
  doc.setLineWidth(0.5);
  doc.line(15, 62, 195, 62);
};

// Footer corporativo
const addFooter = (doc: jsPDF, pageNumber: number) => {
  const pageHeight = doc.internal.pageSize.height;
  
  doc.setDrawColor(...COLORS.gray);
  doc.setLineWidth(0.3);
  doc.line(15, pageHeight - 20, 195, pageHeight - 20);
  
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.gray);
  doc.setFont('helvetica', 'normal');
  doc.text('VORTIX Industrial Intelligence System', 15, pageHeight - 13);
  doc.text('www.vortix-industrial.com | soporte@vortix.com', 15, pageHeight - 9);
  
  doc.setFont('helvetica', 'bold');
  doc.text(`Página ${pageNumber}`, 185, pageHeight - 13);
};

// ==================== ORDEN DE TRABAJO (Power Quality) ====================
export const generateWorkOrderPDF = (prediction: {
  id: string;
  machineId: number;
  machineName: string;
  failureType: string;
  probability: number;
  timeToFailure: number;
  rootCause: string;
  recommendedActions: string[];
  estimatedDowntime: number;
  estimatedCost: number;
}) => {
  const doc = new jsPDF();
  
  addHeader(doc, 'ORDEN DE TRABAJO PREVENTIVO', 'Power Quality - Predicción de Fallo');
  
  let yPos = 70;
  
  // Información de prioridad
  const priorityColor = prediction.probability >= 80 ? COLORS.danger : 
                        prediction.probability >= 60 ? COLORS.warning : COLORS.primary;
  
  doc.setFillColor(...priorityColor);
  doc.roundedRect(15, yPos, 180, 15, 3, 3, 'F');
  
  doc.setTextColor(...COLORS.white);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`⚠️ PRIORIDAD ${prediction.probability >= 80 ? 'CRÍTICA' : prediction.probability >= 60 ? 'ALTA' : 'MEDIA'}`, 20, yPos + 10);
  doc.text(`Probabilidad de Fallo: ${prediction.probability.toFixed(1)}%`, 140, yPos + 10);
  
  yPos += 25;
  
  // Datos de la máquina
  doc.setTextColor(...COLORS.dark);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('DATOS DE LA MÁQUINA', 15, yPos);
  yPos += 8;
  
  doc.autoTable({
    startY: yPos,
    head: [['Campo', 'Valor']],
    body: [
      ['ID Máquina', `#${prediction.machineId}`],
      ['Nombre', prediction.machineName],
      ['Tipo de Fallo Predicho', prediction.failureType],
      ['Tiempo Estimado hasta Fallo', `${prediction.timeToFailure} horas`],
      ['Tiempo de Inactividad Estimado', `${prediction.estimatedDowntime} horas`],
      ['Costo Estimado si NO se Actúa', `$${prediction.estimatedCost.toLocaleString('es-ES')}`]
    ],
    theme: 'grid',
    headStyles: { 
      fillColor: COLORS.primary,
      fontSize: 10,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 9
    },
    columnStyles: {
      0: { fontStyle: 'bold', fillColor: [245, 245, 245], cellWidth: 70 },
      1: { cellWidth: 110 }
    },
    margin: { left: 15, right: 15 }
  });
  
  yPos = doc.lastAutoTable.finalY + 15;
  
  // Causa raíz
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.dark);
  doc.text('CAUSA RAÍZ IDENTIFICADA', 15, yPos);
  yPos += 8;
  
  doc.setFillColor(255, 250, 230);
  doc.roundedRect(15, yPos, 180, 20, 2, 2, 'F');
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 70, 0);
  const rootCauseLines = doc.splitTextToSize(prediction.rootCause, 170);
  doc.text(rootCauseLines, 20, yPos + 7);
  
  yPos += 30;
  
  // Acciones recomendadas
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.dark);
  doc.text('ACCIONES CORRECTIVAS RECOMENDADAS', 15, yPos);
  yPos += 8;
  
  prediction.recommendedActions.forEach((action, index) => {
    doc.setFillColor(...COLORS.success);
    doc.circle(20, yPos + 3, 2, 'F');
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.dark);
    const actionLines = doc.splitTextToSize(`${index + 1}. ${action}`, 165);
    doc.text(actionLines, 26, yPos + 5);
    yPos += actionLines.length * 6 + 3;
  });
  
  yPos += 10;
  
  // Sección de ejecución
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('REGISTRO DE EJECUCIÓN', 15, yPos);
  yPos += 8;
  
  doc.autoTable({
    startY: yPos,
    head: [['Campo', 'Información']],
    body: [
      ['Técnico Asignado', '___________________________________'],
      ['Fecha de Inicio', '___________________________________'],
      ['Fecha de Finalización', '___________________________________'],
      ['Repuestos Utilizados', '___________________________________'],
      ['Observaciones', '\n\n\n']
    ],
    theme: 'grid',
    headStyles: { 
      fillColor: COLORS.dark,
      fontSize: 10
    },
    bodyStyles: {
      fontSize: 9,
      minCellHeight: 8
    },
    columnStyles: {
      0: { fontStyle: 'bold', fillColor: [245, 245, 245], cellWidth: 60 },
      1: { cellWidth: 120 }
    },
    margin: { left: 15, right: 15 }
  });
  
  // Firmas
  yPos = doc.lastAutoTable.finalY + 20;
  
  if (yPos > 240) {
    doc.addPage();
    yPos = 30;
  }
  
  doc.setDrawColor(...COLORS.gray);
  doc.line(20, yPos, 80, yPos);
  doc.line(130, yPos, 190, yPos);
  
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.gray);
  doc.text('Firma Técnico', 35, yPos + 6);
  doc.text('Firma Supervisor', 143, yPos + 6);
  
  addFooter(doc, 1);
  
  // Guardar
  doc.save(`Orden_Trabajo_${prediction.machineName.replace(/\s+/g, '_')}_${Date.now()}.pdf`);
};

// ==================== REPORTE COMPLIANCE (Carbon Accounting) ====================
export const generateComplianceReportPDF = (
  framework: string,
  totalEmissions: { scope1: number; scope2: number; scope3: number; total: number },
  emissionSources: any[],
  carbonBudget: any,
  reductionOpportunities: any[]
) => {
  const doc = new jsPDF();
  
  addHeader(doc, `REPORTE DE CUMPLIMIENTO ${framework}`, `Carbon Accounting - ${new Date().getFullYear()}`);
  
  let yPos = 70;
  
  // Resumen ejecutivo
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.dark);
  doc.text('RESUMEN EJECUTIVO', 15, yPos);
  yPos += 10;
  
  // KPIs principales
  const kpis = [
    ['Emisiones Totales', `${(totalEmissions.total / 1000).toFixed(2)} ton CO₂e`],
    ['Scope 1 (Directas)', `${(totalEmissions.scope1 / 1000).toFixed(2)} ton CO₂e`],
    ['Scope 2 (Electricidad)', `${(totalEmissions.scope2 / 1000).toFixed(2)} ton CO₂e`],
    ['Scope 3 (Cadena Valor)', `${(totalEmissions.scope3 / 1000).toFixed(2)} ton CO₂e`],
    ['% Presupuesto Utilizado', `${((totalEmissions.total / 1000 / carbonBudget.totalBudget) * 100).toFixed(1)}%`]
  ];
  
  doc.autoTable({
    startY: yPos,
    body: kpis,
    theme: 'plain',
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 70, fillColor: [245, 245, 245] },
      1: { cellWidth: 110, fontSize: 11, fontStyle: 'bold', textColor: COLORS.primary }
    },
    bodyStyles: {
      fontSize: 10,
      cellPadding: 4
    },
    margin: { left: 15 }
  });
  
  yPos = doc.lastAutoTable.finalY + 15;
  
  // Distribución por Scope
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('DISTRIBUCIÓN DE EMISIONES POR SCOPE', 15, yPos);
  yPos += 8;
  
  const scopeData = [
    ['Scope 1', `${(totalEmissions.scope1 / 1000).toFixed(2)}`, `${carbonBudget.currentScope1.toFixed(2)}`, `${carbonBudget.scope1Budget}`, `${((carbonBudget.currentScope1 / carbonBudget.scope1Budget) * 100).toFixed(1)}%`],
    ['Scope 2', `${(totalEmissions.scope2 / 1000).toFixed(2)}`, `${carbonBudget.currentScope2.toFixed(2)}`, `${carbonBudget.scope2Budget}`, `${((carbonBudget.currentScope2 / carbonBudget.scope2Budget) * 100).toFixed(1)}%`],
    ['Scope 3', `${(totalEmissions.scope3 / 1000).toFixed(2)}`, `${carbonBudget.currentScope3.toFixed(2)}`, `${carbonBudget.scope3Budget}`, `${((carbonBudget.currentScope3 / carbonBudget.scope3Budget) * 100).toFixed(1)}%`]
  ];
  
  doc.autoTable({
    startY: yPos,
    head: [['Scope', 'Emisiones (ton)', 'Consumido', 'Presupuesto', '% Usado']],
    body: scopeData,
    theme: 'striped',
    headStyles: {
      fillColor: COLORS.primary,
      fontSize: 9,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 9
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 30 },
      1: { cellWidth: 35, halign: 'right' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 35, halign: 'right' },
      4: { cellWidth: 30, halign: 'right', fontStyle: 'bold' }
    },
    margin: { left: 15, right: 15 }
  });
  
  // Nueva página para fuentes de emisión
  doc.addPage();
  addHeader(doc, 'FUENTES DE EMISIÓN DETALLADAS', framework);
  
  yPos = 70;
  
  // Top 10 fuentes
  const topSources = emissionSources
    .sort((a, b) => b.totalEmissions - a.totalEmissions)
    .slice(0, 10)
    .map((source, index) => [
      `${index + 1}`,
      source.name,
      source.type,
      `${source.consumption.toFixed(2)} ${source.unit}`,
      `${(source.totalEmissions / 1000).toFixed(3)} ton`
    ]);
  
  doc.autoTable({
    startY: yPos,
    head: [['#', 'Fuente', 'Tipo', 'Consumo', 'Emisiones']],
    body: topSources,
    theme: 'grid',
    headStyles: {
      fillColor: COLORS.dark,
      fontSize: 9
    },
    bodyStyles: {
      fontSize: 8
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 60 },
      2: { cellWidth: 40 },
      3: { cellWidth: 40, halign: 'right' },
      4: { cellWidth: 35, halign: 'right', fontStyle: 'bold', textColor: COLORS.danger }
    },
    margin: { left: 15, right: 15 }
  });
  
  yPos = doc.lastAutoTable.finalY + 15;
  
  // Oportunidades de reducción
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.dark);
  doc.text('OPORTUNIDADES DE REDUCCIÓN IDENTIFICADAS', 15, yPos);
  yPos += 8;
  
  const opportunities = reductionOpportunities.map((opp, index) => [
    `${index + 1}`,
    opp.title,
    `${opp.potentialReduction.toFixed(1)} ton/año`,
    `$${(opp.investmentRequired / 1000).toFixed(0)}k`,
    `${opp.paybackPeriod} meses`,
    opp.implemented ? '✓ Sí' : '✗ No'
  ]);
  
  doc.autoTable({
    startY: yPos,
    head: [['#', 'Iniciativa', 'Reducción', 'Inversión', 'Payback', 'Implementada']],
    body: opportunities,
    theme: 'striped',
    headStyles: {
      fillColor: COLORS.success,
      fontSize: 9
    },
    bodyStyles: {
      fontSize: 8
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 70 },
      2: { cellWidth: 30, halign: 'right', fontStyle: 'bold', textColor: COLORS.success },
      3: { cellWidth: 25, halign: 'right' },
      4: { cellWidth: 25, halign: 'center' },
      5: { cellWidth: 25, halign: 'center' }
    },
    margin: { left: 15, right: 15 }
  });
  
  // Certificación
  doc.addPage();
  addHeader(doc, 'CERTIFICACIÓN DE COMPLIANCE', framework);
  
  yPos = 80;
  
  doc.setFillColor(240, 255, 240);
  doc.roundedRect(15, yPos, 180, 80, 5, 5, 'F');
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLORS.dark);
  
  const certText = [
    `Este documento certifica que la organización ha calculado sus emisiones de gases de`,
    `efecto invernadero (GEI) de acuerdo con los estándares del framework ${framework}.`,
    ``,
    `Las emisiones totales para el período reportado son:`,
    ``,
    `${(totalEmissions.total / 1000).toFixed(2)} toneladas de CO₂ equivalente`,
    ``,
    `Este cálculo se ha realizado utilizando factores de emisión actualizados (2025) y`,
    `metodologías reconocidas internacionalmente.`,
    ``,
    `Los datos han sido recopilados automáticamente mediante el sistema VORTIX Industrial`,
    `Intelligence System, garantizando precisión y trazabilidad completa.`
  ];
  
  doc.text(certText, 20, yPos + 10);
  
  yPos += 100;
  
  // Firma digital
  doc.setDrawColor(...COLORS.primary);
  doc.setLineWidth(1);
  doc.line(30, yPos, 90, yPos);
  
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.gray);
  doc.text('Generado automáticamente por VORTIX', 35, yPos + 6);
  doc.text(`Fecha: ${new Date().toLocaleDateString('es-ES')}`, 40, yPos + 12);
  
  addFooter(doc, 3);
  
  doc.save(`Reporte_${framework}_${new Date().getFullYear()}_${Date.now()}.pdf`);
};

// ==================== REPORTE DE AHORRO ENERGÉTICO ====================
export const generateSavingsReportPDF = (
  totalSavings: number,
  acceptedEvents: any[],
  optimizationStats: { totalSuggestions: number; implemented: number }
) => {
  const doc = new jsPDF();
  
  addHeader(doc, 'REPORTE DE AHORRO ENERGÉTICO', 'Energy Flexibility - Demand Response');
  
  let yPos = 70;
  
  // Resumen de ahorros
  doc.setFillColor(240, 255, 240);
  doc.roundedRect(15, yPos, 180, 35, 3, 3, 'F');
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.success);
  doc.text('AHORRO TOTAL GENERADO', 20, yPos + 12);
  
  doc.setFontSize(24);
  doc.text(`$${totalSavings.toLocaleString('es-ES')}`, 20, yPos + 26);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLORS.gray);
  doc.text(`Período: ${new Date().toLocaleDateString('es-ES')}`, 140, yPos + 26);
  
  yPos += 50;
  
  // Estadísticas
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.dark);
  doc.text('ESTADÍSTICAS DE PARTICIPACIÓN', 15, yPos);
  yPos += 8;
  
  const stats = [
    ['Eventos de Demand Response Aceptados', `${acceptedEvents.length}`],
    ['Sugerencias de Optimización Totales', `${optimizationStats.totalSuggestions}`],
    ['Sugerencias Implementadas', `${optimizationStats.implemented}`],
    ['Tasa de Implementación', `${((optimizationStats.implemented / optimizationStats.totalSuggestions) * 100).toFixed(1)}%`],
    ['Ahorro Promedio por Evento', `$${(totalSavings / Math.max(acceptedEvents.length, 1)).toFixed(2)}`]
  ];
  
  doc.autoTable({
    startY: yPos,
    body: stats,
    theme: 'plain',
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 100, fillColor: [245, 245, 245] },
      1: { cellWidth: 80, fontSize: 11, fontStyle: 'bold', textColor: COLORS.primary, halign: 'right' }
    },
    bodyStyles: {
      fontSize: 10,
      cellPadding: 4
    },
    margin: { left: 15 }
  });
  
  yPos = doc.lastAutoTable.finalY + 15;
  
  // Detalle de eventos
  if (acceptedEvents.length > 0) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('EVENTOS DEMAND RESPONSE PARTICIPADOS', 15, yPos);
    yPos += 8;
    
    const eventData = acceptedEvents.map((event, index) => [
      `${index + 1}`,
      new Date(event.startTime).toLocaleDateString('es-ES'),
      event.type === 'peak_shaving' ? 'Peak Shaving' : 'Load Shifting',
      `${event.targetReduction} kW`,
      `$${event.incentive.toFixed(2)}`
    ]);
    
    doc.autoTable({
      startY: yPos,
      head: [['#', 'Fecha', 'Tipo', 'Reducción', 'Incentivo']],
      body: eventData,
      theme: 'grid',
      headStyles: {
        fillColor: COLORS.primary,
        fontSize: 9
      },
      bodyStyles: {
        fontSize: 8
      },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 35 },
        2: { cellWidth: 50 },
        3: { cellWidth: 40, halign: 'right' },
        4: { cellWidth: 45, halign: 'right', fontStyle: 'bold', textColor: COLORS.success }
      },
      margin: { left: 15, right: 15 }
    });
  }
  
  addFooter(doc, 1);
  
  doc.save(`Reporte_Ahorro_Energetico_${Date.now()}.pdf`);
};
