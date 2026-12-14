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
  SlidersHorizontal,
  Coins,
  Send,
  Layers,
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

// Paleta diferenciada de alto contraste para representar cada categoría con un color único
const DISTINCT_CATEGORY_COLORS = [
  '#D13525', // Apple Red
  '#486824', // Basil
  '#4C3F54', // Fig
  '#C98E1D', // Swiss Cheese Gold (legible sobre fondo claro)
  '#1E6B7B', // Deep Teal
  '#9E3656', // Garnet Rose
  '#B85A28', // Terracotta Rust
  '#2E5A88', // Slate Cobalt
  '#6E7D28', // Olive Moss
  '#7A4469', // Mulberry Plum
  '#257A61', // Pine Emerald
  '#A6422A', // Burnt Sienna
];

const parseDateMs = (dStr?: string) => {
  if (!dStr || dStr === 'Sin fecha') return 0;
  const parts = dStr.split('-').map(Number);
  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    return new Date(parts[0], parts[1] - 1, parts[2]).getTime();
  }
  const t = new Date(dStr).getTime();
  return isNaN(t) ? 0 : t;
};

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
  const [initialStatus, setInitialStatus] = useState<'pagado' | 'pendiente'>('pendiente');
  const [showSuccessBadge, setShowSuccessBadge] = useState(false);

  // Orden cronológico Ascendente / Descendente
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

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
  const [editStatus, setEditStatus] = useState<'pagado' | 'pendiente'>('pendiente');

  // Modals & Feedback
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [actionFeedbackMsg, setActionFeedbackMsg] = useState<string | null>(null);

  const expenseCategories = useMemo(
    () => data.categories.filter((c) => c.type === 'expense'),
    [data.categories]
  );

  // Mapa de colores únicos garantizados por categoría de egreso
  const categoryColorMap = useMemo(() => {
    const map = new Map<string, string>();
    const usedColors = new Set<string>();

    expenseCategories.forEach((cat, idx) => {
      const normalized = (cat.color || '').trim().toUpperCase();
      if (normalized && !usedColors.has(normalized)) {
        map.set(cat.id, normalized);
        usedColors.add(normalized);
      } else {
        const fallback =
          DISTINCT_CATEGORY_COLORS.find((c) => !usedColors.has(c.toUpperCase())) ||
          DISTINCT_CATEGORY_COLORS[idx % DISTINCT_CATEGORY_COLORS.length];
        map.set(cat.id, fallback);
        usedColors.add(fallback.toUpperCase());
      }
    });

    return map;
  }, [expenseCategories]);

  const getDistinctCategoryColor = (catId: string, fallbackIndex = 0) => {
    const assigned = categoryColorMap.get(catId);
    if (assigned) return assigned;
    return DISTINCT_CATEGORY_COLORS[fallbackIndex % DISTINCT_CATEGORY_COLORS.length];
  };

  const activeCategoryId = categoryId || expenseCategories[0]?.id || 'cat-exp-1';

  const selectedExpense = useMemo(() => {
    if (!selectedExpenseId) return null;
    return data.expenses.find((e) => e.id === selectedExpenseId) || null;
  }, [data.expenses, selectedExpenseId]);

  // Egresos activos (pendientes) — sin historial de pagados
  const activeExpenses = useMemo(() => {
    return data.expenses.filter((e) => e.status === 'pendiente');
  }, [data.expenses]);

  // Total general (sumatoria de todos los egresos mostrados)
  const grandTotalUSD = useMemo(() => {
    return activeExpenses.reduce((acc, item) => acc + item.amountUSD, 0);
  }, [activeExpenses]);

  const totalPendingCount = activeExpenses.length;

  const sortExpensesByDate = (itemsList: ExpenseItem[], order: 'asc' | 'desc') => {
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

  // Agrupación automática por categoría seleccionada por el usuario, organizada por fechas y con subtotal
  const groupedExpenses = useMemo(() => {
    const groupsMap = new Map<string, ExpenseItem[]>();

    activeExpenses.forEach((item) => {
      const key = item.categoryId || 'uncategorized';
      const existing = groupsMap.get(key) || [];
      existing.push(item);
      groupsMap.set(key, existing);
    });

    const usedGroupColors = new Set<string>();
    const groups = Array.from(groupsMap.entries()).map(([catId, items], idx) => {
      const sortedItems = sortExpensesByDate(items, sortOrder);
      const subtotalUSD = sortedItems.reduce((sum, item) => sum + item.amountUSD, 0);
      const category = getCategoryById(catId);
      const categoryName = category?.name || 'General';

      // Garantizar un color único para cada grupo de categoría visible
      let groupColor = getDistinctCategoryColor(catId, idx);
      if (usedGroupColors.has(groupColor.toUpperCase())) {
        groupColor =
          DISTINCT_CATEGORY_COLORS.find((c) => !usedGroupColors.has(c.toUpperCase())) ||
          DISTINCT_CATEGORY_COLORS[idx % DISTINCT_CATEGORY_COLORS.length];
      }
      usedGroupColors.add(groupColor.toUpperCase());

      // Fecha de referencia del grupo para ordenar los grupos cronológicamente según sortOrder
      const anchorDateMs = sortedItems.length > 0 ? parseDateMs(sortedItems[0].date) : 0;

      return {
        categoryId: catId,
        categoryName,
        color: groupColor,
        items: sortedItems,
        subtotalUSD,
        anchorDateMs,
      };
    });

    groups.sort((a, b) => {
      if (a.anchorDateMs !== b.anchorDateMs) {
        return sortOrder === 'asc'
          ? a.anchorDateMs - b.anchorDateMs
          : b.anchorDateMs - a.anchorDateMs;
      }
      return a.categoryName.localeCompare(b.categoryName);
    });

    return groups;
  }, [activeExpenses, sortOrder, getCategoryById, categoryColorMap]);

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

  return (
    <div className="space-y-6">
      <UserProfileBar onOpenProfile={onOpenProfile} />

      {/* 1. Formulario o barra de acciones (sin botón de filtros, manteniendo orden Asc/Desc) */}
      {isFormOpen ? (
        <div className="neo-surface rounded-2xl p-5 sm:p-6 relative overflow-hidden animate-in fade-in duration-150">
          <div className="flex items-center justify-between pb-3.5 border-b border-[#4C3F54]/10">
            <div>
              <span className="text-[11px] font-semibold text-[#D13525] block">
                Nuevo Registro
              </span>
              <h3 className="font-display text-lg font-bold text-[#231D27] tracking-tight flex items-center gap-2 mt-0.5">
                <Plus className="w-4 h-4 text-[#D13525]" />
                Registrar Egreso
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {onOpenCategories && (
                <button
                  type="button"
                  onClick={onOpenCategories}
                  className="text-xs text-[#231D27] hover:text-[#4C3F54] font-semibold flex items-center gap-1.5 cursor-pointer neo-circle px-3 py-1.5 rounded-xl whitespace-nowrap"
                >
                  <Tag className="w-3.5 h-3.5 text-[#D13525]" />
                  <span>Categorías</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                title="Cerrar formulario"
                className="p-2 text-[#6E6575] hover:text-[#231D27] neo-circle rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4 relative z-10">
            <div>
              <label className="block text-xs font-bold text-[#231D27] mb-1.5">
                Monto del Gasto (USD $) *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-[#6E6575] text-sm font-mono font-bold">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amountUSD}
                  onChange={(e) => setAmountUSD(e.target.value)}
                  placeholder="0.00"
                  className="w-full neo-inset focus:border-[#D13525] rounded-2xl pl-8 pr-4 py-2.5 text-sm sm:text-base font-mono font-bold text-[#231D27] placeholder-[#6E6575] focus:outline-none transition-colors"
                />
              </div>

              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                <span className="text-[11px] text-[#6E6575] font-mono">Montos rápidos:</span>
                {PRESET_EXPENSE_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handlePresetClick(amt)}
                    className="px-2.5 py-1 text-[11px] font-mono font-semibold rounded-lg bg-[#F4F2EE] text-[#4C3F54] hover:bg-[#D13525] hover:text-white border border-[#4C3F54]/15 transition-colors cursor-pointer"
                  >
                    ${amt}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 p-3 neo-inset rounded-xl flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-[10px] text-[#6E6575] block">Reconversión BCV:</span>
                  <span className="text-sm font-bold text-[#D13525] tabular-nums">
                    {formatBs(convertedBs)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-[#6E6575] block">Tasa BCV:</span>
                  <span className="text-xs font-bold text-[#231D27]">Bs. {bcvRate.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-[#231D27]">
                  Categoría del Egreso *
                </label>
                {onOpenCategories && (
                  <button
                    type="button"
                    onClick={onOpenCategories}
                    className="text-[11px] text-[#486824] font-bold hover:underline cursor-pointer"
                  >
                    + Gestionar Categorías
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {expenseCategories.map((cat, idx) => {
                  const catColor = getDistinctCategoryColor(cat.id, idx);
                  const isSelected = activeCategoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      style={
                        isSelected
                          ? { backgroundColor: catColor, borderColor: catColor }
                          : undefined
                      }
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                        isSelected
                          ? 'text-white font-bold shadow-xs'
                          : 'neo-inset text-[#231D27] hover:border-[#4C3F54]/35'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: isSelected ? '#FFFFFF' : catColor,
                        }}
                      />
                      <span className="text-xs font-semibold truncate">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#231D27] mb-1">
                Concepto / Motivo del Egreso *
              </label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej: Mercado mensual, Alquiler, Repuestos..."
                className="w-full neo-inset focus:border-[#4C3F54] rounded-xl px-3.5 py-2.5 text-xs text-[#231D27] placeholder-[#6E6575] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#231D27] mb-1 flex items-center justify-between">
                <span>Fecha del Egreso *</span>
                <span className="text-[10px] text-[#6E6575]">Por defecto: Hoy</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full neo-inset focus:border-[#4C3F54] rounded-xl px-3 py-2 text-xs text-[#231D27] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#231D27] mb-1.5">
                Estado de Liquidación *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInitialStatus('pendiente')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    initialStatus === 'pendiente'
                      ? 'bg-[#D13525] border border-[#D13525] text-white shadow-xs'
                      : 'neo-inset text-[#6E6575] hover:text-[#231D27]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Pendiente</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInitialStatus('pagado')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    initialStatus === 'pagado'
                      ? 'bg-[#486824] border border-[#486824] text-white shadow-xs'
                      : 'neo-inset text-[#6E6575] hover:text-[#231D27]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Pagado / Cancelado</span>
                </button>
              </div>

              {initialStatus === 'pendiente' && (
                <div className="mt-3 p-3 bg-[#F2C057]/15 border border-[#F2C057]/45 rounded-xl space-y-1.5 animate-in fade-in duration-200">
                  <label className="block text-xs font-bold text-[#231D27] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#C98E1D]" />
                    <span>Fecha Límite / Vencimiento *</span>
                  </label>
                  <input
                    type="date"
                    value={dueDate || date}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-white border border-[#4C3F54]/20 rounded-xl px-3 py-2 text-xs text-[#231D27] focus:outline-none focus:border-[#4C3F54]"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="py-2.5 px-4 neo-circle text-[#6E6575] hover:text-[#231D27] font-semibold text-xs rounded-xl transition-all cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 px-5 bg-[#D13525] hover:bg-[#B12B1D] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
              >
                <Plus className="w-4 h-4" />
                <span>Guardar Egreso</span>
              </button>
            </div>

            {showSuccessBadge && (
              <div className="p-2.5 rounded-xl bg-[#486824]/10 border border-[#486824]/25 text-[#486824] text-xs text-center font-semibold flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4 text-[#486824]" />
                <span>¡Egreso registrado y agrupado automáticamente!</span>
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
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D13525] hover:bg-[#B12B1D] text-white font-semibold text-xs sm:text-sm transition-all cursor-pointer active:scale-95 shadow-sm whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Egreso</span>
            </button>

            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#4C3F54]/15 text-[#231D27] hover:border-[#4C3F54]/40 font-semibold text-xs sm:text-sm transition-all cursor-pointer shadow-xs whitespace-nowrap"
              title={`Cambiar orden por fechas (${sortOrder === 'asc' ? 'Descendente' : 'Ascendente'})`}
            >
              {sortOrder === 'asc' ? (
                <ArrowUp className="w-3.5 h-3.5 text-[#D13525]" />
              ) : (
                <ArrowDown className="w-3.5 h-3.5 text-[#D13525]" />
              )}
              <span className="text-[#6E6575]">
                Orden:{' '}
                <strong className="text-[#231D27] font-mono">
                  {sortOrder === 'asc' ? 'Ascendente' : 'Descendente'}
                </strong>
              </span>
            </button>
          </div>

          {data.expenses.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="p-2.5 text-[#6E6575] hover:text-[#D13525] bg-white border border-[#4C3F54]/15 rounded-xl transition-all cursor-pointer shrink-0 shadow-xs"
              title="Limpiar todos los egresos"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Alerta de confirmación de acción */}
      {actionFeedbackMsg && (
        <div className="p-3.5 neo-surface rounded-2xl text-[#231D27] text-xs sm:text-sm flex items-center justify-between gap-3 border border-[#486824]/30">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#486824] shrink-0" />
            <p className="font-medium text-[#231D27] text-xs sm:text-sm">{actionFeedbackMsg}</p>
          </div>
          <button
            onClick={() => setActionFeedbackMsg(null)}
            className="text-[#6E6575] hover:text-[#231D27] p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. BANNER MODERNO: TOTAL GENERAL (SUMATORIA DE TODOS LOS EGRESOS) */}
      <div className="rounded-2xl bg-[#4C3F54] text-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(76,63,84,0.2)] relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-white/75 font-medium">
              <span>Total General de Egresos</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#F2C057] font-semibold">
                {totalPendingCount} {totalPendingCount === 1 ? 'egreso' : 'egresos'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-white/80">
                {groupedExpenses.length}{' '}
                {groupedExpenses.length === 1 ? 'categoría' : 'categorías'}
              </span>
            </div>

            <div className="flex items-baseline gap-2.5 mt-2">
              <span className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-white">
                {formatUSD(grandTotalUSD)}
              </span>
              <span className="text-xs font-mono text-[#F2C057] font-bold">USD</span>
            </div>

            <p className="text-xs font-mono text-white/75 mt-1.5 tabular-nums">
              {formatBs(calcBs(grandTotalUSD, bcvRate))} · Tasa BCV: Bs. {bcvRate.toFixed(2)}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-[11px] text-white/65 block">Ordenamiento por fecha</span>
            <span className="text-xs font-mono font-semibold text-[#F2C057]">
              {sortOrder === 'asc' ? 'Más antiguos primero' : 'Más recientes primero'}
            </span>
          </div>
        </div>

        {/* Barra visual proporcional de categorías con colores distintos */}
        {groupedExpenses.length > 0 && grandTotalUSD > 0 && (
          <div className="mt-5 pt-4 border-t border-white/12 space-y-2.5">
            <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden flex gap-0.5">
              {groupedExpenses.map((group) => {
                const widthPct = Math.max(3, (group.subtotalUSD / grandTotalUSD) * 100);
                return (
                  <div
                    key={group.categoryId}
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: group.color,
                    }}
                    className="h-full transition-all duration-300"
                    title={`${group.categoryName}: ${formatUSD(group.subtotalUSD)} USD`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-x-4 gap-y-1.5 flex-wrap text-[11px] text-white/85">
              {groupedExpenses.map((group) => (
                <div key={group.categoryId} className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: group.color }}
                  />
                  <span className="truncate max-w-[160px]">{group.categoryName}</span>
                  <span className="font-mono text-white/70 tabular-nums">
                    {formatUSD(group.subtotalUSD)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. EGRESOS AGRUPADOS AUTOMÁTICAMENTE POR CATEGORÍA Y ORGANIZADOS POR FECHAS */}
      <div className="space-y-5">
        <div className="flex items-center justify-between px-1 gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#4C3F54]" />
            <h3 className="font-display text-sm sm:text-base font-bold text-[#231D27]">
              Egresos por Categoría
            </h3>
          </div>
          <span className="text-xs font-mono text-[#6E6575]">
            {groupedExpenses.length}{' '}
            {groupedExpenses.length === 1 ? 'grupo activo' : 'grupos activos'} ·{' '}
            {sortOrder === 'asc' ? 'Ascendente' : 'Descendente'}
          </span>
        </div>

        {groupedExpenses.length === 0 ? (
          <div className="p-10 neo-surface rounded-2xl text-center space-y-2">
            <CheckCircle2 className="w-7 h-7 text-[#486824] mx-auto" />
            <p className="font-display text-sm sm:text-base font-bold text-[#231D27]">
              No hay egresos registrados
            </p>
            <p className="text-xs text-[#6E6575] max-w-sm mx-auto">
              Registra un nuevo egreso y se agrupará automáticamente bajo la categoría seleccionada con su subtotal acumulado.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {groupedExpenses.map((group) => {
              const sharePct =
                grandTotalUSD > 0
                  ? Math.round((group.subtotalUSD / grandTotalUSD) * 100)
                  : 0;

              return (
                <section
                  key={group.categoryId}
                  className="neo-surface rounded-2xl overflow-hidden"
                >
                  {/* Banda superior de color distintivo de la categoría */}
                  <div
                    className="h-1.5 w-full"
                    style={{ backgroundColor: group.color }}
                  />

                  {/* Encabezado de la Categoría con Subtotal Acumulado */}
                  <div className="px-4 sm:px-5 py-3.5 border-b border-[#4C3F54]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-[#FAF9F7]">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs"
                        style={{ backgroundColor: group.color }}
                      >
                        <Tag className="w-4 h-4" />
                      </div>

                      <div className="min-w-0">
                        <h4 className="font-display text-sm sm:text-base font-bold text-[#231D27] truncate">
                          {group.categoryName}
                        </h4>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#6E6575]">
                          <span>
                            {group.items.length}{' '}
                            {group.items.length === 1 ? 'egreso' : 'egresos'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{sharePct}% del total</span>
                        </div>
                      </div>
                    </div>

                    {/* Subtotal Acumulado de la Categoría */}
                    <div className="text-left sm:text-right shrink-0 pl-12 sm:pl-0">
                      <span className="text-[10px] font-semibold text-[#6E6575] block">
                        Subtotal categoría
                      </span>
                      <p
                        className="text-base sm:text-lg font-bold font-mono tabular-nums leading-tight"
                        style={{ color: group.color }}
                      >
                        -{formatUSD(group.subtotalUSD)} USD
                      </p>
                      <p className="text-[11px] font-mono text-[#6E6575] tabular-nums">
                        {formatBs(calcBs(group.subtotalUSD, bcvRate))}
                      </p>
                    </div>
                  </div>

                  {/* Filas de Egresos organizadas por fecha dentro de la categoría */}
                  <div className="divide-y divide-[#4C3F54]/8">
                    {group.items.map((item) => {
                      const { dayNumber, monthStr } = getDayInfo(item.date);

                      return (
                        <div
                          key={item.id}
                          className="p-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3 hover:bg-[#F7F6F3] transition-colors"
                        >
                          {/* Fecha destacada en el color de la categoría + Descripción */}
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="shrink-0 w-11 sm:w-12 text-center">
                              <span
                                className="block text-2xl sm:text-3xl font-bold font-mono leading-none tabular-nums"
                                style={{ color: group.color }}
                              >
                                {dayNumber}
                              </span>
                              {monthStr && (
                                <span className="block text-[10px] font-semibold uppercase text-[#6E6575] mt-1 leading-none font-mono">
                                  {monthStr}
                                </span>
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-[#231D27] truncate">
                                {item.description}
                              </p>

                              <div className="flex items-center gap-1.5 text-[11px] text-[#6E6575] mt-0.5 flex-wrap">
                                <span className="font-mono text-[10px] tabular-nums">
                                  {item.date}
                                </span>
                                {item.dueDate && item.dueDate !== item.date && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono text-[#D13525] font-medium tabular-nums">
                                      Vence: {item.dueDate}
                                    </span>
                                  </>
                                )}
                                <span aria-hidden="true">·</span>
                                <span className="text-[#4C3F54] font-medium">Pendiente</span>
                              </div>
                            </div>
                          </div>

                          {/* Monto + Botón único de gestión */}
                          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                            <div className="text-right">
                              <p className="text-xs sm:text-sm font-bold font-mono tabular-nums text-[#231D27]">
                                -{formatUSD(item.amountUSD)} USD
                              </p>
                              <p className="text-[10px] font-mono text-[#6E6575] tabular-nums">
                                {formatBs(calcBs(item.amountUSD, bcvRate))}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleOpenExpenseModal(item)}
                              className="p-2.5 rounded-xl neo-circle text-[#231D27] hover:bg-[#4C3F54] hover:text-white transition-all cursor-pointer shrink-0"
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
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* PANTALLA EMERGENTE DEL EGRESO */}
      {selectedExpense && (
        <div
          className="fixed inset-0 z-50 bg-[#231D27]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
          onClick={handleCloseExpenseModal}
        >
          <div
            className="w-full max-w-lg bg-white border border-[#4C3F54]/15 rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#4C3F54] px-5 py-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono text-[#F2C057] font-semibold block">
                  Gestión de Movimiento
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold text-white">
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
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#F2C057] hover:text-[#231D27] flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-5">
              {isAbonandoInModal ? (
                <form onSubmit={handleApplyAbonoInModal} className="space-y-4">
                  <div className="neo-inset rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#6E6575]">Egreso:</span>
                      <span className="text-xs sm:text-sm font-bold text-[#231D27] truncate">
                        {selectedExpense.description}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#4C3F54]/10">
                      <span className="text-xs font-semibold text-[#6E6575]">Monto actual del egreso:</span>
                      <div className="text-right">
                        <span className="text-base font-bold font-mono text-[#231D27] block tabular-nums">
                          {formatUSD(selectedExpense.amountUSD)} USD
                        </span>
                        <span className="text-[10px] font-mono text-[#6E6575]">
                          {formatBs(calcBs(selectedExpense.amountUSD, bcvRate))}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#231D27] block mb-1.5">
                      Monto a Abonar (USD $) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-[#6E6575] text-sm font-mono font-bold">$</span>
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
                        className="w-full neo-inset rounded-xl pl-8 pr-4 py-2.5 text-sm font-mono font-bold text-[#231D27] placeholder-[#6E6575] focus:outline-none focus:border-[#486824]"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span className="text-[10px] text-[#6E6575] font-mono">Atajos:</span>
                      {[0.25, 0.5, 0.75].map((pct) => {
                        const val = Number((selectedExpense.amountUSD * pct).toFixed(2));
                        if (val <= 0) return null;
                        return (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => setAbonoAmount(val.toString())}
                            className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg bg-[#F4F2EE] text-[#4C3F54] hover:bg-[#486824] hover:text-white transition-colors cursor-pointer"
                          >
                            {Math.round(pct * 100)}% ({formatUSD(val)})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="neo-inset rounded-2xl p-3.5 space-y-1.5 text-xs font-mono">
                    <div className="flex items-center justify-between text-[#6E6575]">
                      <span>Monto abonado:</span>
                      <span className="text-[#486824] font-bold tabular-nums">
                        -{formatUSD(Math.min(parsedAbonoAmount, selectedExpense.amountUSD))} USD
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1.5 border-t border-[#4C3F54]/10">
                      <span className="font-sans font-bold text-[#231D27]">
                        Nuevo saldo del egreso:
                      </span>
                      <div className="text-right">
                        <span className="text-sm font-bold text-[#231D27] tabular-nums block">
                          {formatUSD(Math.max(0, selectedExpense.amountUSD - parsedAbonoAmount))} USD
                        </span>
                        <span className="text-[10px] text-[#6E6575] tabular-nums">
                          {formatBs(calcBs(Math.max(0, selectedExpense.amountUSD - parsedAbonoAmount), bcvRate))}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#231D27] block mb-1">
                      Fecha del Abono
                    </label>
                    <input
                      type="date"
                      required
                      value={abonoDate}
                      onChange={(e) => setAbonoDate(e.target.value)}
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#231D27] focus:outline-none focus:border-[#4C3F54]"
                    />
                  </div>

                  {selectedExpense.status === 'pendiente' && (
                    <label className="flex items-center gap-2.5 p-3 rounded-xl neo-inset cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={registerAbonoPaid}
                        onChange={(e) => setRegisterAbonoPaid(e.target.checked)}
                        className="w-4 h-4 accent-[#486824] rounded cursor-pointer"
                      />
                      <span className="text-xs text-[#231D27] font-medium leading-snug">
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
                      className="px-4 py-2.5 rounded-xl neo-circle text-xs font-bold text-[#6E6575] hover:text-[#231D27] cursor-pointer"
                    >
                      Volver
                    </button>
                    <button
                      type="submit"
                      disabled={parsedAbonoAmount <= 0}
                      className="px-5 py-2.5 rounded-xl bg-[#486824] hover:bg-[#39531C] text-white text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer"
                    >
                      Aplicar Abono
                    </button>
                  </div>
                </form>
              ) : !isEditingInModal ? (
                <>
                  <div className="neo-inset rounded-2xl p-4 space-y-3">
                    <div>
                      <span className="text-[11px] font-semibold text-[#6E6575] block">
                        Descripción
                      </span>
                      <p className="font-display text-base sm:text-lg font-bold text-[#231D27] mt-0.5">
                        {selectedExpense.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#4C3F54]/10">
                      <div>
                        <span className="text-[11px] font-semibold text-[#6E6575] block">
                          Monto en USD
                        </span>
                        <p className="text-xl font-bold font-mono text-[#D13525] tabular-nums">
                          -{formatUSD(selectedExpense.amountUSD)} USD
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-[#6E6575] block">
                          Al Cambio BCV
                        </span>
                        <p className="text-base font-bold font-mono text-[#231D27] tabular-nums">
                          {formatBs(calcBs(selectedExpense.amountUSD, bcvRate))}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#4C3F54]/10 text-xs">
                      <div>
                        <span className="text-[11px] font-semibold text-[#6E6575] block">
                          Fecha
                        </span>
                        <p className="font-mono font-bold text-[#231D27]">
                          {selectedExpense.date}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-[#6E6575] block">
                          Categoría
                        </span>
                        <p className="font-bold text-[#231D27] flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{
                              backgroundColor: getDistinctCategoryColor(selectedExpense.categoryId),
                            }}
                          />
                          <span className="truncate">
                            {getCategoryById(selectedExpense.categoryId)?.name || 'General'}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#4C3F54]/10 text-xs">
                      <div>
                        <span className="text-[11px] font-semibold text-[#6E6575] block">
                          Estado Actual
                        </span>
                        <p
                          className={`font-bold ${
                            selectedExpense.status === 'pagado'
                              ? 'text-[#486824]'
                              : 'text-[#D13525]'
                          }`}
                        >
                          {selectedExpense.status === 'pagado'
                            ? 'Cancelado / Pagado'
                            : 'Pendiente por Pagar'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-[#6E6575] block">
                          Fecha de Vencimiento
                        </span>
                        <p className="font-mono font-bold text-[#231D27]">
                          {selectedExpense.dueDate || selectedExpense.date}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Acciones del Modal en formato horizontal (uno al lado del otro): Cancelar, Abonar, Enviar, Edición, Eliminar */}
                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCancelPayFromModal(selectedExpense)}
                      className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl text-[10px] sm:text-xs font-bold transition-all cursor-pointer ${
                        selectedExpense.status === 'pagado'
                          ? 'neo-circle text-[#231D27] hover:bg-[#4C3F54] hover:text-white'
                          : 'bg-[#486824] hover:bg-[#39531C] text-white shadow-xs'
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
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl bg-[#F2C057] hover:bg-[#E0AD42] text-[#231D27] text-[10px] sm:text-xs font-bold transition-all cursor-pointer shadow-xs"
                    >
                      <Coins className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Abonar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSendToDebtFromModal(selectedExpense)}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl bg-[#4C3F54] hover:bg-[#3B3042] text-white text-[10px] sm:text-xs font-bold transition-all cursor-pointer shadow-xs"
                      title="Enviar este egreso como nueva deuda"
                    >
                      <Send className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Enviar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsEditingInModal(true)}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl neo-circle text-[#231D27] hover:bg-[#4C3F54] hover:text-white text-[10px] sm:text-xs font-bold transition-all cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Edición</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setItemToDelete(selectedExpense.id);
                      }}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl bg-[#D13525]/12 hover:bg-[#D13525] text-[#D13525] hover:text-white border border-[#D13525]/25 text-[10px] sm:text-xs font-bold transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Eliminar</span>
                    </button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleSaveEditInModal} className="space-y-3.5">
                  <div>
                    <label className="text-xs font-bold text-[#231D27] block mb-1">
                      Descripción / Concepto *
                    </label>
                    <input
                      type="text"
                      required
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-semibold text-[#231D27] focus:outline-none focus:border-[#4C3F54]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#231D27] block mb-1">
                        Monto (USD) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-[#231D27] focus:outline-none focus:border-[#4C3F54]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#231D27] block mb-1">
                        Fecha *
                      </label>
                      <input
                        type="date"
                        required
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-[#231D27] focus:outline-none focus:border-[#4C3F54]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#231D27] block mb-1">
                        Categoría
                      </label>
                      <select
                        value={editCategoryId}
                        onChange={(e) => setEditCategoryId(e.target.value)}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-semibold text-[#231D27] focus:outline-none focus:border-[#4C3F54]"
                      >
                        {expenseCategories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#231D27] block mb-1">
                        Estado
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as 'pagado' | 'pendiente')}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-bold text-[#231D27] focus:outline-none focus:border-[#4C3F54]"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="pagado">Cancelado / Pagado</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#231D27] block mb-1">
                      Fecha Límite / Vencimiento
                    </label>
                    <input
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#231D27] focus:outline-none focus:border-[#4C3F54]"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingInModal(false)}
                      className="px-4 py-2 rounded-xl neo-circle text-xs font-bold text-[#6E6575] hover:text-[#231D27] cursor-pointer"
                    >
                      Volver
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#486824] hover:bg-[#39531C] text-xs font-bold text-white shadow-sm cursor-pointer"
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
