import React, { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  Clock,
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
import { UserProfileBar } from '../common/UserProfileBar.tsx';

interface ExpenseModuleProps {
  onOpenCategories: () => void;
  onOpenProfile: () => void;
}

const PRESET_EXPENSE_AMOUNTS = [10, 25, 50, 100, 200, 500];

export const ExpenseModule: React.FC<ExpenseModuleProps> = ({
  onOpenCategories,
  onOpenProfile,
}) => {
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

  // Form states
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
  const [pendingSortOrder, setPendingSortOrder] = useState<'asc' | 'desc'>('asc');

  // Pantalla emergente de detalle y gestión de un egreso seleccionado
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

  const categoryBaseExpenses = useMemo(() => {
    if (categoryFilter === 'all') return data.expenses;
    return data.expenses.filter((e) => e.categoryId === categoryFilter);
  }, [data.expenses, categoryFilter]);

  const pendingExpensesForIndicator = useMemo(() => {
    return categoryBaseExpenses.filter((e) => e.status === 'pendiente');
  }, [categoryBaseExpenses]);

  const pendingTotalUSD = useMemo(() => {
    return pendingExpensesForIndicator.reduce((acc, item) => acc + item.amountUSD, 0);
  }, [pendingExpensesForIndicator]);

  const totalPendingCount = pendingExpensesForIndicator.length;

  const activeFiltersCount = categoryFilter !== 'all' ? 1 : 0;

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

  const renderExpenseList = (items: ExpenseItem[]) => {
    return (
      <div className="w-full neo-surface rounded-2xl overflow-hidden divide-y divide-[#09184D]/8">
        {items.map((item) => {
          const category = getCategoryById(item.categoryId);
          const isPaid = item.status === 'pagado';
          const { dayNumber, monthStr } = getDayInfo(item.date);

          return (
            <div
              key={item.id}
              className="p-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3 hover:bg-[#EDF2FA]/60 transition-colors"
            >
              {/* LADO IZQUIERDO: Número de la fecha del día dominante */}
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="shrink-0 w-11 sm:w-12 text-center">
                  <span className="block text-2xl sm:text-3xl font-bold font-mono text-[#7B5BF2] leading-none tabular-nums">
                    {dayNumber}
                  </span>
                  {monthStr && (
                    <span className="block text-[10px] font-semibold uppercase text-[#808085] mt-1 leading-none font-mono">
                      {monthStr}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-[#2F2E2E] truncate">
                    {item.description}
                  </p>

                  <div className="flex items-center gap-1.5 text-[11px] text-[#808085] mt-0.5 flex-wrap">
                    <span>{category?.name || 'General'}</span>
                    <span>·</span>
                    <span className={isPaid ? 'text-[#09184D] font-medium' : 'text-[#7B5BF2] font-semibold'}>
                      {isPaid ? 'Pagado' : 'Pendiente'}
                    </span>
                    {!isPaid && item.dueDate && (
                      <>
                        <span>·</span>
                        <span className="font-mono text-[#2F2E2E] font-medium">
                          Vence: {item.dueDate}
                        </span>
                      </>
                    )}
                    <span>·</span>
                    <span className="font-mono text-[#808085] text-[10px]">{item.date}</span>
                  </div>
                </div>
              </div>

              {/* LADO DERECHO: Monto y Botón de Acción con SOLO UN ICONO */}
              <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                <div className="text-right">
                  <p className="text-xs sm:text-sm font-bold font-mono tabular-nums text-[#2F2E2E]">
                    -{formatUSD(item.amountUSD)} USD
                  </p>
                  <p className="text-[10px] font-mono text-[#808085] tabular-nums">
                    {formatBs(calcBs(item.amountUSD, bcvRate))}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenExpenseModal(item)}
                  className="p-2 rounded-xl neo-circle text-[#2F2E2E] hover:bg-[#7B5BF2] hover:text-white transition-all cursor-pointer shrink-0"
                  title="Gestionar egreso"
                  aria-label="Gestionar egreso"
                >
                  <SlidersHorizontal className="w-4 h-4" />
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
      <UserProfileBar onOpenProfile={onOpenProfile} />

      {/* 1. Formulario o barra con Nuevo Egreso y Botón Filtros */}
      {isFormOpen ? (
        <div className="neo-surface rounded-2xl p-5 sm:p-6 relative overflow-hidden animate-in fade-in duration-150">
          <div className="flex items-center justify-between pb-3.5 border-b border-[#09184D]/10">
            <div>
              <span className="text-[11px] font-semibold text-[#7B5BF2] block">
                Nuevo Registro
              </span>
              <h3 className="text-base font-bold text-[#2F2E2E] tracking-tight flex items-center gap-2 mt-0.5">
                <Plus className="w-4 h-4 text-[#7B5BF2]" />
                Registrar Egreso
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {onOpenCategories && (
                <button
                  type="button"
                  onClick={onOpenCategories}
                  className="text-xs text-[#2F2E2E] hover:text-[#7B5BF2] font-semibold flex items-center gap-1 cursor-pointer neo-circle px-3 py-1.5 rounded-xl"
                >
                  <Tag className="w-3.5 h-3.5 text-[#7B5BF2]" />
                  <span>Categorías</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                title="Cerrar formulario"
                className="p-1.5 text-[#808085] hover:text-[#2F2E2E] neo-circle rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4 relative z-10">
            <div>
              <label className="block text-xs font-bold text-[#2F2E2E] mb-1.5">
                Monto del Gasto (USD $) *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-[#808085] text-sm font-mono font-bold">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amountUSD}
                  onChange={(e) => setAmountUSD(e.target.value)}
                  placeholder="0.00"
                  className="w-full neo-inset focus:border-[#7B5BF2] rounded-2xl pl-8 pr-4 py-2.5 text-sm sm:text-base font-mono font-bold text-[#2F2E2E] placeholder-[#808085] focus:outline-none transition-colors"
                />
              </div>

              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                <span className="text-[10px] text-[#808085] font-mono">Montos rápidos:</span>
                {PRESET_EXPENSE_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handlePresetClick(amt)}
                    className="px-2.5 py-0.5 text-[11px] font-mono font-bold rounded-lg bg-[#EDF2FA] text-[#7B5BF2] hover:bg-[#7B5BF2] hover:text-white border border-[#7B5BF2]/25 transition-colors cursor-pointer"
                  >
                    ${amt}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 p-3 neo-inset rounded-xl flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-[10px] text-[#808085] block">Reconversión BCV:</span>
                  <span className="text-sm font-bold text-[#7B5BF2] tabular-nums">
                    {formatBs(convertedBs)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-[#808085] block">Tasa BCV:</span>
                  <span className="text-xs font-bold text-[#2F2E2E]">Bs. {bcvRate.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2F2E2E] mb-1">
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
                        ? 'border-[#7B5BF2] bg-[#7B5BF2] text-white font-bold shadow-xs'
                        : 'neo-inset text-[#808085] hover:text-[#2F2E2E]'
                    }`}
                  >
                    <span className="text-xs font-semibold truncate">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2F2E2E] mb-1">
                Concepto / Motivo del Egreso *
              </label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej: Mercado mensual, Alquiler, Repuestos..."
                className="w-full neo-inset focus:border-[#7B5BF2] rounded-xl px-3.5 py-2.5 text-xs text-[#2F2E2E] placeholder-[#808085] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2F2E2E] mb-1 flex items-center justify-between">
                <span>Fecha del Egreso *</span>
                <span className="text-[10px] text-[#808085]">Por defecto: Hoy</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full neo-inset focus:border-[#7B5BF2] rounded-xl px-3 py-2 text-xs text-[#2F2E2E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2F2E2E] mb-1.5">
                Estado de Liquidación *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInitialStatus('pagado')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    initialStatus === 'pagado'
                      ? 'bg-[#09184D] border border-[#09184D] text-white shadow-xs'
                      : 'neo-inset text-[#808085] hover:text-[#2F2E2E]'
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
                      ? 'bg-[#7B5BF2] border border-[#7B5BF2] text-white shadow-xs'
                      : 'neo-inset text-[#808085] hover:text-[#2F2E2E]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Pendiente</span>
                </button>
              </div>

              {initialStatus === 'pendiente' && (
                <div className="mt-3 p-3 bg-[#7B5BF2]/10 border border-[#7B5BF2]/25 rounded-xl space-y-1.5 animate-in fade-in duration-200">
                  <label className="block text-xs font-bold text-[#2F2E2E] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#7B5BF2]" />
                    <span>Fecha Límite / Vencimiento *</span>
                  </label>
                  <input
                    type="date"
                    value={dueDate || date}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-white border border-[#7B5BF2]/30 rounded-xl px-3 py-2 text-xs text-[#2F2E2E] focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="py-2.5 px-4 neo-circle text-[#808085] hover:text-[#2F2E2E] font-semibold text-xs rounded-xl transition-all cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 px-5 bg-[#7B5BF2] hover:bg-[#6846E8] text-white font-semibold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Guardar Egreso</span>
              </button>
            </div>

            {showSuccessBadge && (
              <div className="p-2.5 rounded-xl bg-[#7B5BF2]/10 border border-[#7B5BF2]/25 text-[#7B5BF2] text-xs text-center font-semibold flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4 text-[#7B5BF2]" />
                <span>¡Egreso registrado exitosamente!</span>
              </div>
            )}
          </form>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2.5 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setIsFormOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7B5BF2] hover:bg-[#6846E8] text-white font-semibold text-xs sm:text-sm transition-all cursor-pointer active:scale-95 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Egreso</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFilterModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#09184D]/10 text-[#2F2E2E] hover:border-[#7B5BF2]/40 font-medium text-xs sm:text-sm transition-all cursor-pointer shadow-xs"
              title="Filtrar por categoría"
            >
              <Filter className="w-3.5 h-3.5 text-[#7B5BF2]" />
              <span>Filtros</span>
              {activeFiltersCount > 0 && (
                <span className="text-[#7B5BF2] font-mono font-bold">
                  ({activeFiltersCount})
                </span>
              )}
            </button>
          </div>

          {data.expenses.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="p-2.5 text-[#808085] hover:text-rose-600 bg-white border border-[#09184D]/10 rounded-xl transition-all cursor-pointer shrink-0 shadow-xs"
              title="Limpiar todos los egresos"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Alerta de confirmación de acción minimalista */}
      {actionFeedbackMsg && (
        <div className="p-3.5 neo-surface rounded-2xl text-[#2F2E2E] text-xs sm:text-sm flex items-center justify-between gap-3 border border-[#7B5BF2]/30">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#7B5BF2] shrink-0" />
            <p className="font-medium text-[#2F2E2E] text-xs sm:text-sm">{actionFeedbackMsg}</p>
          </div>
          <button
            onClick={() => setActionFeedbackMsg(null)}
            className="text-[#808085] hover:text-[#2F2E2E] p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. BANNER MINIMALISTA: TOTAL DE EGRESOS PENDIENTES */}
      <div className="neo-surface rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-medium text-[#808085] block">
            Total de Egresos Pendientes ({pendingExpensesForIndicator.length})
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums font-mono text-[#2F2E2E]">
              {formatUSD(pendingTotalUSD)}
            </span>
            <span className="text-xs font-mono text-[#808085]">USD</span>
          </div>
          <p className="text-xs font-mono text-[#808085] mt-1 tabular-nums">
            {formatBs(calcBs(pendingTotalUSD, bcvRate))} · Tasa BCV: Bs. {bcvRate.toFixed(2)}
          </p>
        </div>

        {categoryFilter !== 'all' && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#808085]">
              Categoría: <strong className="text-[#2F2E2E]">{selectedCategory?.name || 'Seleccionada'}</strong>
            </span>
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className="text-xs text-[#7B5BF2] hover:underline cursor-pointer font-semibold"
            >
              Quitar filtro
            </button>
          </div>
        )}
      </div>

      {/* 3. LISTADO MINIMALISTA SEPARADO POR LÍNEAS */}
      <div className="w-full space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#09184D]/10 px-1 flex-wrap gap-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#7B5BF2]" />
                <h3 className="text-xs sm:text-sm font-bold text-[#2F2E2E]">
                  Egresos Pendientes ({totalPendingCount})
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setPendingSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-[#09184D]/10 text-[#2F2E2E] hover:border-[#7B5BF2]/40 text-xs font-mono font-medium transition-all cursor-pointer shadow-xs"
                title={`Alternar ordenamiento: cambiar a ${pendingSortOrder === 'asc' ? 'Descendente' : 'Ascendente'}`}
              >
                {pendingSortOrder === 'asc' ? (
                  <>
                    <ArrowUp className="w-3.5 h-3.5 text-[#7B5BF2]" />
                    <span>Ascendente</span>
                  </>
                ) : (
                  <>
                    <ArrowDown className="w-3.5 h-3.5 text-[#7B5BF2]" />
                    <span>Descendente</span>
                  </>
                )}
              </button>
            </div>

            <span className="text-[11px] font-mono text-[#808085] hidden sm:inline">
              {pendingSortOrder === 'asc' ? 'Más antiguos primero' : 'Más recientes primero'}
            </span>
          </div>

          {sortedPendingExpenses.length === 0 ? (
            <div className="p-6 neo-surface rounded-2xl text-center text-xs text-[#808085]">
              No hay egresos pendientes registrados en esta selección.
            </div>
          ) : (
            renderExpenseList(sortedPendingExpenses)
          )}
        </div>
      </div>

      {/* VENTANA EMERGENTE DE FILTROS */}
      {isFilterModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#09184D]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsFilterModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white border border-[#09184D]/15 rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#09184D] px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Filter className="w-5 h-5 text-[#7B5BF2]" />
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Filtros de Egresos
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-[#2F2E2E] uppercase tracking-wider">
                    Categoría
                  </label>
                  {onOpenCategories && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsFilterModalOpen(false);
                        onOpenCategories();
                      }}
                      className="text-xs font-bold text-[#7B5BF2] hover:underline cursor-pointer flex items-center gap-1"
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
                    className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                      categoryFilter === 'all'
                        ? 'bg-[#09184D] text-white border-[#09184D]'
                        : 'neo-inset text-[#2F2E2E] hover:border-[#7B5BF2]/40'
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
                          ? 'bg-[#7B5BF2] text-white border-[#7B5BF2]'
                          : 'neo-inset text-[#2F2E2E] hover:border-[#7B5BF2]/40'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#09184D]/10">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className="px-4 py-2 rounded-xl neo-circle text-xs font-bold text-[#808085] hover:text-[#2F2E2E] cursor-pointer"
                >
                  Restablecer
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterModalOpen(false)}
                  className="px-6 py-2 rounded-xl bg-[#7B5BF2] hover:bg-[#6846E8] text-xs font-bold text-white shadow-sm cursor-pointer"
                >
                  Aplicar Filtros
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PANTALLA EMERGENTE DEL EGRESO */}
      {selectedExpense && (
        <div
          className="fixed inset-0 z-50 bg-[#09184D]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
          onClick={handleCloseExpenseModal}
        >
          <div
            className="w-full max-w-lg bg-white border border-[#09184D]/15 rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#09184D] px-5 py-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#EDF2FA]/75 font-bold block">
                  Gestión de Movimiento
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white">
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
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-5">
              {isAbonandoInModal ? (
                <form onSubmit={handleApplyAbonoInModal} className="space-y-4">
                  <div className="neo-inset rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#808085]">Egreso:</span>
                      <span className="text-xs sm:text-sm font-bold text-[#2F2E2E] truncate">
                        {selectedExpense.description}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#09184D]/10">
                      <span className="text-xs font-bold text-[#808085]">Monto actual del egreso:</span>
                      <div className="text-right">
                        <span className="text-base font-bold font-mono text-[#2F2E2E] block tabular-nums">
                          {formatUSD(selectedExpense.amountUSD)} USD
                        </span>
                        <span className="text-[10px] font-mono text-[#808085]">
                          {formatBs(calcBs(selectedExpense.amountUSD, bcvRate))}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#2F2E2E] block mb-1.5">
                      Monto a Abonar (USD $) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-[#808085] text-sm font-mono font-bold">$</span>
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
                        className="w-full neo-inset rounded-xl pl-8 pr-4 py-2.5 text-sm font-mono font-bold text-[#2F2E2E] placeholder-[#808085] focus:outline-none focus:border-[#7B5BF2]"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span className="text-[10px] text-[#808085] font-mono">Atajos:</span>
                      {[0.25, 0.5, 0.75].map((pct) => {
                        const val = Number((selectedExpense.amountUSD * pct).toFixed(2));
                        if (val <= 0) return null;
                        return (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => setAbonoAmount(val.toString())}
                            className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg bg-[#EDF2FA] text-[#7B5BF2] hover:bg-[#7B5BF2] hover:text-white transition-colors cursor-pointer"
                          >
                            {Math.round(pct * 100)}% ({formatUSD(val)})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="neo-inset rounded-2xl p-3.5 space-y-1.5 text-xs font-mono">
                    <div className="flex items-center justify-between text-[#808085]">
                      <span>Monto abonado:</span>
                      <span className="text-[#7B5BF2] font-bold tabular-nums">
                        -{formatUSD(Math.min(parsedAbonoAmount, selectedExpense.amountUSD))} USD
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1.5 border-t border-[#09184D]/10">
                      <span className="font-sans font-bold text-[#2F2E2E]">
                        Nuevo saldo del egreso:
                      </span>
                      <div className="text-right">
                        <span className="text-sm font-bold text-[#2F2E2E] tabular-nums block">
                          {formatUSD(Math.max(0, selectedExpense.amountUSD - parsedAbonoAmount))} USD
                        </span>
                        <span className="text-[10px] text-[#808085] tabular-nums">
                          {formatBs(calcBs(Math.max(0, selectedExpense.amountUSD - parsedAbonoAmount), bcvRate))}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#2F2E2E] block mb-1">
                      Fecha del Abono
                    </label>
                    <input
                      type="date"
                      required
                      value={abonoDate}
                      onChange={(e) => setAbonoDate(e.target.value)}
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#2F2E2E] focus:outline-none focus:border-[#7B5BF2]"
                    />
                  </div>

                  {selectedExpense.status === 'pendiente' && (
                    <label className="flex items-center gap-2.5 p-3 rounded-xl neo-inset cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={registerAbonoPaid}
                        onChange={(e) => setRegisterAbonoPaid(e.target.checked)}
                        className="w-4 h-4 accent-[#7B5BF2] rounded cursor-pointer"
                      />
                      <span className="text-xs text-[#2F2E2E] font-medium leading-snug">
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
                      className="px-4 py-2.5 rounded-xl neo-circle text-xs font-bold text-[#808085] hover:text-[#2F2E2E] cursor-pointer"
                    >
                      Volver
                    </button>
                    <button
                      type="submit"
                      disabled={parsedAbonoAmount <= 0}
                      className="px-5 py-2.5 rounded-xl bg-[#7B5BF2] hover:bg-[#6846E8] text-white text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer"
                    >
                      Aplicar Abono
                    </button>
                  </div>
                </form>
              ) : !isEditingInModal ? (
                <>
                  <div className="neo-inset rounded-2xl p-4 space-y-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-[#808085] block">
                        Descripción
                      </span>
                      <p className="text-base sm:text-lg font-bold text-[#2F2E2E] mt-0.5">
                        {selectedExpense.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#09184D]/10">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#808085] block">
                          Monto en USD
                        </span>
                        <p className="text-xl font-bold font-mono text-[#7B5BF2] tabular-nums">
                          -{formatUSD(selectedExpense.amountUSD)} USD
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#808085] block">
                          Al Cambio BCV
                        </span>
                        <p className="text-base font-bold font-mono text-[#2F2E2E] tabular-nums">
                          {formatBs(calcBs(selectedExpense.amountUSD, bcvRate))}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#09184D]/10 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#808085] block">
                          Fecha
                        </span>
                        <p className="font-mono font-bold text-[#2F2E2E]">
                          {selectedExpense.date}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#808085] block">
                          Categoría
                        </span>
                        <p className="font-bold text-[#2F2E2E]">
                          {getCategoryById(selectedExpense.categoryId)?.name || 'General'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#09184D]/10 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#808085] block">
                          Estado Actual
                        </span>
                        <p
                          className={`font-bold ${
                            selectedExpense.status === 'pagado'
                              ? 'text-[#09184D]'
                              : 'text-[#7B5BF2]'
                          }`}
                        >
                          {selectedExpense.status === 'pagado'
                            ? '✓ Cancelado / Pagado'
                            : '⏳ Pendiente por Pagar'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#808085] block">
                          Fecha de Vencimiento
                        </span>
                        <p className="font-mono font-bold text-[#2F2E2E]">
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
                      className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl text-[10px] sm:text-xs font-bold transition-all cursor-pointer ${
                        selectedExpense.status === 'pagado'
                          ? 'neo-circle text-[#2F2E2E] hover:bg-[#09184D] hover:text-white'
                          : 'bg-[#7B5BF2] hover:bg-[#6846E8] text-white shadow-xs'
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
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl neo-circle text-[#7B5BF2] hover:bg-[#7B5BF2] hover:text-white text-[10px] sm:text-xs font-bold transition-all cursor-pointer"
                    >
                      <Coins className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Abonar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSendToDebtFromModal(selectedExpense)}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl neo-circle text-[#09184D] hover:bg-[#09184D] hover:text-white text-[10px] sm:text-xs font-bold transition-all cursor-pointer"
                      title="Enviar este egreso como nueva deuda"
                    >
                      <Send className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Enviar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsEditingInModal(true)}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl neo-circle text-[#2F2E2E] hover:bg-[#7B5BF2] hover:text-white text-[10px] sm:text-xs font-bold transition-all cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Edición</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setItemToDelete(selectedExpense.id);
                      }}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl bg-rose-500/12 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-500/25 text-[10px] sm:text-xs font-bold transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Eliminar</span>
                    </button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleSaveEditInModal} className="space-y-3.5">
                  <div>
                    <label className="text-xs font-bold text-[#2F2E2E] block mb-1">
                      Descripción / Concepto *
                    </label>
                    <input
                      type="text"
                      required
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-semibold text-[#2F2E2E] focus:outline-none focus:border-[#7B5BF2]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#2F2E2E] block mb-1">
                        Monto (USD) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-[#2F2E2E] focus:outline-none focus:border-[#7B5BF2]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#2F2E2E] block mb-1">
                        Fecha *
                      </label>
                      <input
                        type="date"
                        required
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-[#2F2E2E] focus:outline-none focus:border-[#7B5BF2]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#2F2E2E] block mb-1">
                        Categoría
                      </label>
                      <select
                        value={editCategoryId}
                        onChange={(e) => setEditCategoryId(e.target.value)}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-semibold text-[#2F2E2E] focus:outline-none focus:border-[#7B5BF2]"
                      >
                        {expenseCategories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#2F2E2E] block mb-1">
                        Estado
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as 'pagado' | 'pendiente')}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-bold text-[#2F2E2E] focus:outline-none focus:border-[#7B5BF2]"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="pagado">Cancelado / Pagado</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#2F2E2E] block mb-1">
                      Fecha Límite / Vencimiento
                    </label>
                    <input
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#2F2E2E] focus:outline-none focus:border-[#7B5BF2]"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingInModal(false)}
                      className="px-4 py-2 rounded-xl neo-circle text-xs font-bold text-[#808085] hover:text-[#2F2E2E] cursor-pointer"
                    >
                      Volver
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#7B5BF2] hover:bg-[#6846E8] text-xs font-bold text-white shadow-sm cursor-pointer"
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
