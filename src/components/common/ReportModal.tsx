import React, { useState, useMemo } from 'react';
import {
  X,
  FileSpreadsheet,
  Share2,
  Copy,
  Check,
  Download,
  Send,
  Table,
  Filter,
  CheckCircle2,
  FileText,
  Receipt,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { formatUSD, formatBs, calcBs } from '../../services/bcvService.ts';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface UnifiedTransaction {
  id: string;
  date: string;
  type: 'INGRESO' | 'EGRESO' | 'COBRO' | 'PAGO_DEUDA';
  typeLabel: string;
  nature: 'CRÉDITO (HABER)' | 'DÉBITO (DEBE)' | 'ACTIVO CIRCULANTE';
  category: string;
  description: string;
  contact: string;
  status: 'PAGADO' | 'PENDIENTE' | 'COBRADO';
  amountUSD: number;
  signedUSD: number;
  bcvRate: number;
  amountBs: number;
  signedBs: number;
  paymentOrDueDate: string;
  profileName: string;
  timestamp: number;
}

export const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose }) => {
  const {
    data,
    bcvRate,
    totalIncomeUSD,
    totalIncomeDepositedUSD,
    totalIncomePendingUSD,
    totalExpensesPaidUSD,
    totalExpensesPendingUSD,
    totalReceivablesPaidUSD,
    totalReceivablesPendingUSD,
    totalDebtsRemainingUSD,
    netAvailableBalanceUSD,
    getCategoryById,
  } = useFinance();

  const [activeTab, setActiveTab] = useState<'csv_history' | 'executive_excel' | 'whatsapp'>('csv_history');
  const [copied, setCopied] = useState(false);
  const [targetPhone, setTargetPhone] = useState('');

  const [csvDelimiter, setCsvDelimiter] = useState<';' | ','>(';');
  const [csvTypeFilter, setCsvTypeFilter] = useState<'all' | 'cashflow' | 'income_expense' | 'pending'>('all');
  const [csvDateRange, setCsvDateRange] = useState<'all' | 'current_month' | 'last_30_days' | 'current_year'>('all');
  const [csvSortOrder, setCsvSortOrder] = useState<'desc' | 'asc'>('desc');
  const [csvExportSuccess, setCsvExportSuccess] = useState(false);

  const allTransactions = useMemo<UnifiedTransaction[]>(() => {
    const list: UnifiedTransaction[] = [];
    const profileName = data.profile?.name || 'Josmar Puerta';

    (data.incomes || []).forEach((inc) => {
      const cat = getCategoryById(inc.categoryId)?.name || 'Ingreso General';
      const bs = calcBs(inc.amountUSD, bcvRate);
      list.push({
        id: inc.id,
        date: inc.date,
        type: 'INGRESO',
        typeLabel: 'Ingreso',
        nature: 'CRÉDITO (HABER)',
        category: cat,
        description: inc.description,
        contact: profileName,
        status: 'PAGADO',
        amountUSD: inc.amountUSD,
        signedUSD: inc.amountUSD,
        bcvRate,
        amountBs: bs,
        signedBs: bs,
        paymentOrDueDate: inc.date,
        profileName,
        timestamp: new Date(inc.date).getTime() || 0,
      });
    });

    (data.expenses || []).forEach((exp) => {
      const cat = getCategoryById(exp.categoryId)?.name || 'Gasto General';
      const bs = calcBs(exp.amountUSD, bcvRate);
      list.push({
        id: exp.id,
        date: exp.date,
        type: 'EGRESO',
        typeLabel: exp.status === 'pagado' ? 'Egreso Pagado' : 'Egreso Pendiente',
        nature: 'DÉBITO (DEBE)',
        category: cat,
        description: exp.description,
        contact: 'N/A',
        status: exp.status === 'pagado' ? 'PAGADO' : 'PENDIENTE',
        amountUSD: exp.amountUSD,
        signedUSD: -exp.amountUSD,
        bcvRate,
        amountBs: bs,
        signedBs: -bs,
        paymentOrDueDate: exp.paidAt ? exp.paidAt.split('T')[0] : 'Pendiente',
        profileName,
        timestamp: new Date(exp.date).getTime() || 0,
      });
    });

    (data.receivables || []).forEach((rec) => {
      const bs = calcBs(rec.amountUSD, bcvRate);
      list.push({
        id: rec.id,
        date: rec.date,
        type: 'COBRO',
        typeLabel: rec.status === 'pagado' ? 'Cobro Recibido' : 'Cuenta por Cobrar',
        nature: rec.status === 'pagado' ? 'CRÉDITO (HABER)' : 'ACTIVO CIRCULANTE',
        category: 'Cuentas por Cobrar',
        description: rec.description,
        contact: rec.clientName + (rec.clientPhone ? ` (${rec.clientPhone})` : ''),
        status: rec.status === 'pagado' ? 'COBRADO' : 'PENDIENTE',
        amountUSD: rec.amountUSD,
        signedUSD: rec.status === 'pagado' ? rec.amountUSD : 0,
        bcvRate,
        amountBs: bs,
        signedBs: rec.status === 'pagado' ? bs : 0,
        paymentOrDueDate: rec.status === 'pagado' ? (rec.paidAt?.split('T')[0] || rec.date) : (rec.dueDate || 'N/A'),
        profileName,
        timestamp: new Date(rec.date).getTime() || 0,
      });
    });

    (data.debts || []).forEach((debt) => {
      (debt.payments || []).forEach((pay) => {
        const bs = calcBs(pay.amountUSD, bcvRate);
        list.push({
          id: pay.id,
          date: pay.date,
          type: 'PAGO_DEUDA',
          typeLabel: 'Abono Deuda',
          nature: 'DÉBITO (DEBE)',
          category: 'Servicio de Deuda',
          description: `Abono a: ${debt.description} (${pay.note || 'Pago'})`,
          contact: debt.creditor,
          status: 'PAGADO',
          amountUSD: pay.amountUSD,
          signedUSD: -pay.amountUSD,
          bcvRate,
          amountBs: bs,
          signedBs: -bs,
          paymentOrDueDate: pay.date,
          profileName,
          timestamp: new Date(pay.date).getTime() || 0,
        });
      });
    });

    return list;
  }, [data, bcvRate, getCategoryById]);

  const filteredTransactions = useMemo<UnifiedTransaction[]>(() => {
    let result = [...allTransactions];

    if (csvTypeFilter === 'cashflow') {
      result = result.filter((t) => t.status === 'PAGADO' || t.status === 'COBRADO');
    } else if (csvTypeFilter === 'income_expense') {
      result = result.filter((t) => t.type === 'INGRESO' || t.type === 'EGRESO');
    } else if (csvTypeFilter === 'pending') {
      result = result.filter((t) => t.status === 'PENDIENTE');
    }

    const now = new Date();
    if (csvDateRange === 'current_month') {
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth();
      result = result.filter((t) => {
        const d = new Date(t.date);
        return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
      });
    } else if (csvDateRange === 'last_30_days') {
      const thirtyDaysAgo = now.getTime() - 30 * 86400000;
      result = result.filter((t) => t.timestamp >= thirtyDaysAgo);
    } else if (csvDateRange === 'current_year') {
      const currentYear = now.getFullYear();
      result = result.filter((t) => {
        const d = new Date(t.date);
        return d.getFullYear() === currentYear;
      });
    }

    result.sort((a, b) => {
      return csvSortOrder === 'desc' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp;
    });

    return result;
  }, [allTransactions, csvTypeFilter, csvDateRange, csvSortOrder]);

  const filteredMetrics = useMemo(() => {
    let totalCreditsUSD = 0;
    let totalDebitsUSD = 0;

    filteredTransactions.forEach((t) => {
      if (t.signedUSD > 0) {
        totalCreditsUSD += t.signedUSD;
      } else if (t.signedUSD < 0) {
        totalDebitsUSD += Math.abs(t.signedUSD);
      }
    });

    const netPeriodUSD = totalCreditsUSD - totalDebitsUSD;

    return {
      count: filteredTransactions.length,
      creditsUSD: totalCreditsUSD,
      debitsUSD: totalDebitsUSD,
      netUSD: netPeriodUSD,
    };
  }, [filteredTransactions]);

  if (!isOpen) return null;

  const currentDate = new Date().toLocaleDateString('es-VE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const currentTime = new Date().toLocaleTimeString('es-VE', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const handleExportTransactionHistoryCSV = () => {
    const sep = csvDelimiter;
    const dateStamp = new Date().toISOString().split('T')[0];
    const profileSlug = (data.profile?.name || 'Usuario').replace(/[^a-zA-Z0-9]/g, '_');

    let csv = '\uFEFF';
    const headers = [
      'ID_TRANSACCION',
      'FECHA',
      'TIPO_MOVIMIENTO',
      'NATURALEZA_CONTABLE',
      'CATEGORIA',
      'CONCEPTO_DESCRIPCION',
      'CONTACTO_O_TERCERO',
      'ESTADO',
      'MONEDA',
      'MONTO_USD',
      'SIGNO_CONTABLE_USD',
      'TASA_OFICIAL_BCV',
      'MONTO_BS',
      'SIGNO_CONTABLE_BS',
      'FECHA_PAGO_O_VENCIMIENTO',
      'PERFIL_CONTABLE',
    ];

    csv += headers.map((h) => `"${h}"`).join(sep) + '\n';

    filteredTransactions.forEach((t) => {
      const cleanDesc = t.description.replace(/"/g, '""');
      const cleanContact = t.contact.replace(/"/g, '""');
      const cleanCategory = t.category.replace(/"/g, '""');
      const cleanProfile = t.profileName.replace(/"/g, '""');

      const row = [
        `"${t.id}"`,
        `"${t.date}"`,
        `"${t.type}"`,
        `"${t.nature}"`,
        `"${cleanCategory}"`,
        `"${cleanDesc}"`,
        `"${cleanContact}"`,
        `"${t.status}"`,
        `"USD"`,
        t.amountUSD.toFixed(2),
        t.signedUSD.toFixed(2),
        t.bcvRate.toFixed(2),
        t.amountBs.toFixed(2),
        t.signedBs.toFixed(2),
        `"${t.paymentOrDueDate}"`,
        `"${cleanProfile}"`,
      ];

      csv += row.join(sep) + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Historial_Transacciones_Contable_${profileSlug}_${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setCsvExportSuccess(true);
    setTimeout(() => setCsvExportSuccess(false), 3500);
  };

  const generateWhatsAppText = () => {
    return (
      `📊 *REPORTE FINANCIERO GENERAL*\n` +
      `🏢 *Sistema Financiero & Control BCV*\n` +
      `👤 *Usuario:* ${data.profile.name || 'Josmar Puerta'}\n` +
      `📅 *Fecha:* ${currentDate} (${currentTime})\n` +
      `💵 *Tasa Oficial BCV:* Bs. ${bcvRate.toFixed(2)} por USD\n` +
      `──────────────────────────\n` +
      `💰 *SALDO NETO DISPONIBLE:*\n` +
      `• *${formatUSD(netAvailableBalanceUSD)} USD*\n` +
      `• *${formatBs(calcBs(netAvailableBalanceUSD, bcvRate))} Bs.*\n` +
      `──────────────────────────\n` +
      `📈 *RESUMEN DE FLUJOS:*\n` +
      `• Ingresos Depositados (En Saldo): +${formatUSD(totalIncomeDepositedUSD)} USD (${formatBs(calcBs(totalIncomeDepositedUSD, bcvRate))} Bs.)\n` +
      (totalIncomePendingUSD > 0 ? `• Ingresos Por Depositar (Pendientes): +${formatUSD(totalIncomePendingUSD)} USD\n` : '') +
      `• Total Egresos Pagados: -${formatUSD(totalExpensesPaidUSD)} USD (${formatBs(calcBs(totalExpensesPaidUSD, bcvRate))} Bs.)\n` +
      `• Cuentas Cobradas (+) : +${formatUSD(totalReceivablesPaidUSD)} USD\n` +
      `──────────────────────────\n` +
      `⏳ *COMPROMISOS & PENDIENTES:*\n` +
      `• Egresos Diferidos (Pendientes): ${formatUSD(totalExpensesPendingUSD)} USD\n` +
      `• Cuentas por Cobrar a Clientes: ${formatUSD(totalReceivablesPendingUSD)} USD\n` +
      `• Deudas por Liquidar: ${formatUSD(totalDebtsRemainingUSD)} USD\n` +
      `──────────────────────────\n` +
      `📌 _Generado por Finanzas S&S - Josmar Puerta_`
    );
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(generateWhatsAppText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(generateWhatsAppText());
    const cleanPhone = targetPhone.replace(/[^\d]/g, '');
    const url = cleanPhone
      ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${text}`
      : `https://api.whatsapp.com/send?text=${text}`;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  const handleExportExcel = () => {
    const dateStamp = new Date().toISOString().split('T')[0];
    let csv = '\uFEFF';

    csv += 'REPORTE FINANCIERO EJECUTIVO - SISTEMA BCV\n';
    csv += `Generado el:;${currentDate} ${currentTime}\n`;
    csv += `Usuario:;${data.profile.name || 'Josmar Puerta'}\n`;
    csv += `Tasa Oficial BCV:;Bs. ${bcvRate.toFixed(2)} por USD\n\n`;

    csv += 'INDICADOR;MONTO (USD);EQUIVALENTE (Bs.)\n';
    csv += `Saldo Neto Disponible;${netAvailableBalanceUSD.toFixed(2)};${calcBs(netAvailableBalanceUSD, bcvRate).toFixed(2)}\n`;
    csv += `Ingresos Depositados (En Saldo);${totalIncomeDepositedUSD.toFixed(2)};${calcBs(totalIncomeDepositedUSD, bcvRate).toFixed(2)}\n`;
    csv += `Ingresos Pendientes por Depositar;${totalIncomePendingUSD.toFixed(2)};${calcBs(totalIncomePendingUSD, bcvRate).toFixed(2)}\n`;
    csv += `Total Ingresos Registrados;${totalIncomeUSD.toFixed(2)};${calcBs(totalIncomeUSD, bcvRate).toFixed(2)}\n`;
    csv += `Total Egresos Pagados;${totalExpensesPaidUSD.toFixed(2)};${calcBs(totalExpensesPaidUSD, bcvRate).toFixed(2)}\n`;
    csv += `Egresos Pendientes;${totalExpensesPendingUSD.toFixed(2)};${calcBs(totalExpensesPendingUSD, bcvRate).toFixed(2)}\n`;
    csv += `Cuentas por Cobrar Pendientes;${totalReceivablesPendingUSD.toFixed(2)};${calcBs(totalReceivablesPendingUSD, bcvRate).toFixed(2)}\n`;
    csv += `Deudas por Pagar Pendientes;${totalDebtsRemainingUSD.toFixed(2)};${calcBs(totalDebtsRemainingUSD, bcvRate).toFixed(2)}\n\n`;

    csv += '--- DETALLE DE INGRESOS ---\n';
    csv += 'FECHA;CATEGORÍA;DESCRIPCIÓN;ESTADO;MONTO USD;MONTO BS\n';
    data.incomes.forEach((inc) => {
      const cat = getCategoryById(inc.categoryId);
      const statusLabel = inc.status === 'pendiente' ? 'PENDIENTE' : 'DEPOSITADO';
      csv += `"${inc.date}";"${cat?.name || 'General'}";"${inc.description.replace(/"/g, '""')}";"${statusLabel}";${inc.amountUSD.toFixed(2)};${calcBs(inc.amountUSD, bcvRate).toFixed(2)}\n`;
    });
    csv += '\n';

    csv += '--- DETALLE DE EGRESOS ---\n';
    csv += 'FECHA;CATEGORÍA;DESCRIPCIÓN;ESTADO;MONTO USD;MONTO BS\n';
    data.expenses.forEach((exp) => {
      const cat = getCategoryById(exp.categoryId);
      csv += `"${exp.date}";"${cat?.name || 'General'}";"${exp.description.replace(/"/g, '""')}";"${exp.status.toUpperCase()}";${exp.amountUSD.toFixed(2)};${calcBs(exp.amountUSD, bcvRate).toFixed(2)}\n`;
    });
    csv += '\n';

    csv += '--- DETALLE DE CUENTAS POR COBRAR ---\n';
    csv += 'FECHA;CLIENTE;TELÉFONO;CONCEPTO;ESTADO;MONTO USD;MONTO BS\n';
    data.receivables.forEach((r) => {
      csv += `"${r.date}";"${r.clientName.replace(/"/g, '""')}";"${r.clientPhone || 'N/A'}";"${r.description.replace(/"/g, '""')}";"${r.status.toUpperCase()}";${r.amountUSD.toFixed(2)};${calcBs(r.amountUSD, bcvRate).toFixed(2)}\n`;
    });
    csv += '\n';

    csv += '--- DETALLE DE DEUDAS Y OBLIGACIONES ---\n';
    csv += 'FECHA;ACREEDOR;CONCEPTO;MONTO TOTAL USD;RESTANTE USD;ESTADO\n';
    data.debts.forEach((d) => {
      const paid = d.payments.reduce((acc, p) => acc + p.amountUSD, 0);
      const remaining = Math.max(0, d.totalAmountUSD - paid);
      csv += `"${d.date}";"${d.creditor.replace(/"/g, '""')}";"${d.description.replace(/"/g, '""')}";${d.totalAmountUSD.toFixed(2)};${remaining.toFixed(2)};"${d.status.toUpperCase()}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Reporte_Financiero_BCV_${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div
        className="fixed inset-0 bg-[#1A241E]/65 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-white border border-[#143A2A]/15 rounded-3xl w-full max-w-3xl shadow-2xl z-10 max-h-[94vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header Fig #143A2A */}
        <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E6B84C] text-[#1A241E] font-bold flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
                Centro de Reportes &amp; Exportación Contable
              </h3>
              <p className="text-xs text-white/75">
                Historial de transacciones, balances ejecutivos y reportes por WhatsApp
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 flex-1 overflow-y-auto flex flex-col">
          {/* Snapshot Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="neo-inset rounded-2xl p-3">
              <span className="text-[10px] uppercase font-bold text-[#5C6760] block">Saldo Neto</span>
              <p
                className={`text-sm sm:text-base font-bold font-mono tabular-nums ${
                  netAvailableBalanceUSD >= 0 ? 'text-[#1E5C3E]' : 'text-[#B52328]'
                }`}
              >
                {formatUSD(netAvailableBalanceUSD)}
              </p>
              <p className="text-[10px] font-mono text-[#5C6760] truncate">
                {formatBs(calcBs(netAvailableBalanceUSD, bcvRate))}
              </p>
            </div>

            <div className="neo-inset rounded-2xl p-3">
              <span className="text-[10px] uppercase font-bold text-[#5C6760] block">Total Ingresos</span>
              <p className="text-sm sm:text-base font-bold font-mono text-[#1E5C3E] tabular-nums">
                +{formatUSD(totalIncomeUSD)}
              </p>
              <p className="text-[10px] font-mono text-[#5C6760] truncate">
                {data.incomes.length} registrados
              </p>
            </div>

            <div className="neo-inset rounded-2xl p-3">
              <span className="text-[10px] uppercase font-bold text-[#5C6760] block">Egresos Pagados</span>
              <p className="text-sm sm:text-base font-bold font-mono text-[#B52328] tabular-nums">
                -{formatUSD(totalExpensesPaidUSD)}
              </p>
              <p className="text-[10px] font-mono text-[#5C6760] truncate">
                {data.expenses.filter((e) => e.status === 'pagado').length} pagados
              </p>
            </div>

            <div className="neo-inset rounded-2xl p-3">
              <span className="text-[10px] uppercase font-bold text-[#5C6760] block">Tasa BCV Oficial</span>
              <p className="text-sm sm:text-base font-bold font-mono text-[#9E7416] tabular-nums">
                Bs. {bcvRate.toFixed(2)}
              </p>
              <p className="text-[10px] font-mono text-[#5C6760] truncate">Vigente en sistema</p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-1.5 p-1 neo-inset rounded-2xl mt-3">
            <button
              onClick={() => setActiveTab('csv_history')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'csv_history'
                  ? 'bg-[#143A2A] text-white shadow-xs'
                  : 'text-[#5C6760] hover:text-[#1A241E]'
              }`}
            >
              <Table className="w-4 h-4 shrink-0" />
              <span className="truncate">Historial CSV ({allTransactions.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('executive_excel')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'executive_excel'
                  ? 'bg-[#143A2A] text-white shadow-xs'
                  : 'text-[#5C6760] hover:text-[#1A241E]'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span className="truncate">Resumen Ejecutivo</span>
            </button>

            <button
              onClick={() => setActiveTab('whatsapp')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'whatsapp'
                  ? 'bg-[#1E5C3E] text-white shadow-xs'
                  : 'text-[#5C6760] hover:text-[#1A241E]'
              }`}
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span className="truncate">WhatsApp</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="mt-3 flex-1 overflow-y-auto space-y-3 pr-1">
            {activeTab === 'csv_history' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <div className="neo-inset rounded-2xl p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#1E5C3E]/15 text-[#1E5C3E] flex items-center justify-center shrink-0">
                        <Table className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-display text-sm font-bold text-[#1A241E]">
                          Exportación de Historial Contable (.CSV)
                        </h4>
                        <p className="text-xs text-[#5C6760] mt-1 leading-relaxed">
                          Exporta cada movimiento en formato tabular plano con naturaleza contable, categorías, estados, montos en USD y cálculo oficial en Bs. BCV.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleExportTransactionHistoryCSV}
                      disabled={filteredTransactions.length === 0}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all shadow-sm cursor-pointer bg-[#1E5C3E] hover:bg-[#15452E] text-white shrink-0 disabled:opacity-50"
                    >
                      {csvExportSuccess ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>¡CSV Exportado!</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          <span>Descargar CSV Contable</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Filters */}
                <div className="neo-inset rounded-2xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1A241E] flex items-center gap-1.5">
                      <Filter className="w-3.5 h-3.5 text-[#143A2A]" />
                      Parámetros de Exportación
                    </span>
                    <span className="text-[11px] text-[#5C6760] font-mono">
                      <strong className="text-[#1A241E]">{filteredMetrics.count}</strong> transacciones
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#5C6760] mb-1">
                        Tipo
                      </label>
                      <select
                        value={csvTypeFilter}
                        onChange={(e) => setCsvTypeFilter(e.target.value as 'all' | 'cashflow' | 'income_expense' | 'pending')}
                        className="w-full bg-white border border-[#143A2A]/15 text-xs text-[#1A241E] rounded-xl px-2.5 py-1.5 focus:border-[#143A2A] focus:outline-none cursor-pointer"
                      >
                        <option value="all">Todas ({allTransactions.length})</option>
                        <option value="cashflow">Solo Flujo Real</option>
                        <option value="income_expense">Ingresos y Egresos</option>
                        <option value="pending">Solo Pendientes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#5C6760] mb-1">
                        Período
                      </label>
                      <select
                        value={csvDateRange}
                        onChange={(e) => setCsvDateRange(e.target.value as 'all' | 'current_month' | 'last_30_days' | 'current_year')}
                        className="w-full bg-white border border-[#143A2A]/15 text-xs text-[#1A241E] rounded-xl px-2.5 py-1.5 focus:border-[#143A2A] focus:outline-none cursor-pointer"
                      >
                        <option value="all">Todo el Historial</option>
                        <option value="current_month">Mes Actual</option>
                        <option value="last_30_days">Últimos 30 Días</option>
                        <option value="current_year">Año en Curso</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#5C6760] mb-1">
                        Separador CSV
                      </label>
                      <select
                        value={csvDelimiter}
                        onChange={(e) => setCsvDelimiter(e.target.value as ';' | ',')}
                        className="w-full bg-white border border-[#143A2A]/15 text-xs text-[#1A241E] rounded-xl px-2.5 py-1.5 focus:border-[#143A2A] focus:outline-none cursor-pointer font-mono"
                      >
                        <option value=";">Punto y coma (;)</option>
                        <option value=",">Coma (,)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#5C6760] mb-1">
                        Orden
                      </label>
                      <select
                        value={csvSortOrder}
                        onChange={(e) => setCsvSortOrder(e.target.value as 'desc' | 'asc')}
                        className="w-full bg-white border border-[#143A2A]/15 text-xs text-[#1A241E] rounded-xl px-2.5 py-1.5 focus:border-[#143A2A] focus:outline-none cursor-pointer"
                      >
                        <option value="desc">Más recientes</option>
                        <option value="asc">Ascendente</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#143A2A]/10">
                    <div className="bg-white p-2 rounded-xl border border-[#143A2A]/10">
                      <span className="text-[10px] text-[#5C6760] block">Entradas</span>
                      <span className="text-xs font-bold text-[#1E5C3E] font-mono tabular-nums">
                        +{formatUSD(filteredMetrics.creditsUSD)}
                      </span>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-[#143A2A]/10">
                      <span className="text-[10px] text-[#5C6760] block">Salidas</span>
                      <span className="text-xs font-bold text-[#B52328] font-mono tabular-nums">
                        -{formatUSD(filteredMetrics.debitsUSD)}
                      </span>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-[#143A2A]/10">
                      <span className="text-[10px] text-[#5C6760] block">Neto</span>
                      <span
                        className={`text-xs font-bold font-mono tabular-nums ${
                          filteredMetrics.netUSD >= 0 ? 'text-[#1E5C3E]' : 'text-[#B52328]'
                        }`}
                      >
                        {formatUSD(filteredMetrics.netUSD)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Preview Table */}
                <div className="neo-inset rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1A241E] flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#143A2A]" />
                      Vista Previa
                    </span>
                    <span className="text-[10px] text-[#5C6760]">
                      Mostrando hasta 5 de {filteredTransactions.length} filas
                    </span>
                  </div>

                  {filteredTransactions.length === 0 ? (
                    <div className="text-center py-6 bg-white rounded-xl border border-[#143A2A]/10 text-[#5C6760] text-xs">
                      No hay transacciones que coincidan con los filtros seleccionados.
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-[#143A2A]/10 bg-white">
                      <table className="w-full text-left text-[11px] text-[#1A241E]">
                        <thead className="bg-[#143A2A] text-white uppercase text-[9px] tracking-wider font-bold">
                          <tr>
                            <th className="py-2 px-2.5">Fecha</th>
                            <th className="py-2 px-2.5">Tipo</th>
                            <th className="py-2 px-2.5">Concepto / Categoría</th>
                            <th className="py-2 px-2.5 text-right">USD</th>
                            <th className="py-2 px-2.5 text-right">Bs.</th>
                            <th className="py-2 px-2.5 text-center">Estado</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#143A2A]/8">
                          {filteredTransactions.slice(0, 5).map((t) => (
                            <tr key={t.id} className="hover:bg-[#F4F1EA]/70 transition-colors">
                              <td className="py-2 px-2.5 font-mono text-[#5C6760] whitespace-nowrap">
                                {t.date}
                              </td>
                              <td className="py-2 px-2.5 whitespace-nowrap font-bold text-[10px]">
                                <span
                                  className={
                                    t.type === 'INGRESO' || t.type === 'COBRO'
                                      ? 'text-[#1E5C3E]'
                                      : 'text-[#B52328]'
                                  }
                                >
                                  {t.typeLabel}
                                </span>
                              </td>
                              <td className="py-2 px-2.5 max-w-[180px] truncate">
                                <p className="font-semibold text-[#1A241E] truncate">{t.description}</p>
                                <p className="text-[10px] text-[#5C6760] truncate">{t.category}</p>
                              </td>
                              <td
                                className={`py-2 px-2.5 text-right font-mono font-bold whitespace-nowrap tabular-nums ${
                                  t.signedUSD > 0
                                    ? 'text-[#1E5C3E]'
                                    : t.signedUSD < 0
                                    ? 'text-[#B52328]'
                                    : 'text-[#5C6760]'
                                }`}
                              >
                                {t.signedUSD > 0 ? '+' : ''}
                                {formatUSD(t.amountUSD)}
                              </td>
                              <td className="py-2 px-2.5 text-right font-mono text-[#5C6760] text-[10px] whitespace-nowrap tabular-nums">
                                {formatBs(t.amountBs)}
                              </td>
                              <td className="py-2 px-2.5 text-center whitespace-nowrap">
                                <span
                                  className={`text-[9px] font-bold ${
                                    t.status === 'PAGADO' || t.status === 'COBRADO'
                                      ? 'text-[#1E5C3E]'
                                      : 'text-[#9E7416]'
                                  }`}
                                >
                                  {t.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'executive_excel' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <div className="neo-inset rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#1E5C3E]/15 text-[#1E5C3E] flex items-center justify-center shrink-0">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-display text-sm font-bold text-[#1A241E]">
                        Reporte Financiero Ejecutivo
                      </h4>
                      <p className="text-xs text-[#5C6760] mt-0.5">
                        Descarga una planilla estructurada por secciones con balance general, ingresos, egresos, cuentas por cobrar y deudas activas.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleExportExcel}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1E5C3E] hover:bg-[#15452E] text-white font-bold text-xs rounded-xl shadow-sm transition-all shrink-0 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar Balance Excel</span>
                  </button>
                </div>

                <div className="neo-inset rounded-2xl p-4 space-y-3">
                  <span className="text-xs font-bold text-[#1A241E] block">
                    Estructura del Archivo Ejecutivo:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#1A241E]">
                    <div className="bg-white p-2.5 rounded-xl border border-[#143A2A]/10 flex items-center justify-between">
                      <span className="text-[#5C6760]">1. Resumen de Saldos y BCV</span>
                      <span className="text-[#1E5C3E] font-mono font-bold">8 Métricas</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-[#143A2A]/10 flex items-center justify-between">
                      <span className="text-[#5C6760]">2. Tabla de Ingresos</span>
                      <span className="text-[#1A241E] font-mono font-bold">{data.incomes.length} filas</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-[#143A2A]/10 flex items-center justify-between">
                      <span className="text-[#5C6760]">3. Tabla de Egresos</span>
                      <span className="text-[#1A241E] font-mono font-bold">{data.expenses.length} filas</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-[#143A2A]/10 flex items-center justify-between">
                      <span className="text-[#5C6760]">4. Cobrar &amp; Deudas</span>
                      <span className="text-[#1A241E] font-mono font-bold">
                        {data.receivables.length + data.debts.length} filas
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'whatsapp' && (
              <div className="neo-inset rounded-2xl p-4 sm:p-5 space-y-3 animate-in fade-in duration-200">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1E5C3E]/15 text-[#1E5C3E] flex items-center justify-center shrink-0">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display text-sm font-bold text-[#1A241E]">
                      Compartir Balance por WhatsApp
                    </h4>
                    <p className="text-xs text-[#5C6760] mt-0.5">
                      Envía el resumen estructurado a tu propio chat, socios, contadores o clientes.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-bold text-[#1A241E] mb-1">
                      Número de WhatsApp (Opcional):
                    </label>
                    <input
                      type="text"
                      value={targetPhone}
                      onChange={(e) => setTargetPhone(e.target.value)}
                      placeholder="Ej: +58 414 1234567"
                      className="w-full bg-white border border-[#143A2A]/15 focus:border-[#1E5C3E] rounded-xl px-3 py-2 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-end gap-2">
                    <button
                      onClick={handleShareWhatsApp}
                      className="flex-1 py-2 px-3 bg-[#1E5C3E] hover:bg-[#15452E] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Enviar por WhatsApp</span>
                    </button>

                    <button
                      onClick={handleCopyText}
                      className="py-2 px-3 bg-white hover:bg-[#143A2A] text-[#1A241E] hover:text-white text-xs font-bold rounded-xl border border-[#143A2A]/15 transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="Copiar texto formateado"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-[#1E5C3E]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? '¡Copiado!' : 'Copiar'}</span>
                    </button>
                  </div>
                </div>

                <div className="mt-3">
                  <span className="text-[10px] uppercase font-bold text-[#5C6760] block mb-1">
                    Vista previa del mensaje:
                  </span>
                  <pre className="p-3 bg-white border border-[#143A2A]/10 rounded-xl text-[11px] text-[#1A241E] font-mono whitespace-pre-wrap max-h-36 overflow-y-auto leading-relaxed">
                    {generateWhatsAppText()}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="mt-4 pt-3 border-t border-[#143A2A]/10 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[11px] text-[#5C6760]">
              <Receipt className="w-3.5 h-3.5 text-[#1E5C3E]" />
              <span>
                Total registros en sistema:{' '}
                <strong className="text-[#1A241E] font-mono">{allTransactions.length}</strong>
              </span>
            </div>

            <button
              onClick={onClose}
              className="px-5 py-2 bg-[#143A2A] hover:bg-[#0E291D] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
