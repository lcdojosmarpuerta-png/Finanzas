import React, { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Tag,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  Filter,
  SlidersHorizontal,
  Coins,
  Send,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { formatUSD, formatBs, calcBs } from '../../services/bcvService.ts';
import { ExpenseItem } from '../../types/finance.ts';
import { ConfirmModal } from '../common/ConfirmModal.tsx';

interface ExpenseModuleProps {
  onOpenCategories: () => void;
}

const PRESET_EXPENSE_AMOUNTS = [10, 25, 50, 100, 200, 500];

export const ExpenseModule: React.FC<ExpenseModuleProps> = ({ onOpenCategories }) => {
  const {
    data,
    bcvRate,
    addExpense,
    updateExpense,
    deleteExpense,
    markExpenseAsPending,
    markExpenseAsPaid,
    abonarExpense,
    addDebt,
    clearExpenses,
    getCategoryById,
  } = useFinance();

  // Modern Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [amountUSD, setAmountUSD] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [initialStatus, setInitialStatus] = useState<'pagado' | 'pendiente'>('pagado');
  const [showSuccessBadge, setShowSuccessBadge] = useState(false);

  // Ventana emergente para filtros
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pagado' | 'pendiente'>('all');
  const [pendingSortOrder, setPendingSortOrder] = useState<'asc' | 'desc'>('asc');

  // Pantalla emergente de detalle y gestión de un egreso seleccionado (botón con solo icono)
  const [selectedExpenseId, setSelectedExpenseId] = useState<string | null>(null);
  const [isEditingInModal, setIsEditingInModal] = useState(false);
  const [isAbonandoInModal, setIsAbonandoInModal] = useState(false);
  const [abonoAmount, setAbonoAmount] = useState('');
  const [abonoDate, setAbonoDate] = useState(new Date().toISOString().split('T')[0]);
  const [registerAbonoPaid, setRegisterAbonoPaid] = useState(true);
  const [editDesc, setEditDesc] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editStatus, setEditStatus] = useState<'pagado' | 'pendiente'>('pagado');

  // Modals & Feedback
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [actionFeedbackMsg, setActionFeedbackMsg] = useState<string | null>(null);

  const expenseCategories = data.categories.filter((c) => c.type === 'expense');
  const activeCategoryId = categoryId || expenseCategories[0]?.id || 'cat-exp-1';

  const selectedExpense = useMemo(() => {
    if (!selectedExpenseId) return null;
    return data.expenses.find((e) => e.id === selectedExpenseId) || null;
  }, [data.expenses, selectedExpenseId]);

  const selectedCategory = useMemo(() => {
    if (categoryFilter === 'all') return null;
    return getCategoryById(categoryFilter);
  }, [categoryFilter, getCategoryById]);

  // Egresos base según la categoría activa
  const categoryBaseExpenses = useMemo(() => {
    if (categoryFilter === 'all') return data.expenses;
    return data.expenses.filter((e) => e.categoryId === categoryFilter);
  }, [data.expenses, categoryFilter]);

  // 1. SOLAMENTE la sumatoria de egresos pendientes para el indicador "Total de Egresos"
  const pendingExpensesForIndicator = useMemo(() => {
    return categoryBaseExpenses.filter((e) => e.status === 'pendiente');
  }, [categoryBaseExpenses]);

  const pendingTotalUSD = useMemo(() => {
    return pendingExpensesForIndicator.reduce((acc, item) => acc + item.amountUSD, 0);
  }, [pendingExpensesForIndicator]);

  const totalPaidCount = useMemo(() => {
    return categoryBaseExpenses.filter((e) => e.status === 'pagado').length;
  }, [categoryBaseExpenses]);

  const totalPendingCount = pendingExpensesForIndicator.length;

  const activeFiltersCount =
    (categoryFilter !== 'all' ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0);

  // Helper para extraer información del día: solo el número del día tiene tamaño y color dominante
  const getDayInfo = (dateStr?: string) => {
    if (!dateStr || dateStr === 'Sin fecha') {
      return { dayNumber: '--', monthStr: '' };
    }
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const dayNumber = parts[2];
      const monthIndex = parseInt(parts[1], 10) - 1;
      const monthNames = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
      const monthStr = monthNames[monthIndex] || '';
      return { dayNumber, monthStr };
    }
    return { dayNumber: '01', monthStr: '' };
  };

  // Helper para ordenar egresos según dirección ('asc' o 'desc')
  const sortExpenses = (itemsList: ExpenseItem[], order: 'asc' | 'desc' = 'asc') => {
    const parseDateMs = (dStr?: string) => {
      if (!dStr || dStr === 'Sin fecha') return 0;
      const parts = dStr.split('-').map(Number);
      if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
        return new Date(parts[0], parts[1] - 1, parts[2]).getTime();
      }
      const t = new Date(dStr).getTime();
      return isNaN(t) ? 0 : t;
    };

    return [...itemsList].sort((a, b) => {
      const timeA = parseDateMs(a.date);
      const timeB = parseDateMs(b.date);
      if (timeA !== timeB) {
        return order === 'asc' ? timeA - timeB : timeB - timeA;
      }
      return order === 'asc'
        ? (a.createdAt || '').localeCompare(b.createdAt || '')
        : (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  };

  const sortedPendingExpenses = useMemo(() => {
    const items = categoryBaseExpenses.filter((e) => e.status === 'pendiente');
    return sortExpenses(items, pendingSortOrder);
  }, [categoryBaseExpenses, pendingSortOrder]);

  const sortedPaidExpenses = useMemo(() => {
    const items = categoryBaseExpenses.filter((e) => e.status === 'pagado');
    return sortExpenses(items, 'asc');
  }, [categoryBaseExpenses]);

  const parsedFormAmount = parseFloat(amountUSD) || 0;
  const convertedBs = calcBs(parsedFormAmount, bcvRate);

  const handlePresetClick = (val: number) => {
    setAmountUSD(val.toString());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || parsedFormAmount <= 0) return;

    addExpense({
      description: description.trim(),
      amountUSD: parsedFormAmount,
      date,
      dueDate: initialStatus === 'pendiente' ? (dueDate || date) : undefined,
      categoryId: activeCategoryId,
      status: initialStatus,
    });

    setDescription('');
    setAmountUSD('');
    setDueDate('');
    setShowSuccessBadge(true);
    setTimeout(() => setShowSuccessBadge(false), 2500);
  };

  const handleOpenExpenseModal = (item: ExpenseItem) => {
    setSelectedExpenseId(item.id);
    setIsEditingInModal(false);
    setIsAbonandoInModal(false);
    setAbonoAmount('');
    setAbonoDate(new Date().toISOString().split('T')[0]);
    setRegisterAbonoPaid(true);
    setEditDesc(item.description);
    setEditAmount(item.amountUSD.toString());
    setEditDate(item.date);
    setEditDueDate(item.dueDate || item.date);
    setEditCategoryId(item.categoryId);
    setEditStatus(item.status);
  };

  const handleCloseExpenseModal = () => {
    setSelectedExpenseId(null);
    setIsEditingInModal(false);
    setIsAbonandoInModal(false);
    setAbonoAmount('');
  };

  const handleSaveEditInModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExpense) return;
    const num = parseFloat(editAmount);
    if (isNaN(num) || num <= 0 || !editDesc.trim()) return;

    updateExpense(selectedExpense.id, {
      description: editDesc.trim(),
      amountUSD: num,
      date: editDate,
      dueDate: editDueDate || editDate,
      categoryId: editCategoryId,
      status: editStatus,
      paidAt:
        editStatus === 'pagado'
          ? selectedExpense.paidAt || new Date().toISOString()
          : undefined,
    });
    setIsEditingInModal(false);
    setActionFeedbackMsg(`Egreso "${editDesc.trim()}" actualizado correctamente.`);
    setTimeout(() => setActionFeedbackMsg(null), 3500);
  };

  const handleToggleCancelPayFromModal = (item: ExpenseItem) => {
    const isPaid = item.status === 'pagado';
    if (isPaid) {
      markExpenseAsPending(item.id);
      setActionFeedbackMsg(
        `Egreso "${item.description}" movido a Pendientes por Pagar.`
      );
    } else {
      markExpenseAsPaid(item.id);
      setActionFeedbackMsg(
        `¡Egreso cancelado! -${formatUSD(item.amountUSD)} USD (${formatBs(calcBs(item.amountUSD, bcvRate))}) descontados del Saldo Neto Disponible.`
      );
    }
    handleCloseExpenseModal();
    setTimeout(() => setActionFeedbackMsg(null), 4500);
  };

  const parsedAbonoAmount = parseFloat(abonoAmount) || 0;

  const handleApplyAbonoInModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExpense) return;
    if (parsedAbonoAmount <= 0) return;

    const abonoApplied = Math.min(parsedAbonoAmount, selectedExpense.amountUSD);
    const newRemaining = Number(Math.max(0, selectedExpense.amountUSD - abonoApplied).toFixed(2));

    abonarExpense(selectedExpense.id, abonoApplied, abonoDate, registerAbonoPaid);

    if (newRemaining <= 0.001) {
      setActionFeedbackMsg(
        `¡Egreso "${selectedExpense.description}" cancelado totalmente con abono de ${formatUSD(abonoApplied)} USD!`
      );
    } else {
      setActionFeedbackMsg(
        `Abono de ${formatUSD(abonoApplied)} USD aplicado a "${selectedExpense.description}". Nuevo monto restante: ${formatUSD(newRemaining)} USD (${formatBs(calcBs(newRemaining, bcvRate))}).`
      );
    }

    handleCloseExpenseModal();
    setTimeout(() => setActionFeedbackMsg(null), 5000);
  };

  const handleSendToDebtFromModal = (item: ExpenseItem) => {
    const categoryName = getCategoryById(item.categoryId)?.name || 'Egreso Transferido';

    addDebt({
      description: item.description,
      creditor: categoryName,
      totalAmountUSD: item.amountUSD,
      date: item.date,
      dueDate: item.dueDate || item.date,
    });

    setActionFeedbackMsg(
      `¡Egreso "${item.description}" enviado como nueva deuda al módulo Control de Deudas (${formatUSD(item.amountUSD)} USD)!`
    );
    handleCloseExpenseModal();
    setTimeout(() => setActionFeedbackMsg(null), 5000);
  };

  // Helper de renderizado de lista separada por líneas en tema oscuro neomórfico
  const renderExpenseList = (items: ExpenseItem[]) => {
    return (
      <div className="w-full neo-surface rounded-3xl overflow-hidden divide-y divide-slate-800/80">
        {items.map((item) => {
          const category = getCategoryById(item.categoryId);
          const isPaid = item.status === 'pagado';
          const { dayNumber, monthStr } = getDayInfo(item.date);

          return (
            <div
              key={item.id}
              className="p-3.5 sm:px-6 sm:py-4 flex items-center justify-between gap-3 hover:bg-slate-800/30 transition-colors"
            >
              {/* 
                LADO IZQUIERDO:
                Solo el número de la fecha del día tiene tamaño dominante (text-2xl / text-3xl font-black font-mono)
                y color dominante cian (#00F0D1).
              */}
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <div className="shrink-0 w-11 sm:w-14 text-center">
                  <span className="block text-2xl sm:text-3xl font-black font-mono text-[#00F0D1] leading-none tabular-nums drop-shadow-[0_0_12px_rgba(0,240,209,0.35)]">
                    {dayNumber}
                  </span>
                  {monthStr && (
                    <span className="block text-[10px] sm:text-[11px] font-bold uppercase text-slate-400 mt-1 leading-none tracking-wider font-mono">
                      {monthStr}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs sm:text-sm font-extrabold text-white truncate">
                      {item.description}
                    </p>

                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isPaid
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                          : 'bg-red-950/80 text-red-300 border border-red-500/40'
                      }`}
                    >
                      {isPaid ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-[#00F0D1]" />
                          <span>Pagado</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3 h-3 text-red-400" />
                          <span>Pendiente</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 flex-wrap">
                    <span>{category?.name || 'General'}</span>
                    {!isPaid && item.dueDate && (
                      <>
                        <span>·</span>
                        <span className="font-mono text-red-400 font-semibold">
                          Vence: {item.dueDate}
                        </span>
                      </>
                    )}
                    <span>·</span>
                    <span className="font-mono text-slate-500 text-[10px]">{item.date}</span>
                  </div>
                </div>
              </div>

              {/* LADO DERECHO: Monto y Botón de Acción con SOLO UN ICONO */}
              <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
                <div className="text-right">
                  <p
                    className={`text-xs sm:text-base font-black font-mono tabular-nums ${
                      isPaid ? 'text-slate-200' : 'text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]'
                    }`}
                  >
                    -{formatUSD(item.amountUSD)} USD
                  </p>
                  <p className="text-[10px] font-mono text-slate-400 tabular-nums">
                    {formatBs(calcBs(item.amountUSD, bcvRate))}
                  </p>
                </div>

                {/* Botón de acción identificado SOLO CON UN ICONO */}
                <button
                  type="button"
                  onClick={() => handleOpenExpenseModal(item)}
                  className="p-2 sm:p-2.5 rounded-xl neo-circle text-[#00F0D1] hover:text-white transition-all active:scale-95 cursor-pointer shrink-0"
                  title="Gestionar egreso"
                  aria-label="Gestionar egreso"
                >
                  <SlidersHorizontal className="w-4 h-4 stroke-[2.4]" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Al principio del módulo: Formulario al desplegarse, o barra con Nuevo Egreso y Botón Filtros */}
      {isFormOpen ? (
        <div className="bg-[#0F172A]/95 border-2 border-emerald-500/50 rounded-3xl p-5 sm:p-7 shadow-[0_14px_40px_rgba(0,0,0,0.8),0_0_20px_rgba(16,185,129,0.15)] relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 relative z-10">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold block">
                Nuevo Registro
              </span>
              <h3 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2 mt-0.5">
                <Plus className="w-5 h-5 text-emerald-400" />
                Registrar Egreso
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {onOpenCategories && (
                <button
                  type="button"
                  onClick={onOpenCategories}
                  className="text-xs text-slate-300 hover:text-white font-bold flex items-center gap-1 cursor-pointer bg-slate-900 px-2.5 py-1.5 rounded-xl border border-slate-700"
                >
                  <Tag className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Categorías</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                title="Cerrar formulario"
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4 relative z-10">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Monto del Gasto (USD $) *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-slate-500 text-sm font-mono font-bold">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amountUSD}
                  onChange={(e) => setAmountUSD(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-950 border-2 border-slate-800 focus:border-emerald-400 rounded-2xl pl-8 pr-4 py-2.5 text-sm sm:text-base font-mono font-bold text-white placeholder-slate-600 focus:outline-none shadow-inner transition-colors"
                />
              </div>

              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                <span className="text-[10px] text-slate-500 font-mono">Montos rápidos:</span>
                {PRESET_EXPENSE_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handlePresetClick(amt)}
                    className="px-2.5 py-0.5 text-[11px] font-mono font-bold rounded-lg bg-slate-900 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 border border-slate-800 transition-colors cursor-pointer"
                  >
                    ${amt}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs font-mono shadow-inner">
                <div>
                  <span className="text-[10px] text-slate-400 block">Reconversión BCV:</span>
                  <span className="text-sm font-black text-red-400 tabular-nums">
                    {formatBs(convertedBs)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">Tasa BCV:</span>
                  <span className="text-xs font-bold text-white">Bs. {bcvRate.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Categoría del Egreso *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {expenseCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                      activeCategoryId === cat.id
                        ? 'border-emerald-500 bg-emerald-950/60 text-white font-black shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-bold truncate">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Concepto / Motivo del Egreso *
              </label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej: Mercado mensual, Alquiler, Repuestos..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-400 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none shadow-inner"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center justify-between">
                <span>Fecha del Egreso *</span>
                <span className="text-[10px] text-slate-500">Por defecto: Hoy</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none shadow-inner"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Estado de Liquidación *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInitialStatus('pagado')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    initialStatus === 'pagado'
                      ? 'bg-emerald-950/80 border border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Pagado / Depositado</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInitialStatus('pendiente')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    initialStatus === 'pendiente'
                      ? 'bg-red-950/80 border border-red-500 text-red-300 shadow-[0_0_12px_rgba(239,68,68,0.3)]'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Pendiente</span>
                </button>
              </div>

              {initialStatus === 'pendiente' && (
                <div className="mt-3 p-3 bg-red-950/40 border border-red-500/40 rounded-xl space-y-1 animate-in fade-in duration-200">
                  <label className="block text-xs font-bold text-red-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Fecha Límite / Vencimiento *</span>
                  </label>
                  <input
                    type="date"
                    value={dueDate || date}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-slate-950 border border-red-500/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="py-3 px-5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-2xl transition-all cursor-pointer border border-slate-800"
              >
                Cerrar
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-5 bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs sm:text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer border border-emerald-600/50"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Guardar Egreso</span>
              </button>
            </div>

            {showSuccessBadge && (
              <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 text-xs text-center font-bold flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>¡Egreso registrado exitosamente!</span>
              </div>
            )}
          </form>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2.5 flex-wrap">
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setIsFormOpen(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#00F0D1] to-[#00C2A8] text-[#19202D] font-black text-sm shadow-[0_4px_18px_rgba(0,240,209,0.35)] transition-all cursor-pointer active:scale-95"
            >
              <Plus className="w-5 h-5 stroke-[2.8]" />
              <span>Nuevo Egreso</span>
            </button>

            {/* Botón de acción "Filtros" que abre la ventana emergente */}
            <button
              type="button"
              onClick={() => setIsFilterModalOpen(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl neo-circle text-white font-extrabold text-sm transition-all cursor-pointer active:scale-95"
              title="Abrir ventana para seleccionar filtros de egresos"
            >
              <Filter className="w-4 h-4 text-[#00F0D1]" />
              <span>Filtros</span>
              {activeFiltersCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#00F0D1] text-[#19202D] text-[11px] font-mono font-black">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>

          {data.expenses.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="p-3 text-slate-400 hover:text-red-400 neo-circle rounded-2xl transition-all cursor-pointer shrink-0"
              title="Limpiar todos los egresos registrados"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Alerta de confirmación de acción */}
      {actionFeedbackMsg && (
        <div className="p-4 neo-surface rounded-2xl text-white text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 shadow-[0_0_25px_rgba(0,240,209,0.25)] border border-[#00F0D1]/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl neo-circle text-[#00F0D1] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <p className="font-bold text-white text-sm">{actionFeedbackMsg}</p>
          </div>
          <button
            onClick={() => setActionFeedbackMsg(null)}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 
        =========================================================
        2. HERO ÁREA: TOTAL DE EGRESOS (NEOMÓRFICO CON ALTO CONTRASTE)
        Muestra SOLAMENTE la sumatoria de egresos pendientes
        =========================================================
      */}
      <div className="relative neo-surface rounded-[32px] p-6 sm:p-8 text-center overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 sm:w-96 h-80 sm:h-96 pointer-events-none rounded-full blur-3xl opacity-10 bg-red-600" />

        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-slate-400 block">
              Total de Egresos
            </span>
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full neo-inset text-red-400 font-bold">
              {pendingExpensesForIndicator.length}{' '}
              {pendingExpensesForIndicator.length === 1 ? 'pendiente' : 'pendientes'}
            </span>
          </div>

          <div className="flex items-baseline justify-center gap-2">
            <span className="text-4xl xs:text-5xl sm:text-6xl md:text-7xl font-black tracking-tight tabular-nums font-mono text-red-400 drop-shadow-[0_0_20px_rgba(239,68,68,0.3)]">
              {formatUSD(pendingTotalUSD)}
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-400 font-mono">USD</span>
          </div>

          <div className="pt-1">
            <p className="text-xl sm:text-2xl font-black text-[#00F0D1] neo-inset inline-block px-6 py-2 rounded-2xl font-mono tabular-nums shadow-inner">
              {formatBs(calcBs(pendingTotalUSD, bcvRate))}
            </p>
            <p className="text-[11px] sm:text-xs text-slate-400 font-sans mt-2 font-medium">
              Al cambio oficial BCV (@ Bs. {bcvRate.toFixed(2)}) · Egresos Pendientes
            </p>
          </div>

          {(categoryFilter !== 'all' || statusFilter !== 'all') && (
            <div className="flex items-center justify-center gap-2 pt-2 flex-wrap">
              {categoryFilter !== 'all' && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-900 text-slate-300 border border-slate-700">
                  Categoría: <strong>{selectedCategory?.name || 'Seleccionada'}</strong>
                </span>
              )}
              {statusFilter !== 'all' && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-900 text-slate-300 border border-slate-700">
                  Estado: <strong className="capitalize">{statusFilter}</strong>
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setStatusFilter('all');
                }}
                className="text-[11px] text-emerald-400 hover:underline cursor-pointer ml-1 font-bold"
              >
                Quitar filtros
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 
        =========================================================
        3. LISTADOS SEPARADOS POR LÍNEAS (TEMA OSCURO CON ALTO CONTRASTE)
        - SOLO EL NÚMERO DE LA FECHA DEL DÍA TIENE TAMAÑO Y COLOR DOMINANTE
          Y ESTÁ UBICADO EN LA PARTE IZQUIERDA
        - EL BOTÓN DE ACCIÓN ESTÁ IDENTIFICADO SOLO CON UN ICONO
        - ORDEN ASCENDENTE (PENDIENTES PRIMERO, PAGADOS AL FINAL)
        =========================================================
      */}
      <div className="w-full space-y-8">
        {categoryBaseExpenses.length === 0 ? (
          <div className="bg-[#0F172A]/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-12 text-center space-y-3 shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
            <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-sm font-bold text-white">
              {data.expenses.length === 0
                ? 'No hay egresos registrados'
                : 'No hay egresos en la categoría seleccionada'}
            </p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {data.expenses.length === 0
                ? 'Aún no has registrado ningún egreso. Comienza agregando tu primer gasto.'
                : 'Cambia los filtros desde el botón "Filtros" o agrega un nuevo egreso.'}
            </p>
            {!isFormOpen && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black rounded-xl shadow-[0_0_20px_rgba(52,211,153,0.35)] cursor-pointer transition-all active:scale-95"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Agregar Egreso</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* BLOQUE SUPERIOR: EGRESOS PENDIENTES (Orden Ascendente) */}
            {(statusFilter === 'all' || statusFilter === 'pendiente') && (
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 px-1 flex-wrap gap-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-xl bg-red-950/80 text-red-400 border border-red-500/40 flex items-center justify-center shrink-0 shadow-xs">
                        <Clock className="w-4 h-4" />
                      </div>
                      <h3 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
                        Egresos Pendientes ({totalPendingCount})
                      </h3>
                    </div>

                    {/* Botón de acción para alternar orden Ascendente / Descendente inmediatamente a la derecha del título */}
                    <button
                      type="button"
                      onClick={() => setPendingSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl neo-circle text-[#00F0D1] hover:text-white text-xs font-mono font-bold transition-all cursor-pointer active:scale-95"
                      title={`Alternar ordenamiento: cambiar a ${pendingSortOrder === 'asc' ? 'Descendente' : 'Ascendente'}`}
                    >
                      {pendingSortOrder === 'asc' ? (
                        <>
                          <ArrowUp className="w-3.5 h-3.5 text-[#00F0D1] stroke-[2.5]" />
                          <span>Ascendente</span>
                        </>
                      ) : (
                        <>
                          <ArrowDown className="w-3.5 h-3.5 text-[#00F0D1] stroke-[2.5]" />
                          <span>Descendente</span>
                        </>
                      )}
                    </button>
                  </div>

                  <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                    {pendingSortOrder === 'asc' ? 'Orden: Más antiguos primero' : 'Orden: Más recientes primero'}
                  </span>
                </div>

                {sortedPendingExpenses.length === 0 ? (
                  <div className="p-6 bg-[#0F172A]/90 border border-slate-800 rounded-2xl text-center text-xs font-semibold text-slate-400">
                    ✓ No hay egresos pendientes en esta selección.
                  </div>
                ) : (
                  renderExpenseList(sortedPendingExpenses)
                )}
              </div>
            )}

            {/* BLOQUE FINAL: EGRESOS PAGADOS (Orden Ascendente) */}
            {(statusFilter === 'all' || statusFilter === 'pagado') && (
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 px-1">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-slate-900 text-emerald-400 border border-slate-700 flex items-center justify-center shrink-0 shadow-xs">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
                      Egresos Pagados ({totalPaidCount})
                    </h3>
                  </div>

                  <span className="text-[11px] font-mono font-bold text-emerald-400 bg-slate-900/90 px-2.5 py-1 rounded-xl border border-slate-800 flex items-center gap-1 shadow-sm">
                    <ArrowUp className="w-3 h-3 text-emerald-400" />
                    <span>Fecha Ascendente</span>
                  </span>
                </div>

                {sortedPaidExpenses.length === 0 ? (
                  <div className="p-6 bg-[#0F172A]/90 border border-slate-800 rounded-2xl text-center text-xs font-semibold text-slate-400">
                    No hay egresos pagados en esta selección.
                  </div>
                ) : (
                  renderExpenseList(sortedPaidExpenses)
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* 
        =========================================================
        VENTANA EMERGENTE DE FILTROS (TEMA OSCURO CON ALTO CONTRASTE)
        =========================================================
      */}
      {isFilterModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#070B12]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsFilterModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#0F172A] border-2 border-emerald-500/60 rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(16,185,129,0.2)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0B0F19] px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Filter className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base sm:text-lg font-black text-white">
                  Filtros de Egresos
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* Filtro por Estado */}
              <div>
                <label className="text-xs font-black text-slate-300 uppercase tracking-wider block mb-2">
                  Estado del Egreso
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                      statusFilter === 'all'
                        ? 'bg-slate-800 text-white border-slate-600 shadow-sm'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    Todos ({totalPaidCount + totalPendingCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('pendiente')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                      statusFilter === 'pendiente'
                        ? 'bg-red-600 text-white border-red-500 shadow-sm'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    Pendientes ({totalPendingCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('pagado')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                      statusFilter === 'pagado'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    Pagados ({totalPaidCount})
                  </button>
                </div>
              </div>

              {/* Filtro por Categoría */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-black text-slate-300 uppercase tracking-wider">
                    Categoría
                  </label>
                  {onOpenCategories && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsFilterModalOpen(false);
                        onOpenCategories();
                      }}
                      className="text-xs font-bold text-emerald-400 hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <Tag className="w-3 h-3" />
                      <span>Gestionar Categorías</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                  <button
                    type="button"
                    onClick={() => setCategoryFilter('all')}
                    className={`p-2.5 rounded-xl border text-left text-xs font-black transition-all cursor-pointer ${
                      categoryFilter === 'all'
                        ? 'bg-slate-800 text-white border-slate-600'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900'
                    }`}
                  >
                    Todas ({expenseCategories.length})
                  </button>
                  {expenseCategories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategoryFilter(c.id)}
                      className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer truncate ${
                        categoryFilter === c.id
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('all');
                    setStatusFilter('all');
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-slate-300 cursor-pointer border border-slate-700"
                >
                  Restablecer
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterModalOpen(false)}
                  className="px-6 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-black text-slate-950 shadow-md cursor-pointer"
                >
                  Aplicar Filtros
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 
        =========================================================
        PANTALLA EMERGENTE DEL EGRESO (TEMA OSCURO CON ALTO CONTRASTE)
        =========================================================
      */}
      {selectedExpense && (
        <div
          className="fixed inset-0 z-50 bg-[#070B12]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
          onClick={handleCloseExpenseModal}
        >
          <div
            className="w-full max-w-lg neo-surface border border-slate-700/80 rounded-3xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#151B27]/90 px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#00F0D1] font-bold block">
                  Gestión de Movimiento
                </span>
                <h3 className="text-base sm:text-lg font-black text-white">
                  {isEditingInModal
                    ? 'Editar Egreso'
                    : isAbonandoInModal
                    ? 'Abonar al Egreso'
                    : 'Detalle del Egreso'}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseExpenseModal}
                className="w-9 h-9 rounded-full neo-circle flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-5">
              {isAbonandoInModal ? (
                <form onSubmit={handleApplyAbonoInModal} className="space-y-4">
                  <div className="neo-inset rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-400">Egreso:</span>
                      <span className="text-xs sm:text-sm font-black text-white truncate">
                        {selectedExpense.description}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5">
                      <span className="text-xs font-bold text-slate-400">Monto actual del egreso:</span>
                      <div className="text-right">
                        <span className="text-base font-black font-mono text-red-400 block tabular-nums">
                          {formatUSD(selectedExpense.amountUSD)} USD
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {formatBs(calcBs(selectedExpense.amountUSD, bcvRate))}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1.5">
                      Monto a Abonar (USD $) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-slate-500 text-sm font-mono font-bold">$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        max={selectedExpense.amountUSD}
                        required
                        autoFocus
                        value={abonoAmount}
                        onChange={(e) => setAbonoAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full neo-inset rounded-xl pl-8 pr-4 py-2.5 text-sm font-mono font-bold text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span className="text-[10px] text-slate-400 font-mono">Atajos:</span>
                      {[0.25, 0.5, 0.75].map((pct) => {
                        const val = Number((selectedExpense.amountUSD * pct).toFixed(2));
                        if (val <= 0) return null;
                        return (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => setAbonoAmount(val.toString())}
                            className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg neo-surface text-[#00F0D1] hover:text-white transition-colors cursor-pointer"
                          >
                            {Math.round(pct * 100)}% ({formatUSD(val)})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="neo-inset rounded-2xl p-3.5 space-y-1.5 text-xs font-mono">
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Monto abonado:</span>
                      <span className="text-[#00F0D1] font-bold tabular-nums">
                        -{formatUSD(Math.min(parsedAbonoAmount, selectedExpense.amountUSD))} USD
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1.5 border-t border-white/5">
                      <span className="font-sans font-bold text-slate-300">
                        Nuevo saldo del egreso:
                      </span>
                      <div className="text-right">
                        <span className="text-sm font-black text-white tabular-nums block">
                          {formatUSD(Math.max(0, selectedExpense.amountUSD - parsedAbonoAmount))} USD
                        </span>
                        <span className="text-[10px] text-slate-400 tabular-nums">
                          {formatBs(calcBs(Math.max(0, selectedExpense.amountUSD - parsedAbonoAmount), bcvRate))}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">
                      Fecha del Abono
                    </label>
                    <input
                      type="date"
                      required
                      value={abonoDate}
                      onChange={(e) => setAbonoDate(e.target.value)}
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                    />
                  </div>

                  {selectedExpense.status === 'pendiente' && (
                    <label className="flex items-center gap-2.5 p-3 rounded-xl neo-inset cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={registerAbonoPaid}
                        onChange={(e) => setRegisterAbonoPaid(e.target.checked)}
                        className="w-4 h-4 accent-[#00F0D1] rounded cursor-pointer"
                      />
                      <span className="text-xs text-slate-300 font-medium leading-snug">
                        Registrar monto abonado en Egresos Pagados (descontar del Saldo Neto)
                      </span>
                    </label>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAbonandoInModal(false);
                        setAbonoAmount('');
                      }}
                      className="px-4 py-2.5 rounded-xl neo-surface text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                    >
                      Volver
                    </button>
                    <button
                      type="submit"
                      disabled={parsedAbonoAmount <= 0}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00F0D1] to-[#00C2A8] text-[#19202D] text-xs font-black shadow-[0_4px_16px_rgba(0,240,209,0.3)] hover:brightness-110 disabled:opacity-50 cursor-pointer"
                    >
                      Aplicar Abono
                    </button>
                  </div>
                </form>
              ) : !isEditingInModal ? (
                <>
                  <div className="neo-inset rounded-2xl p-4 space-y-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-slate-400 block">
                        Descripción
                      </span>
                      <p className="text-base sm:text-lg font-black text-white mt-0.5">
                        {selectedExpense.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Monto en USD
                        </span>
                        <p className="text-xl font-black font-mono text-red-400 tabular-nums">
                          -{formatUSD(selectedExpense.amountUSD)} USD
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Al Cambio BCV
                        </span>
                        <p className="text-base font-extrabold font-mono text-white tabular-nums">
                          {formatBs(calcBs(selectedExpense.amountUSD, bcvRate))}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Fecha
                        </span>
                        <p className="font-mono font-bold text-white">
                          {selectedExpense.date}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Categoría
                        </span>
                        <p className="font-bold text-white">
                          {getCategoryById(selectedExpense.categoryId)?.name || 'General'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Estado Actual
                        </span>
                        <p
                          className={`font-extrabold ${
                            selectedExpense.status === 'pagado'
                              ? 'text-[#00F0D1]'
                              : 'text-red-400'
                          }`}
                        >
                          {selectedExpense.status === 'pagado'
                            ? '✓ Cancelado / Pagado'
                            : '⏳ Pendiente por Pagar'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Fecha de Vencimiento
                        </span>
                        <p className="font-mono font-bold text-white">
                          {selectedExpense.dueDate || selectedExpense.date}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Acciones del Modal en formato horizontal (uno al lado del otro): Cancelar, Abonar, Enviar, Edición, Eliminar */}
                  <div className="grid grid-cols-5 gap-1 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCancelPayFromModal(selectedExpense)}
                      className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl text-[10px] sm:text-xs font-black transition-all cursor-pointer ${
                        selectedExpense.status === 'pagado'
                          ? 'neo-surface text-slate-200 hover:text-white border border-slate-700/60'
                          : 'bg-gradient-to-r from-[#00F0D1] to-[#00C2A8] text-[#19202D] shadow-[0_4px_16px_rgba(0,240,209,0.35)] hover:brightness-110'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">
                        {selectedExpense.status === 'pagado' ? 'Pendiente' : 'Cancelar'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAbonoAmount('');
                        setAbonoDate(new Date().toISOString().split('T')[0]);
                        setIsAbonandoInModal(true);
                      }}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl neo-surface text-[#00F0D1] hover:text-white border border-[#00F0D1]/30 text-[10px] sm:text-xs font-bold transition-all cursor-pointer"
                    >
                      <Coins className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Abonar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSendToDebtFromModal(selectedExpense)}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl neo-surface text-sky-400 hover:text-white border border-sky-400/30 text-[10px] sm:text-xs font-bold transition-all cursor-pointer"
                      title="Enviar este egreso como nueva deuda"
                    >
                      <Send className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Enviar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsEditingInModal(true)}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl neo-surface text-white hover:text-[#00F0D1] border border-slate-700/60 text-[10px] sm:text-xs font-bold transition-all cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4 shrink-0 text-[#00F0D1]" />
                      <span className="truncate w-full text-center">Edición</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setItemToDelete(selectedExpense.id);
                      }}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl bg-[#FF5A79]/15 hover:bg-[#FF5A79] text-[#FF5A79] hover:text-white border border-[#FF5A79]/40 text-[10px] sm:text-xs font-bold transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Eliminar</span>
                    </button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleSaveEditInModal} className="space-y-3.5">
                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">
                      Descripción / Concepto *
                    </label>
                    <input
                      type="text"
                      required
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        Monto (USD) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        Fecha *
                      </label>
                      <input
                        type="date"
                        required
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        Categoría
                      </label>
                      <select
                        value={editCategoryId}
                        onChange={(e) => setEditCategoryId(e.target.value)}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                      >
                        {expenseCategories.map((c) => (
                          <option key={c.id} value={c.id} className="bg-[#19202D]">
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        Estado
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as 'pagado' | 'pendiente')}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                      >
                        <option value="pendiente" className="bg-[#19202D]">Pendiente</option>
                        <option value="pagado" className="bg-[#19202D]">Cancelado / Pagado</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">
                      Fecha Límite / Vencimiento
                    </label>
                    <input
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingInModal(false)}
                      className="px-4 py-2 rounded-xl neo-surface text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                    >
                      Volver
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#00F0D1] to-[#00C2A8] text-xs font-black text-[#19202D] shadow-md cursor-pointer"
                    >
                      Guardar Cambios
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modals */}
      <ConfirmModal
        isOpen={confirmClearOpen}
        title="¿Limpiar todos los egresos?"
        message="Esta acción eliminará todos los egresos (tanto pagados como pendientes) y actualizará el Saldo Neto Disponible."
        confirmText="Sí, limpiar todo"
        cancelText="Cancelar"
        isDestructive={true}
        onConfirm={() => {
          clearExpenses();
          setConfirmClearOpen(false);
        }}
        onClose={() => setConfirmClearOpen(false)}
      />

      <ConfirmModal
        isOpen={!!itemToDelete}
        title="¿Eliminar este egreso?"
        message="Esta operación se eliminará permanentemente de tu registro financiero."
        confirmText="Eliminar"
        cancelText="Cancelar"
        isDestructive={true}
        onConfirm={() => {
          if (itemToDelete) {
            deleteExpense(itemToDelete);
            if (selectedExpenseId === itemToDelete) {
              handleCloseExpenseModal();
            }
            setItemToDelete(null);
          }
        }}
        onClose={() => setItemToDelete(null)}
      />
    </div>
  );
};
