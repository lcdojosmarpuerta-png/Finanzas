import React, { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  Clock,
  Tag,
  X,
  ArrowUp,
  ArrowDown,
  SlidersHorizontal,
  Coins,
  Send,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { formatUSD, formatBs, calcBs } from '../../services/bcvService.ts';
import { ExpenseItem } from '../../types/finance.ts';
import { ConfirmModal } from '../common/ConfirmModal.tsx';
import { UserProfileBar } from '../common/UserProfileBar.tsx';
import { HollyCornerAccent } from '../common/ChristmasDecor.tsx';

interface ExpenseModuleProps {
  onOpenCategories: () => void;
  onOpenProfile: () => void;
}

// Paleta diferenciada de alto contraste para representar cada categoría con un color único
const DISTINCT_CATEGORY_COLORS = [
  '#B52328', // Apple Red
  '#1E5C3E', // Basil
  '#143A2A', // Fig
  '#9E7416', // Swiss Cheese Gold (legible sobre fondo claro)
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

  // Modal de nuevo egreso (ventana emergente)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [amountUSD, setAmountUSD] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [categoryId, setCategoryId] = useState('');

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || parsedFormAmount <= 0) return;

    const savedDescription = description.trim();
    const savedAmount = parsedFormAmount;
    const categoryName = getCategoryById(activeCategoryId)?.name || 'General';

    addExpense({
      description: savedDescription,
      amountUSD: savedAmount,
      date,
      dueDate: dueDate || date,
      categoryId: activeCategoryId,
      status: 'pendiente',
    });

    setDescription('');
    setAmountUSD('');
    setDueDate('');
    setIsFormOpen(false);
    setActionFeedbackMsg(
      `¡Egreso "${savedDescription}" (-${formatUSD(savedAmount)} USD) registrado en "${categoryName}"!`
    );
    setTimeout(() => setActionFeedbackMsg(null), 4000);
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
    handleCloseExpenseModal();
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

      {/* 1. Barra de acciones (sin botón de filtros, manteniendo orden Asc/Desc) */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B52328] hover:bg-[#8E1A1E] text-white font-semibold text-xs sm:text-sm transition-all cursor-pointer active:scale-95 shadow-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Egreso</span>
          </button>

          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#143A2A]/15 text-[#1A241E] hover:border-[#143A2A]/40 font-semibold text-xs sm:text-sm transition-all cursor-pointer shadow-xs whitespace-nowrap"
            title={`Cambiar orden por fechas (${sortOrder === 'asc' ? 'Descendente' : 'Ascendente'})`}
          >
            {sortOrder === 'asc' ? (
              <ArrowUp className="w-3.5 h-3.5 text-[#B52328]" />
            ) : (
              <ArrowDown className="w-3.5 h-3.5 text-[#B52328]" />
            )}
            <span className="text-[#5C6760]">
              Orden:{' '}
              <strong className="text-[#1A241E] font-mono">
                {sortOrder === 'asc' ? 'Ascendente' : 'Descendente'}
              </strong>
            </span>
          </button>
        </div>

        {data.expenses.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="p-2.5 text-[#5C6760] hover:text-[#B52328] bg-white border border-[#143A2A]/15 rounded-xl transition-all cursor-pointer shrink-0 shadow-xs"
            title="Limpiar todos los egresos"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* VENTANA EMERGENTE: NUEVO EGRESO (SIMPLIFICADO CON MENÚ DESPLEGABLE) */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1A241E]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setIsFormOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white border border-[#143A2A]/15 rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between shrink-0">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#E6B84C] font-bold block">
                  Nuevo Registro · Egreso Pendiente
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2 mt-0.5">
                  <Plus className="w-4 h-4 text-[#E6B84C]" />
                  <span>Registrar Egreso</span>
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {onOpenCategories && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsFormOpen(false);
                      onOpenCategories();
                    }}
                    className="text-xs text-white hover:text-[#1A241E] hover:bg-[#E6B84C] font-semibold flex items-center gap-1.5 cursor-pointer bg-white/10 px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Categorías</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  title="Cerrar ventana"
                  className="p-1.5 text-white bg-white/10 hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1.5">
                  Monto del Gasto (USD $) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-[#5C6760] text-sm font-mono font-bold">$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    autoFocus
                    value={amountUSD}
                    onChange={(e) => setAmountUSD(e.target.value)}
                    placeholder="0.00"
                    className="w-full neo-inset focus:border-[#B52328] rounded-2xl pl-8 pr-4 py-2.5 text-sm sm:text-base font-mono font-bold text-[#1A241E] placeholder-[#5C6760] focus:outline-none transition-colors"
                  />
                </div>

                <div className="mt-2.5 p-3 neo-inset rounded-xl flex items-center justify-between text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-[#5C6760] block font-sans">Reconversión BCV:</span>
                    <span className="text-sm font-bold text-[#B52328] tabular-nums">
                      {formatBs(convertedBs)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-[#5C6760] block font-sans">Tasa BCV:</span>
                    <span className="text-xs font-bold text-[#1A241E]">Bs. {bcvRate.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#1A241E]">
                    Categoría del Egreso *
                  </label>
                  {onOpenCategories && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsFormOpen(false);
                        onOpenCategories();
                      }}
                      className="text-[11px] text-[#1E5C3E] font-bold hover:underline cursor-pointer"
                    >
                      + Gestionar Categorías
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <span
                    className="w-3 h-3 rounded-full absolute left-3.5 pointer-events-none shrink-0"
                    style={{ backgroundColor: getDistinctCategoryColor(activeCategoryId) }}
                  />
                  <select
                    value={activeCategoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full neo-inset focus:border-[#143A2A] rounded-2xl pl-9 pr-10 py-2.5 text-xs sm:text-sm text-[#1A241E] font-semibold focus:outline-none cursor-pointer transition-colors appearance-none"
                  >
                    {expenseCategories.map((cat) => (
                      <option key={cat.id} value={cat.id} className="bg-white text-[#1A241E]">
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#5C6760] absolute right-3.5 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
                  Concepto / Motivo del Egreso *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ej: Mercado mensual, Alquiler, Repuestos..."
                  className="w-full neo-inset focus:border-[#143A2A] rounded-xl px-3.5 py-2.5 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1A241E] mb-1">
                    Fecha del Egreso *
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full neo-inset focus:border-[#143A2A] rounded-xl px-3 py-2 text-xs font-mono text-[#1A241E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1A241E] mb-1">
                    Fecha Límite (Opcional)
                  </label>
                  <input
                    type="date"
                    value={dueDate || date}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full neo-inset focus:border-[#143A2A] rounded-xl px-3 py-2 text-xs font-mono text-[#1A241E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="py-2.5 px-4 neo-circle text-[#5C6760] hover:text-[#1A241E] font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-5 bg-[#B52328] hover:bg-[#8E1A1E] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Guardar Egreso</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Alerta de confirmación de acción */}
      {actionFeedbackMsg && (
        <div className="p-3.5 neo-surface rounded-2xl text-[#1A241E] text-xs sm:text-sm flex items-center justify-between gap-3 border border-[#1E5C3E]/30">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#1E5C3E] shrink-0" />
            <p className="font-medium text-[#1A241E] text-xs sm:text-sm">{actionFeedbackMsg}</p>
          </div>
          <button
            onClick={() => setActionFeedbackMsg(null)}
            className="text-[#5C6760] hover:text-[#1A241E] p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. BANNER NAVIDEÑO: TOTAL GENERAL (SUMATORIA DE TODOS LOS EGRESOS) */}
      <div className="rounded-2xl bg-[#143A2A] text-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(20,58,42,0.2)] relative overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#B52328] via-[#E6B84C] to-[#1E5C3E] absolute top-0 left-0 right-0" />
        <HollyCornerAccent position="top-right" className="opacity-65" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-white/75 font-medium">
              <span>Total General de Egresos</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#E6B84C] font-semibold">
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
              <span className="text-xs font-mono text-[#E6B84C] font-bold">USD</span>
            </div>

            <p className="text-xs font-mono text-white/75 mt-1.5 tabular-nums">
              {formatBs(calcBs(grandTotalUSD, bcvRate))} · Tasa BCV: Bs. {bcvRate.toFixed(2)}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-[11px] text-white/65 block">Ordenamiento por fecha</span>
            <span className="text-xs font-mono font-semibold text-[#E6B84C]">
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
            <Layers className="w-4 h-4 text-[#143A2A]" />
            <h3 className="font-display text-sm sm:text-base font-bold text-[#1A241E]">
              Egresos por Categoría
            </h3>
          </div>
          <span className="text-xs font-mono text-[#5C6760]">
            {groupedExpenses.length}{' '}
            {groupedExpenses.length === 1 ? 'grupo activo' : 'grupos activos'} ·{' '}
            {sortOrder === 'asc' ? 'Ascendente' : 'Descendente'}
          </span>
        </div>

        {groupedExpenses.length === 0 ? (
          <div className="p-10 neo-surface rounded-2xl text-center space-y-2">
            <CheckCircle2 className="w-7 h-7 text-[#1E5C3E] mx-auto" />
            <p className="font-display text-sm sm:text-base font-bold text-[#1A241E]">
              No hay egresos registrados
            </p>
            <p className="text-xs text-[#5C6760] max-w-sm mx-auto">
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
                  <div className="px-4 sm:px-5 py-3.5 border-b border-[#143A2A]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-[#FBF9F5]">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs"
                        style={{ backgroundColor: group.color }}
                      >
                        <Tag className="w-4 h-4" />
                      </div>

                      <div className="min-w-0">
                        <h4 className="font-display text-sm sm:text-base font-bold text-[#1A241E] truncate">
                          {group.categoryName}
                        </h4>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#5C6760]">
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
                      <span className="text-[10px] font-semibold text-[#5C6760] block">
                        Subtotal categoría
                      </span>
                      <p
                        className="text-base sm:text-lg font-bold font-mono tabular-nums leading-tight"
                        style={{ color: group.color }}
                      >
                        -{formatUSD(group.subtotalUSD)} USD
                      </p>
                      <p className="text-[11px] font-mono text-[#5C6760] tabular-nums">
                        {formatBs(calcBs(group.subtotalUSD, bcvRate))}
                      </p>
                    </div>
                  </div>

                  {/* Filas de Egresos organizadas por fecha dentro de la categoría */}
                  <div className="divide-y divide-[#143A2A]/8">
                    {group.items.map((item) => {
                      const { dayNumber, monthStr } = getDayInfo(item.date);

                      return (
                        <div
                          key={item.id}
                          className="p-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3 hover:bg-[#F8F6F2] transition-colors"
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
                                <span className="block text-[10px] font-semibold uppercase text-[#5C6760] mt-1 leading-none font-mono">
                                  {monthStr}
                                </span>
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-[#1A241E] truncate">
                                {item.description}
                              </p>

                              <div className="flex items-center gap-1.5 text-[11px] text-[#5C6760] mt-0.5 flex-wrap">
                                <span className="font-mono text-[10px] tabular-nums">
                                  {item.date}
                                </span>
                                {item.dueDate && item.dueDate !== item.date && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono text-[#B52328] font-medium tabular-nums">
                                      Vence: {item.dueDate}
                                    </span>
                                  </>
                                )}
                                <span aria-hidden="true">·</span>
                                <span className="text-[#143A2A] font-medium">Pendiente</span>
                              </div>
                            </div>
                          </div>

                          {/* Monto + Botón único de gestión */}
                          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                            <div className="text-right">
                              <p className="text-xs sm:text-sm font-bold font-mono tabular-nums text-[#1A241E]">
                                -{formatUSD(item.amountUSD)} USD
                              </p>
                              <p className="text-[10px] font-mono text-[#5C6760] tabular-nums">
                                {formatBs(calcBs(item.amountUSD, bcvRate))}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleOpenExpenseModal(item)}
                              className="p-2.5 rounded-xl neo-circle text-[#1A241E] hover:bg-[#143A2A] hover:text-white transition-all cursor-pointer shrink-0"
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
          className="fixed inset-0 z-50 bg-[#1A241E]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
          onClick={handleCloseExpenseModal}
        >
          <div
            className="w-full max-w-lg bg-white border border-[#143A2A]/15 rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono text-[#E6B84C] font-semibold block">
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
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#E6B84C] hover:text-[#1A241E] flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-5">
              {isAbonandoInModal ? (
                <form onSubmit={handleApplyAbonoInModal} className="space-y-4">
                  <div className="neo-inset rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#5C6760]">Egreso:</span>
                      <span className="text-xs sm:text-sm font-bold text-[#1A241E] truncate">
                        {selectedExpense.description}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#143A2A]/10">
                      <span className="text-xs font-semibold text-[#5C6760]">Monto actual del egreso:</span>
                      <div className="text-right">
                        <span className="text-base font-bold font-mono text-[#1A241E] block tabular-nums">
                          {formatUSD(selectedExpense.amountUSD)} USD
                        </span>
                        <span className="text-[10px] font-mono text-[#5C6760]">
                          {formatBs(calcBs(selectedExpense.amountUSD, bcvRate))}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#1A241E] block mb-1.5">
                      Monto a Abonar (USD $) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-[#5C6760] text-sm font-mono font-bold">$</span>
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
                        className="w-full neo-inset rounded-xl pl-8 pr-4 py-2.5 text-sm font-mono font-bold text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#1E5C3E]"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span className="text-[10px] text-[#5C6760] font-mono">Atajos:</span>
                      {[0.25, 0.5, 0.75].map((pct) => {
                        const val = Number((selectedExpense.amountUSD * pct).toFixed(2));
                        if (val <= 0) return null;
                        return (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => setAbonoAmount(val.toString())}
                            className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg bg-[#F4F1EA] text-[#143A2A] hover:bg-[#1E5C3E] hover:text-white transition-colors cursor-pointer"
                          >
                            {Math.round(pct * 100)}% ({formatUSD(val)})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="neo-inset rounded-2xl p-3.5 space-y-1.5 text-xs font-mono">
                    <div className="flex items-center justify-between text-[#5C6760]">
                      <span>Monto abonado:</span>
                      <span className="text-[#1E5C3E] font-bold tabular-nums">
                        -{formatUSD(Math.min(parsedAbonoAmount, selectedExpense.amountUSD))} USD
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1.5 border-t border-[#143A2A]/10">
                      <span className="font-sans font-bold text-[#1A241E]">
                        Nuevo saldo del egreso:
                      </span>
                      <div className="text-right">
                        <span className="text-sm font-bold text-[#1A241E] tabular-nums block">
                          {formatUSD(Math.max(0, selectedExpense.amountUSD - parsedAbonoAmount))} USD
                        </span>
                        <span className="text-[10px] text-[#5C6760] tabular-nums">
                          {formatBs(calcBs(Math.max(0, selectedExpense.amountUSD - parsedAbonoAmount), bcvRate))}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#1A241E] block mb-1">
                      Fecha del Abono
                    </label>
                    <input
                      type="date"
                      required
                      value={abonoDate}
                      onChange={(e) => setAbonoDate(e.target.value)}
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#1A241E] focus:outline-none focus:border-[#143A2A]"
                    />
                  </div>

                  {selectedExpense.status === 'pendiente' && (
                    <label className="flex items-center gap-2.5 p-3 rounded-xl neo-inset cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={registerAbonoPaid}
                        onChange={(e) => setRegisterAbonoPaid(e.target.checked)}
                        className="w-4 h-4 accent-[#1E5C3E] rounded cursor-pointer"
                      />
                      <span className="text-xs text-[#1A241E] font-medium leading-snug">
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
                      className="px-4 py-2.5 rounded-xl neo-circle text-xs font-bold text-[#5C6760] hover:text-[#1A241E] cursor-pointer"
                    >
                      Volver
                    </button>
                    <button
                      type="submit"
                      disabled={parsedAbonoAmount <= 0}
                      className="px-5 py-2.5 rounded-xl bg-[#1E5C3E] hover:bg-[#15452E] text-white text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer"
                    >
                      Aplicar Abono
                    </button>
                  </div>
                </form>
              ) : !isEditingInModal ? (
                <>
                  <div className="neo-inset rounded-2xl p-4 space-y-3">
                    <div>
                      <span className="text-[11px] font-semibold text-[#5C6760] block">
                        Descripción
                      </span>
                      <p className="font-display text-base sm:text-lg font-bold text-[#1A241E] mt-0.5">
                        {selectedExpense.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#143A2A]/10">
                      <div>
                        <span className="text-[11px] font-semibold text-[#5C6760] block">
                          Monto en USD
                        </span>
                        <p className="text-xl font-bold font-mono text-[#B52328] tabular-nums">
                          -{formatUSD(selectedExpense.amountUSD)} USD
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-[#5C6760] block">
                          Al Cambio BCV
                        </span>
                        <p className="text-base font-bold font-mono text-[#1A241E] tabular-nums">
                          {formatBs(calcBs(selectedExpense.amountUSD, bcvRate))}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#143A2A]/10 text-xs">
                      <div>
                        <span className="text-[11px] font-semibold text-[#5C6760] block">
                          Fecha
                        </span>
                        <p className="font-mono font-bold text-[#1A241E]">
                          {selectedExpense.date}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-[#5C6760] block">
                          Categoría
                        </span>
                        <p className="font-bold text-[#1A241E] flex items-center gap-1.5">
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

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#143A2A]/10 text-xs">
                      <div>
                        <span className="text-[11px] font-semibold text-[#5C6760] block">
                          Estado Actual
                        </span>
                        <p
                          className={`font-bold ${
                            selectedExpense.status === 'pagado'
                              ? 'text-[#1E5C3E]'
                              : 'text-[#B52328]'
                          }`}
                        >
                          {selectedExpense.status === 'pagado'
                            ? 'Cancelado / Pagado'
                            : 'Pendiente por Pagar'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-[#5C6760] block">
                          Fecha de Vencimiento
                        </span>
                        <p className="font-mono font-bold text-[#1A241E]">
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
                          ? 'neo-circle text-[#1A241E] hover:bg-[#143A2A] hover:text-white'
                          : 'bg-[#1E5C3E] hover:bg-[#15452E] text-white shadow-xs'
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
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl bg-[#E6B84C] hover:bg-[#CFA034] text-[#1A241E] text-[10px] sm:text-xs font-bold transition-all cursor-pointer shadow-xs"
                    >
                      <Coins className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Abonar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSendToDebtFromModal(selectedExpense)}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl bg-[#143A2A] hover:bg-[#0E291D] text-white text-[10px] sm:text-xs font-bold transition-all cursor-pointer shadow-xs"
                      title="Enviar este egreso como nueva deuda"
                    >
                      <Send className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Enviar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsEditingInModal(true)}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl neo-circle text-[#1A241E] hover:bg-[#143A2A] hover:text-white text-[10px] sm:text-xs font-bold transition-all cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Edición</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const idToRemove = selectedExpense.id;
                        handleCloseExpenseModal();
                        setItemToDelete(idToRemove);
                      }}
                      className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl bg-[#B52328]/12 hover:bg-[#B52328] text-[#B52328] hover:text-white border border-[#B52328]/25 text-[10px] sm:text-xs font-bold transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span className="truncate w-full text-center">Eliminar</span>
                    </button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleSaveEditInModal} className="space-y-3.5">
                  <div>
                    <label className="text-xs font-bold text-[#1A241E] block mb-1">
                      Descripción / Concepto *
                    </label>
                    <input
                      type="text"
                      required
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-semibold text-[#1A241E] focus:outline-none focus:border-[#143A2A]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#1A241E] block mb-1">
                        Monto (USD) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-[#1A241E] focus:outline-none focus:border-[#143A2A]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#1A241E] block mb-1">
                        Fecha *
                      </label>
                      <input
                        type="date"
                        required
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-[#1A241E] focus:outline-none focus:border-[#143A2A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#1A241E] block mb-1">
                        Categoría
                      </label>
                      <select
                        value={editCategoryId}
                        onChange={(e) => setEditCategoryId(e.target.value)}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-semibold text-[#1A241E] focus:outline-none focus:border-[#143A2A]"
                      >
                        {expenseCategories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#1A241E] block mb-1">
                        Estado
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as 'pagado' | 'pendiente')}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-bold text-[#1A241E] focus:outline-none focus:border-[#143A2A]"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="pagado">Cancelado / Pagado</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#1A241E] block mb-1">
                      Fecha Límite / Vencimiento
                    </label>
                    <input
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#1A241E] focus:outline-none focus:border-[#143A2A]"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingInModal(false)}
                      className="px-4 py-2 rounded-xl neo-circle text-xs font-bold text-[#5C6760] hover:text-[#1A241E] cursor-pointer"
                    >
                      Volver
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#1E5C3E] hover:bg-[#15452E] text-xs font-bold text-white shadow-sm cursor-pointer"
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
