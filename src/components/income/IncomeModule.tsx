import React, { useState, useMemo, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Tag,
  X,
  ChevronDown,
  Building2,
  CheckCircle2,
  Clock,
  Zap,
  SlidersHorizontal,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { formatUSD, formatBs, calcBs } from '../../services/bcvService.ts';
import { IncomeItem } from '../../types/finance.ts';
import { ConfirmModal } from '../common/ConfirmModal.tsx';
import { HollyCornerAccent } from '../common/ChristmasDecor.tsx';

interface IncomeModuleProps {
  onOpenCategories: () => void;
  onOpenProfile: () => void;
}

export const IncomeModule: React.FC<IncomeModuleProps> = ({
  onOpenCategories,
}) => {
  const {
    data,
    bcvRate,
    addIncome,
    updateIncome,
    deleteIncome,
    clearIncomes,
    markIncomeAsDeposited,
    markIncomeAsPending,
    markAllIncomesAsDeposited,
    totalIncomePendingUSD,
    getCategoryById,
    sortOrder,
    toggleSortOrder,
    quickAddRequest,
    clearQuickAddRequest,
  } = useFinance();

  // Modal de nuevo ingreso (ventana emergente)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [amountUSD, setAmountUSD] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [categoryId, setCategoryId] = useState('');
  const [bankAccount, setBankAccount] = useState('');

  // Pantalla emergente de detalle y gestión de un ingreso seleccionado
  const [selectedIncomeId, setSelectedIncomeId] = useState<string | null>(null);
  const [isEditingInModal, setIsEditingInModal] = useState(false);
  const [editDesc, setEditDesc] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editBankAccount, setEditBankAccount] = useState('');
  const [editStatus, setEditStatus] = useState<'depositado' | 'pendiente'>('pendiente');

  // Modals & Feedback
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmBulkAllOpen, setConfirmBulkAllOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [depositSuccessMsg, setDepositSuccessMsg] = useState<string | null>(null);

  const incomeCategories = data.categories.filter((c) => c.type === 'income');
  const activeCategoryId = categoryId || incomeCategories[0]?.id || 'cat-inc-1';

  const selectedIncome = useMemo(() => {
    if (!selectedIncomeId) return null;
    return data.incomes.find((i) => i.id === selectedIncomeId) || null;
  }, [data.incomes, selectedIncomeId]);

  const totalIncomesPendingCount = useMemo(() => {
    return data.incomes.filter((i) => i.status === 'pendiente').length;
  }, [data.incomes]);

  const handleOpenIncomeModal = (item: IncomeItem) => {
    setSelectedIncomeId(item.id);
    setIsEditingInModal(false);
    setEditDesc(item.description);
    setEditAmount(item.amountUSD.toString());
    setEditDate(item.date);
    setEditCategoryId(item.categoryId);
    setEditBankAccount(item.bankAccount || '');
    setEditStatus(item.status || 'pendiente');
  };

  const handleCloseIncomeModal = () => {
    setSelectedIncomeId(null);
    setIsEditingInModal(false);
  };

  const handleConfirmBulkAll = () => {
    const pendingTotal = totalIncomePendingUSD;
    const count = totalIncomesPendingCount;
    markAllIncomesAsDeposited();
    setConfirmBulkAllOpen(false);
    const msg = `¡Depósito masivo exitoso! Se han confirmado ${count} ingresos pendientes (+${formatUSD(pendingTotal)} USD / ${formatBs(calcBs(pendingTotal, bcvRate))}) y sumado al Saldo Neto Disponible.`;
    setDepositSuccessMsg(msg);
    setTimeout(() => setDepositSuccessMsg(null), 5000);
  };

  const parsedFormAmount = parseFloat(amountUSD) || 0;
  const convertedBs = calcBs(parsedFormAmount, bcvRate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || parsedFormAmount <= 0) return;

    const savedDescription = description.trim();
    const savedAmount = parsedFormAmount;

    addIncome({
      description: savedDescription,
      amountUSD: savedAmount,
      date,
      categoryId: activeCategoryId,
      status: 'pendiente',
      bankAccount: bankAccount.trim() || undefined,
    });

    setDescription('');
    setAmountUSD('');
    setBankAccount('');
    setIsFormOpen(false);
    setDepositSuccessMsg(
      `Ingreso "${savedDescription}" (+${formatUSD(savedAmount)} USD) registrado como pendiente por depositar.`
    );
    setTimeout(() => setDepositSuccessMsg(null), 4000);
  };

  const handleSaveEditInModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncome) return;
    const num = parseFloat(editAmount);
    if (isNaN(num) || num <= 0 || !editDesc.trim()) return;

    updateIncome(selectedIncome.id, {
      description: editDesc.trim(),
      amountUSD: num,
      date: editDate,
      categoryId: editCategoryId,
      bankAccount: editBankAccount.trim() || undefined,
      status: editStatus,
      depositedAt:
        editStatus === 'depositado'
          ? selectedIncome.depositedAt || new Date().toISOString()
          : undefined,
    });
    handleCloseIncomeModal();
    setDepositSuccessMsg(`Ingreso "${editDesc.trim()}" actualizado correctamente.`);
    setTimeout(() => setDepositSuccessMsg(null), 3500);
  };

  const handleToggleDepositFromModal = (item: IncomeItem) => {
    const isDeposited = item.status === 'depositado' || (!item.status && item.status !== 'pendiente');
    if (isDeposited) {
      markIncomeAsPending(item.id);
      setDepositSuccessMsg(
        `Ingreso "${item.description}" marcado como pendiente por depositar.`
      );
    } else {
      markIncomeAsDeposited(item.id);
      setDepositSuccessMsg(
        `¡Depósito confirmado! +${formatUSD(item.amountUSD)} USD (${formatBs(calcBs(item.amountUSD, bcvRate))}) sumados al Saldo Neto Disponible.`
      );
    }
    handleCloseIncomeModal();
    setTimeout(() => setDepositSuccessMsg(null), 4500);
  };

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

  useEffect(() => {
    if (quickAddRequest === 'income') {
      setIsFormOpen(true);
      clearQuickAddRequest();
    }
  }, [quickAddRequest, clearQuickAddRequest]);

  const sortedIncomes = useMemo(() => {
    const parseDateMs = (dStr?: string) => {
      if (!dStr || dStr === 'Sin fecha') return 0;
      const parts = dStr.split('-').map(Number);
      if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
        return new Date(parts[0], parts[1] - 1, parts[2]).getTime();
      }
      const t = new Date(dStr).getTime();
      return isNaN(t) ? 0 : t;
    };

    return [...data.incomes].sort((a, b) => {
      const timeA = parseDateMs(a.date);
      const timeB = parseDateMs(b.date);
      if (timeA !== timeB) {
        return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
      }
      return sortOrder === 'asc'
        ? (a.createdAt || '').localeCompare(b.createdAt || '')
        : (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  }, [data.incomes, sortOrder]);

  const pendingIncomes = useMemo(() => {
    return sortedIncomes.filter((i) => i.status === 'pendiente');
  }, [sortedIncomes]);

  return (
    <div className="space-y-5">
      {/* 1. Barra de acciones */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1E5C3E] hover:bg-[#15452E] text-white font-bold text-xs sm:text-sm transition-all cursor-pointer active:scale-95 shadow-sm whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Ingreso</span>
          </button>

          <button
            type="button"
            onClick={toggleSortOrder}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#143A2A]/12 text-[#1A241E] hover:border-[#1E5C3E]/50 font-medium text-xs transition-all cursor-pointer shadow-xs whitespace-nowrap shrink-0"
            title={`Cambiar orden cronológico (${sortOrder === 'asc' ? 'Ascendente' : 'Descendente'})`}
          >
            {sortOrder === 'asc' ? (
              <ArrowUp className="w-3.5 h-3.5 text-[#1E5C3E]" />
            ) : (
              <ArrowDown className="w-3.5 h-3.5 text-[#1E5C3E]" />
            )}
            <span className="text-[#5C6760]">
              Orden:{' '}
              <strong className="text-[#1A241E] font-mono">
                {sortOrder === 'asc' ? 'Ascendente' : 'Descendente'}
              </strong>
            </span>
          </button>
        </div>

        {data.incomes.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="p-2.5 text-[#5C6760] hover:text-[#B52328] bg-white border border-[#143A2A]/12 hover:border-[#B52328]/35 rounded-xl transition-all cursor-pointer shrink-0 shadow-xs"
            title="Limpiar todos los ingresos"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Alerta de Éxito */}
      {depositSuccessMsg && (
        <div className="p-3.5 neo-surface border border-[#1E5C3E]/30 rounded-2xl text-[#1A241E] text-xs sm:text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#1E5C3E] shrink-0" />
            <p className="font-medium text-[#1A241E] text-xs sm:text-sm">{depositSuccessMsg}</p>
          </div>
          <button
            onClick={() => setDepositSuccessMsg(null)}
            className="text-[#5C6760] hover:text-[#1A241E] p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. BANNER NAVIDEÑO REUBICADO ARRIBA: INDICADOR DE INGRESOS POR DEPOSITAR */}
      <div className="rounded-3xl bg-[#143A2A] text-white p-5 sm:p-6 shadow-md relative overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#B52328] via-[#E6B84C] to-[#1E5C3E] absolute top-0 left-0 right-0" />
        <HollyCornerAccent position="top-right" className="opacity-70" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#E6B84C] text-[#1A241E] flex items-center justify-center shrink-0 shadow-xs">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/75 block">
                Total por Depositar ({totalIncomesPendingCount})
              </span>
              <div className="flex items-baseline gap-2 mt-0.5 flex-wrap">
                <span className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                  +{formatUSD(totalIncomePendingUSD)}
                </span>
                <span className="text-xs font-mono font-bold text-[#E6B84C]">USD</span>
              </div>
              <p className="text-xs font-mono text-white/80 tabular-nums mt-0.5">
                {formatBs(calcBs(totalIncomePendingUSD, bcvRate))} · @ Bs. {bcvRate.toFixed(2)}
              </p>
            </div>
          </div>

          {totalIncomesPendingCount > 0 && (
            <button
              type="button"
              onClick={() => setConfirmBulkAllOpen(true)}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#E6B84C] hover:bg-[#CFA034] text-[#1A241E] text-xs font-bold rounded-xl transition-all cursor-pointer shrink-0 shadow-sm active:scale-95 whitespace-nowrap"
              title="Depositar todos los ingresos pendientes"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Depositar Todos (+{formatUSD(totalIncomePendingUSD)})</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. LISTADO MODERNO: INGRESOS PENDIENTES POR DEPOSITAR */}
      <div className="w-full neo-surface rounded-2xl overflow-hidden">
        <div className="h-1.5 w-full bg-[#1E5C3E]" />
        <div className="px-5 py-3.5 border-b border-[#143A2A]/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#1E5C3E]/12 text-[#1E5C3E] flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display text-sm sm:text-base font-bold text-[#1A241E] leading-tight">
                Ingresos Pendientes por Depositar
              </h4>
              <span className="text-[11px] font-mono text-[#5C6760]">
                {pendingIncomes.length} {pendingIncomes.length === 1 ? 'registro pendiente' : 'registros pendientes'}
              </span>
            </div>
          </div>
        </div>

        {pendingIncomes.length === 0 ? (
          <div className="p-9 text-center space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-[#1E5C3E]/10 text-[#1E5C3E] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <p className="font-display text-sm font-bold text-[#1A241E]">
              No tienes ingresos pendientes por depositar
            </p>
            <p className="text-xs text-[#5C6760]">
              Registra un nuevo ingreso para visualizarlo en esta lista.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#143A2A]/8">
            {pendingIncomes.map((item) => {
              const category = getCategoryById(item.categoryId);
              const { dayNumber, monthStr } = getDayInfo(item.date);

              return (
                <div
                  key={item.id}
                  className="p-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3 hover:bg-[#F4F1EA]/70 transition-colors"
                >
                  {/* LADO IZQUIERDO: Número del día en Basil */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="shrink-0 w-11 sm:w-12 text-center">
                      <span className="block text-2xl sm:text-3xl font-bold font-mono text-[#1E5C3E] leading-none tabular-nums">
                        {dayNumber}
                      </span>
                      {monthStr && (
                        <span className="block text-[10px] font-semibold uppercase text-[#5C6760] mt-1 leading-none font-mono">
                          {monthStr}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#1A241E] truncate">
                        {item.description}
                      </p>

                      <div className="flex items-center gap-1.5 text-[11px] text-[#5C6760] mt-0.5 flex-wrap">
                        <span className="font-medium text-[#1A241E]/80">
                          {category?.name || 'General'}
                        </span>
                        <span>·</span>
                        <span className="text-[#9E7416] font-semibold">Pendiente</span>
                        {item.bankAccount && (
                          <>
                            <span>·</span>
                            <span className="text-[#143A2A] font-medium">{item.bankAccount}</span>
                          </>
                        )}
                        <span>·</span>
                        <span className="font-mono text-[#5C6760] text-[10px]">{item.date}</span>
                      </div>
                    </div>
                  </div>

                  {/* LADO DERECHO: Monto y Botón de gestión */}
                  <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-xs sm:text-sm font-bold font-mono tabular-nums text-[#1E5C3E]">
                        +{formatUSD(item.amountUSD)} USD
                      </p>
                      <p className="text-[10px] font-mono text-[#5C6760] tabular-nums">
                        {formatBs(calcBs(item.amountUSD, bcvRate))}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenIncomeModal(item)}
                      className="p-2 rounded-xl neo-circle text-[#143A2A] hover:bg-[#1E5C3E] hover:text-white hover:border-[#1E5C3E] transition-all cursor-pointer shrink-0"
                      title="Gestionar ingreso"
                      aria-label="Gestionar ingreso"
                    >
                      <SlidersHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* VENTANA EMERGENTE: NUEVO INGRESO (SIMPLIFICADO) */}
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
                  Nuevo Registro · Pendiente por Depositar
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2 mt-0.5">
                  <Plus className="w-4 h-4 text-[#E6B84C]" />
                  <span>Registrar Ingreso</span>
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsFormOpen(false);
                    onOpenCategories();
                  }}
                  className="text-xs text-white hover:text-[#1A241E] hover:bg-[#E6B84C] font-semibold flex items-center gap-1.5 cursor-pointer bg-white/10 px-3 py-1.5 rounded-xl whitespace-nowrap shrink-0 transition-colors"
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Categorías</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  title="Cerrar ventana"
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
              {/* Monto USD */}
              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1.5">
                  Monto en Dólares (USD $) *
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
                    className="w-full neo-inset focus:border-[#1E5C3E] rounded-2xl pl-8 pr-4 py-2.5 text-sm sm:text-base font-mono font-bold text-[#1A241E] placeholder-[#5C6760] focus:outline-none transition-colors"
                  />
                </div>

                {/* Live Reactive Bolívares Reconversion Card */}
                <div className="mt-2.5 p-3 neo-inset rounded-xl flex items-center justify-between text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-[#5C6760] block font-sans">Reconversión BCV:</span>
                    <span className="text-sm font-bold text-[#1E5C3E] tabular-nums">
                      {formatBs(convertedBs)}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#5C6760] font-mono">
                    @ Bs. {bcvRate.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Categoría Selector */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#1A241E]">
                    Categoría del Ingreso *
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
                      + Crear Categoría
                    </button>
                  )}
                </div>
                <div className="relative">
                  <select
                    value={activeCategoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full neo-inset focus:border-[#1E5C3E] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm text-[#1A241E] font-semibold focus:outline-none cursor-pointer transition-colors appearance-none pr-10"
                  >
                    {incomeCategories.map((c) => (
                      <option key={c.id} value={c.id} className="bg-white text-[#1A241E]">
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#5C6760] absolute right-3.5 top-3.5 pointer-events-none" />
                </div>
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
                  Descripción / Concepto *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ej. Honorarios por servicio, venta de mercancía..."
                  className="w-full neo-inset focus:border-[#1E5C3E] rounded-xl px-3.5 py-2.5 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none"
                />
              </div>

              {/* Selector de Fecha */}
              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
                  Fecha de Recepción *
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full neo-inset focus:border-[#1E5C3E] rounded-xl px-3 py-2 text-xs text-[#1A241E] font-mono focus:outline-none"
                />
              </div>

              {/* Cuenta o Banco Destino */}
              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1 flex items-center justify-between">
                  <span>Cuenta o Banco Destino (Opcional)</span>
                  <span className="text-[10px] text-[#5C6760]">Ej: Banesco, Zelle, Pago Móvil</span>
                </label>
                <input
                  type="text"
                  list="income-bank-list"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  placeholder="Selecciona o escribe el banco / método..."
                  className="w-full neo-inset focus:border-[#1E5C3E] rounded-xl px-3 py-2 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none"
                />
                <datalist id="income-bank-list">
                  <option value="Banesco" />
                  <option value="Banco Mercantil" />
                  <option value="BBVA Provincial" />
                  <option value="Banco de Venezuela" />
                  <option value="Bancaribe" />
                  <option value="BNC" />
                  <option value="Pago Móvil" />
                  <option value="Zelle" />
                  <option value="Binance (USDT)" />
                  <option value="Efectivo USD" />
                  <option value="Efectivo Bs" />
                </datalist>
              </div>

              {/* Submit & Close */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="py-2.5 px-4 neo-circle text-[#5C6760] hover:text-[#1A241E] font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-5 bg-[#1E5C3E] hover:bg-[#15452E] text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Guardar Ingreso</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PANTALLA EMERGENTE DEL INGRESO */}
      {selectedIncome && (
        <div
          className="fixed inset-0 z-50 bg-[#1A241E]/65 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={handleCloseIncomeModal}
        >
          <div
            className="w-full max-w-lg bg-white border border-[#143A2A]/15 rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#E6B84C] font-bold block">
                  Gestión de Ingreso
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold text-white">
                  {isEditingInModal ? 'Editar Ingreso' : 'Detalle del Ingreso'}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseIncomeModal}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {!isEditingInModal ? (
                <>
                  <div className="neo-inset rounded-2xl p-4 space-y-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C6760] block">
                        Descripción del Ingreso
                      </span>
                      <p className="font-display text-base sm:text-lg font-bold text-[#1A241E] mt-0.5">
                        {selectedIncome.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-[#143A2A]/10">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C6760] block">
                          Monto en USD
                        </span>
                        <p className="text-xl font-bold font-mono text-[#1E5C3E] tabular-nums">
                          +{formatUSD(selectedIncome.amountUSD)} USD
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C6760] block">
                          Al Cambio BCV
                        </span>
                        <p className="text-base font-bold font-mono text-[#1A241E] tabular-nums">
                          {formatBs(calcBs(selectedIncome.amountUSD, bcvRate))}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-[#143A2A]/10 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C6760] block">
                          Fecha
                        </span>
                        <p className="font-mono font-bold text-[#1A241E]">
                          {selectedIncome.date}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C6760] block">
                          Categoría
                        </span>
                        <p className="font-bold text-[#1A241E]">
                          {getCategoryById(selectedIncome.categoryId)?.name || 'General'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-[#143A2A]/10 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C6760] block">
                          Estado Actual
                        </span>
                        <p
                          className={`font-bold ${
                            selectedIncome.status === 'depositado'
                              ? 'text-[#1E5C3E]'
                              : 'text-[#9E7416]'
                          }`}
                        >
                          {selectedIncome.status === 'depositado'
                            ? 'Depositado en Cuenta'
                            : 'Pendiente por Depositar'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C6760] block">
                          Cuenta / Banco
                        </span>
                        <p className="font-bold text-[#1A241E]">
                          {selectedIncome.bankAccount || 'No especificado'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Acciones del Modal: Depositar, Edición, Eliminar */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleDepositFromModal(selectedIncome)}
                      className={`flex items-center justify-center gap-1.5 py-3 px-3 rounded-2xl text-xs font-bold transition-all cursor-pointer shadow-xs ${
                        selectedIncome.status === 'depositado'
                          ? 'bg-[#E6B84C] hover:bg-[#CFA034] text-[#1A241E]'
                          : 'bg-[#1E5C3E] hover:bg-[#15452E] text-white'
                      }`}
                    >
                      <Building2 className="w-4 h-4 shrink-0" />
                      <span>
                        {selectedIncome.status === 'depositado'
                          ? 'Pendiente'
                          : 'Depositar'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsEditingInModal(true)}
                      className="flex items-center justify-center gap-1.5 py-3 px-3 rounded-2xl bg-[#F4F1EA] hover:bg-[#143A2A] text-[#1A241E] hover:text-white border border-[#143A2A]/15 text-xs font-bold transition-all cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4 shrink-0" />
                      <span>Edición</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const idToRemove = selectedIncome.id;
                        handleCloseIncomeModal();
                        setItemToDelete(idToRemove);
                      }}
                      className="flex items-center justify-center gap-1.5 py-3 px-3 rounded-2xl bg-[#B52328] hover:bg-[#8E1A1E] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span>Eliminar</span>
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
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-semibold text-[#1A241E] focus:outline-none focus:border-[#1E5C3E]"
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
                        className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-[#1A241E] focus:outline-none focus:border-[#1E5C3E]"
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
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-mono text-[#1A241E] focus:outline-none focus:border-[#1E5C3E]"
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
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-semibold text-[#1A241E] focus:outline-none focus:border-[#1E5C3E]"
                      >
                        {incomeCategories.map((c) => (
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
                        onChange={(e) => setEditStatus(e.target.value as 'depositado' | 'pendiente')}
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-bold text-[#1A241E] focus:outline-none focus:border-[#1E5C3E]"
                      >
                        <option value="pendiente">Pendiente por Depositar</option>
                        <option value="depositado">Depositado en Cuenta</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#1A241E] block mb-1">
                      Banco / Método Destino (Opcional)
                    </label>
                    <input
                      type="text"
                      list="income-bank-list"
                      value={editBankAccount}
                      onChange={(e) => setEditBankAccount(e.target.value)}
                      placeholder="Ej. Banesco, Zelle, Pago Móvil"
                      className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#1A241E] focus:outline-none focus:border-[#1E5C3E]"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingInModal(false)}
                      className="px-4 py-2 rounded-xl neo-circle text-xs font-bold text-[#5C6760] hover:text-[#1A241E] cursor-pointer"
                    >
                      Cancelar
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
        isOpen={confirmBulkAllOpen}
        title="¿Confirmar Depósito Masivo de Todos los Pendientes?"
        message={
          totalIncomesPendingCount > 0
            ? `¿Deseas confirmar de una sola vez los ${totalIncomesPendingCount} ingresos pendientes por un monto total de +${formatUSD(totalIncomePendingUSD)} USD (${formatBs(calcBs(totalIncomePendingUSD, bcvRate))})?\n\nAl confirmarlo, todos quedarán marcados como depositados y se sumarán de inmediato al Saldo Neto Disponible.`
            : ''
        }
        confirmText="Sí, Depositar Todos"
        cancelText="Cancelar"
        isDestructive={false}
        onConfirm={handleConfirmBulkAll}
        onClose={() => setConfirmBulkAllOpen(false)}
      />

      <ConfirmModal
        isOpen={confirmClearOpen}
        title="¿Limpiar todos los ingresos?"
        message="Esta acción eliminará permanentemente todos los ingresos registrados y recalculará el Saldo Neto Disponible."
        confirmText="Sí, limpiar ingresos"
        isDestructive={true}
        onConfirm={clearIncomes}
        onClose={() => setConfirmClearOpen(false)}
      />

      <ConfirmModal
        isOpen={itemToDelete !== null}
        title="¿Eliminar este ingreso?"
        message="El registro será eliminado y se descontará del acumulado de ingresos y de tu saldo neto si estaba depositado."
        confirmText="Eliminar"
        isDestructive={true}
        onConfirm={() => {
          if (itemToDelete) {
            deleteIncome(itemToDelete);
            if (selectedIncomeId === itemToDelete) {
              handleCloseIncomeModal();
            }
          }
          setItemToDelete(null);
        }}
        onClose={() => setItemToDelete(null)}
      />
    </div>
  );
};
