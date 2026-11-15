import React, { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Tag,
  Check,
  X,
  AlertCircle,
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

interface IncomeModuleProps {
  onOpenCategories: () => void;
}

const PRESET_AMOUNTS = [10, 25, 50, 100, 250, 500];

export const IncomeModule: React.FC<IncomeModuleProps> = ({ onOpenCategories }) => {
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
  } = useFinance();

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [amountUSD, setAmountUSD] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [categoryId, setCategoryId] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [initialStatus, setInitialStatus] = useState<'depositado' | 'pendiente'>('pendiente');
  const [showSuccessBadge, setShowSuccessBadge] = useState(false);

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
    setEditStatus(item.status || 'depositado');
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

  const handlePresetClick = (val: number) => {
    setAmountUSD(val.toString());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || parsedFormAmount <= 0) return;

    addIncome({
      description: description.trim(),
      amountUSD: parsedFormAmount,
      date,
      categoryId: activeCategoryId,
      status: initialStatus,
      bankAccount: bankAccount.trim() || undefined,
    });

    setDescription('');
    setAmountUSD('');
    setBankAccount('');
    setShowSuccessBadge(true);
    setTimeout(() => setShowSuccessBadge(false), 2500);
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
    setIsEditingInModal(false);
    setDepositSuccessMsg(`Ingreso "${editDesc.trim()}" actualizado correctamente.`);
    setTimeout(() => setDepositSuccessMsg(null), 3500);
  };

  const handleToggleDepositFromModal = (item: IncomeItem) => {
    const isDeposited = item.status === 'depositado' || (!item.status && item.status !== 'pendiente');
    if (isDeposited) {
      markIncomeAsPending(item.id);
      setEditStatus('pendiente');
      setDepositSuccessMsg(
        `Ingreso "${item.description}" marcado como pendiente por depositar.`
      );
    } else {
      markIncomeAsDeposited(item.id);
      setEditStatus('depositado');
      setDepositSuccessMsg(
        `¡Depósito confirmado! +${formatUSD(item.amountUSD)} USD (${formatBs(calcBs(item.amountUSD, bcvRate))}) sumados al Saldo Neto Disponible.`
      );
    }
    setTimeout(() => setDepositSuccessMsg(null), 4500);
  };

  // Solo el número de la fecha del día tiene tamaño y color dominante en el lado izquierdo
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

  // Estado del orden cronológico (Ascendente o Descendente)
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Orden cronológico dinámico según sortOrder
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

  // Ingresos pendientes (arriba)
  const pendingIncomes = useMemo(() => {
    return sortedIncomes.filter((i) => i.status === 'pendiente');
  }, [sortedIncomes]);

  // Ingresos depositados (debajo del cintillo de ingresos por depositar)
  const depositedIncomes = useMemo(() => {
    return sortedIncomes.filter(
      (i) => i.status === 'depositado' || (!i.status && i.status !== 'pendiente')
    );
  }, [sortedIncomes]);

  return (
    <div className="space-y-6">
      {/* 1. Al principio del módulo: Formulario al desplegarse, o botón de Nuevo Ingreso */}
      {isFormOpen ? (
        <div className="bg-[#0F172A]/95 border-2 border-emerald-500/50 rounded-3xl p-5 sm:p-7 shadow-[0_14px_40px_rgba(0,0,0,0.8),0_0_20px_rgba(16,185,129,0.15)] relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 relative z-10">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold block">
                Nuevo Registro
              </span>
              <h3 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2 mt-0.5">
                <Plus className="w-5 h-5 text-emerald-400" />
                Registrar Ingreso
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenCategories}
                className="text-xs text-slate-300 hover:text-white font-bold flex items-center gap-1 cursor-pointer bg-slate-900 px-2.5 py-1.5 rounded-xl border border-slate-700"
              >
                <Tag className="w-3.5 h-3.5 text-emerald-400" />
                <span>Categorías</span>
              </button>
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
            {/* Monto USD */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Monto en Dólares (USD $) *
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

              {/* Quick preset chips */}
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                <span className="text-[10px] text-slate-500 font-mono">Montos rápidos:</span>
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handlePresetClick(amt)}
                    className="px-2.5 py-0.5 text-[11px] font-mono font-bold rounded-lg bg-slate-900 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 border border-slate-800 transition-colors cursor-pointer"
                  >
                    +${amt}
                  </button>
                ))}
              </div>

              {/* Live Reactive Bolívares Reconversion Card */}
              <div className="mt-2.5 p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs font-mono shadow-inner">
                <div>
                  <span className="text-[10px] text-slate-400 block">Reconversión BCV:</span>
                  <span className="text-sm font-black text-emerald-400 tabular-nums">
                    {formatBs(convertedBs)}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-sans">
                  @ Bs. {bcvRate.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Categoría Selector */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-300">
                  Categoría del Ingreso *
                </label>
                {onOpenCategories && (
                  <button
                    type="button"
                    onClick={onOpenCategories}
                    className="text-[10px] text-emerald-400 font-bold hover:underline cursor-pointer"
                  >
                    + Crear Categoría
                  </button>
                )}
              </div>
              <div className="relative">
                <select
                  value={activeCategoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-slate-950 border-2 border-slate-800 focus:border-emerald-400 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm text-white font-semibold focus:outline-none shadow-inner cursor-pointer transition-colors appearance-none pr-10"
                >
                  {incomeCategories.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5 pointer-events-none" />
              </div>
            </div>

            {/* Descripción */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Descripción / Concepto *
              </label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej. Honorarios por servicio, venta de mercancía..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none shadow-inner"
              />
            </div>

            {/* Selector de Fecha */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Fecha de Recepción *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none shadow-inner"
              />
            </div>

            {/* Estado del Depósito */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                <span>¿Está depositado en cuenta bancaria? *</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  {initialStatus === 'depositado' ? 'Sumará al saldo neto' : 'No se suma hasta confirmar'}
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInitialStatus('pendiente')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    initialStatus === 'pendiente'
                      ? 'bg-red-950/80 border-red-500 text-red-300 shadow-[0_0_12px_rgba(239,68,68,0.3)]'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Pendiente por Depositar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInitialStatus('depositado')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    initialStatus === 'depositado'
                      ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Depositado en Cuenta</span>
                </button>
              </div>
            </div>

            {/* Cuenta o Banco Destino */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center justify-between">
                <span>Cuenta o Banco Destino (Opcional)</span>
                <span className="text-[10px] text-slate-500">Ej: Banesco, Zelle, Pago Móvil</span>
              </label>
              <input
                type="text"
                list="income-bank-list"
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                placeholder="Selecciona o escribe el banco / método..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-400 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none shadow-inner"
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
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="py-3 px-5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-2xl transition-all cursor-pointer border border-slate-800"
              >
                Cerrar Formulario
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-2xl shadow-[0_0_20px_rgba(52,211,153,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Guardar Ingreso</span>
              </button>
            </div>

            {showSuccessBadge && (
              <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs text-center font-bold flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>¡Ingreso registrado exitosamente!</span>
              </div>
            )}
          </form>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 flex-wrap">
          {/* Botones de acción: Nuevo Ingreso + Botón de Ordenar Ascendente & Descendente */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => setIsFormOpen(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#00F0D1] to-[#00C2A8] text-[#19202D] font-black text-xs sm:text-sm shadow-[0_4px_18px_rgba(0,240,209,0.35)] transition-all cursor-pointer active:scale-95"
            >
              <Plus className="w-5 h-5 stroke-[2.8]" />
              <span>Nuevo Ingreso</span>
            </button>

            {/* Botón de acción para ordenar Ascendente & Descendente */}
            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="flex items-center gap-1.5 px-4 py-3 rounded-2xl neo-circle text-slate-200 hover:text-white font-bold text-xs transition-all cursor-pointer active:scale-95"
              title={`Cambiar orden cronológico. Actual: ${
                sortOrder === 'asc' ? 'Ascendente (más antiguo primero)' : 'Descendente (más reciente primero)'
              }`}
            >
              {sortOrder === 'asc' ? (
                <ArrowUp className="w-4 h-4 text-[#00F0D1] stroke-[2.5]" />
              ) : (
                <ArrowDown className="w-4 h-4 text-[#00F0D1] stroke-[2.5]" />
              )}
              <span>
                Ordenar: <strong className="text-[#00F0D1] uppercase font-mono">{sortOrder === 'asc' ? 'Ascendente' : 'Descendente'}</strong>
              </span>
            </button>
          </div>

          {data.incomes.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="p-3 text-slate-400 hover:text-red-400 neo-circle rounded-2xl transition-all cursor-pointer shrink-0"
              title="Limpiar todos los ingresos"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Alerta de Éxito */}
      {depositSuccessMsg && (
        <div className="p-4 bg-[#0F172A] border-2 border-emerald-500 rounded-2xl text-white text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 shadow-[0_0_25px_rgba(16,185,129,0.25)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <p className="font-bold text-white text-sm">{depositSuccessMsg}</p>
          </div>
          <button
            onClick={() => setDepositSuccessMsg(null)}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 
        =========================================================
        2. LISTADO SEPARADO POR LÍNEAS (TEMA OSCURO CON ALTO CONTRASTE)
        - SOLO EL NÚMERO DE LA FECHA DEL DÍA TIENE TAMAÑO Y COLOR DOMINANTE
          Y ESTÁ UBICADO EN LA PARTE IZQUIERDA
        - EL BOTÓN DE ACCIÓN ESTÁ IDENTIFICADO SOLO CON UN ICONO
        - ORDEN ASCENDENTE
        =========================================================
      */}
      {/* 
        =========================================================
        2. LISTADO SUPERIOR: INGRESOS PENDIENTES POR DEPOSITAR (ARRIBA)
        - SOLO EL NÚMERO DE LA FECHA DEL DÍA TIENE TAMAÑO Y COLOR DOMINANTE EN LA IZQUIERDA
        - BOTÓN DE ACCIÓN IDENTIFICADO SOLO CON UN ICONO
        - ORDEN SEGÚN EL BOTÓN DE ORDENAR
        =========================================================
      */}
      <div className="w-full neo-surface rounded-3xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-700/50 flex items-center justify-between bg-slate-900/30">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <h4 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
              Ingresos Pendientes por Depositar
            </h4>
          </div>
          <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-red-950 text-red-300 border border-red-500/40">
            {pendingIncomes.length} pendientes
          </span>
        </div>

        {pendingIncomes.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <CheckCircle2 className="w-7 h-7 text-emerald-500 mx-auto" />
            <p className="text-xs sm:text-sm font-bold text-slate-300">
              No tienes ingresos pendientes por depositar actualmente
            </p>
            <p className="text-[11px] text-slate-500">
              Todos tus ingresos han sido confirmados y depositados en cuenta.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/90">
            {pendingIncomes.map((item) => {
              const category = getCategoryById(item.categoryId);
              const { dayNumber, monthStr } = getDayInfo(item.date);

              return (
                <div
                  key={item.id}
                  className="p-3.5 sm:px-6 sm:py-4 flex items-center justify-between gap-3 hover:bg-slate-800/40 transition-colors"
                >
                  {/* LADO IZQUIERDO: Número del día dominante */}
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
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-950/80 text-red-300 border border-red-500/40">
                          <Clock className="w-3 h-3 text-red-400" />
                          <span>Pendiente</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 flex-wrap">
                        <span>{category?.name || 'General'}</span>
                        {item.bankAccount && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-200">
                              <Building2 className="w-3 h-3 text-emerald-500" />
                              {item.bankAccount}
                            </span>
                          </>
                        )}
                        <span>·</span>
                        <span className="font-mono text-slate-500 text-[10px]">{item.date}</span>
                      </div>
                    </div>
                  </div>

                  {/* LADO DERECHO: Monto y Botón con SOLO UN ICONO */}
                  <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
                    <div className="text-right">
                      <p className="text-xs sm:text-base font-black font-mono tabular-nums text-emerald-400">
                        +{formatUSD(item.amountUSD)} USD
                      </p>
                      <p className="text-[10px] font-mono text-slate-400 tabular-nums">
                        {formatBs(calcBs(item.amountUSD, bcvRate))}
                      </p>
                    </div>

                    {/* Botón de acción con SOLO UN ICONO */}
                    <button
                      type="button"
                      onClick={() => handleOpenIncomeModal(item)}
                      className="p-2 sm:p-2.5 rounded-xl neo-circle text-[#00F0D1] hover:text-white transition-all active:scale-95 cursor-pointer shrink-0"
                      title="Gestionar ingreso"
                      aria-label="Gestionar ingreso"
                    >
                      <SlidersHorizontal className="w-4 h-4 stroke-[2.4]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 
        =========================================================
        3. CINTILLO INTERMEDIO: INDICADOR DE INGRESOS POR DEPOSITAR
        =========================================================
      */}
      <div className="neo-surface rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl neo-inset text-[#00F0D1] flex items-center justify-center shrink-0 shadow-xs">
            <Clock className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
                Ingresos por Depositar
              </span>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500 text-[#19202D]">
                {totalIncomesPendingCount}
              </span>
            </div>
            <p className="text-sm sm:text-base font-mono text-slate-400 mt-1">
              Total pendiente:{' '}
              <strong className="text-[#00F0D1] font-black tabular-nums">
                +{formatUSD(totalIncomePendingUSD)} USD
              </strong>{' '}
              <span className="text-xs font-bold text-slate-300 tabular-nums">
                ({formatBs(calcBs(totalIncomePendingUSD, bcvRate))})
              </span>
            </p>
          </div>
        </div>

        {totalIncomesPendingCount > 0 && (
          <button
            type="button"
            onClick={() => setConfirmBulkAllOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#00F0D1] to-[#00C2A8] text-[#19202D] text-xs font-black rounded-xl shadow-[0_4px_16px_rgba(0,240,209,0.35)] active:scale-95 transition-all cursor-pointer shrink-0"
            title="Depositar todos los ingresos pendientes a la vez"
          >
            <Zap className="w-4 h-4 fill-current" />
            <span>Depositar Todos (+{formatUSD(totalIncomePendingUSD)} USD)</span>
          </button>
        )}
      </div>

      {/* 
        =========================================================
        4. LISTADO INFERIOR: INGRESOS DEPOSITADOS EN CUENTA (POR DEBAJO DEL CINTILLO)
        - SOLO EL NÚMERO DE LA FECHA DEL DÍA TIENE TAMAÑO Y COLOR DOMINANTE EN LA IZQUIERDA
        - BOTÓN DE ACCIÓN IDENTIFICADO SOLO CON UN ICONO
        - ORDEN SEGÚN EL BOTÓN DE ORDENAR
        =========================================================
      */}
      <div className="w-full neo-surface rounded-3xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-700/50 flex items-center justify-between bg-slate-900/30">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00F0D1]" />
            <h4 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
              Ingresos Depositados en Cuenta
            </h4>
          </div>
          <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full neo-inset text-[#00F0D1]">
            {depositedIncomes.length} depositados
          </span>
        </div>

        {depositedIncomes.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <AlertCircle className="w-7 h-7 text-slate-500 mx-auto" />
            <p className="text-xs sm:text-sm font-bold text-slate-300">
              No hay ingresos depositados registrados
            </p>
            <p className="text-[11px] text-slate-500">
              Los ingresos que marques como depositados se listarán en esta sección.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/90">
            {depositedIncomes.map((item) => {
              const category = getCategoryById(item.categoryId);
              const { dayNumber, monthStr } = getDayInfo(item.date);

              return (
                <div
                  key={item.id}
                  className="p-3.5 sm:px-6 sm:py-4 flex items-center justify-between gap-3 hover:bg-slate-800/40 transition-colors"
                >
                  {/* LADO IZQUIERDO: Número del día dominante */}
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="shrink-0 w-11 sm:w-14 text-center">
                      <span className="block text-2xl sm:text-3xl font-black font-mono text-emerald-400 leading-none tabular-nums drop-shadow-[0_0_12px_rgba(5,150,105,0.3)]">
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
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-700/60">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>Depositado</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 flex-wrap">
                        <span>{category?.name || 'General'}</span>
                        {item.bankAccount && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-200">
                              <Building2 className="w-3 h-3 text-emerald-500" />
                              {item.bankAccount}
                            </span>
                          </>
                        )}
                        <span>·</span>
                        <span className="font-mono text-slate-500 text-[10px]">{item.date}</span>
                      </div>
                    </div>
                  </div>

                  {/* LADO DERECHO: Monto y Botón con SOLO UN ICONO */}
                  <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
                    <div className="text-right">
                      <p className="text-xs sm:text-base font-black font-mono tabular-nums text-emerald-400">
                        +{formatUSD(item.amountUSD)} USD
                      </p>
                      <p className="text-[10px] font-mono text-slate-400 tabular-nums">
                        {formatBs(calcBs(item.amountUSD, bcvRate))}
                      </p>
                    </div>

                    {/* Botón de acción con SOLO UN ICONO */}
                    <button
                      type="button"
                      onClick={() => handleOpenIncomeModal(item)}
                      className="p-2 sm:p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-400 hover:text-emerald-300 shadow-sm transition-all active:scale-95 cursor-pointer shrink-0 border border-slate-700/80"
                      title="Gestionar ingreso"
                      aria-label="Gestionar ingreso"
                    >
                      <SlidersHorizontal className="w-4 h-4 stroke-[2.4]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 
        =========================================================
        PANTALLA EMERGENTE DEL INGRESO (TEMA OSCURO CON ALTO CONTRASTE)
        =========================================================
      */}
      {selectedIncome && (
        <div
          className="fixed inset-0 z-50 bg-[#070B12]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={handleCloseIncomeModal}
        >
          <div
            className="w-full max-w-lg bg-[#0F172A] border-2 border-emerald-500/60 rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(16,185,129,0.2)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0B0F19] px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold block">
                  Gestión de Ingreso
                </span>
                <h3 className="text-base sm:text-lg font-black text-white">
                  {isEditingInModal ? 'Editar Ingreso' : 'Detalle del Ingreso'}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseIncomeModal}
                className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {!isEditingInModal ? (
                <>
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-inner">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-slate-400 block">
                        Descripción del Ingreso
                      </span>
                      <p className="text-base sm:text-lg font-black text-white mt-0.5">
                        {selectedIncome.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Monto en USD
                        </span>
                        <p className="text-xl font-black font-mono text-emerald-400 tabular-nums">
                          +{formatUSD(selectedIncome.amountUSD)} USD
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Al Cambio BCV
                        </span>
                        <p className="text-base font-extrabold font-mono text-white tabular-nums">
                          {formatBs(calcBs(selectedIncome.amountUSD, bcvRate))}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Fecha
                        </span>
                        <p className="font-mono font-bold text-white">
                          {selectedIncome.date}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Categoría
                        </span>
                        <p className="font-bold text-white">
                          {getCategoryById(selectedIncome.categoryId)?.name || 'General'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Estado Actual
                        </span>
                        <p
                          className={`font-extrabold ${
                            selectedIncome.status === 'depositado'
                              ? 'text-emerald-400'
                              : 'text-red-400'
                          }`}
                        >
                          {selectedIncome.status === 'depositado'
                            ? '✓ Depositado en Cuenta'
                            : '⏳ Pendiente por Depositar'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Cuenta / Banco
                        </span>
                        <p className="font-bold text-white">
                          {selectedIncome.bankAccount || 'No especificado'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Acciones del Modal: Depositar, Edición, Eliminar */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleToggleDepositFromModal(selectedIncome)}
                      className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs font-black transition-all cursor-pointer shadow-md ${
                        selectedIncome.status === 'depositado'
                          ? 'bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.4)]'
                      }`}
                    >
                      <Building2 className="w-4 h-4" />
                      <span>
                        {selectedIncome.status === 'depositado'
                          ? 'A Pendiente'
                          : 'Depositar'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsEditingInModal(true)}
                      className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 text-xs font-bold transition-all cursor-pointer shadow-xs"
                    >
                      <Edit2 className="w-4 h-4 text-emerald-400" />
                      <span>Edición</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setItemToDelete(selectedIncome.id);
                      }}
                      className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all cursor-pointer shadow-md"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Eliminar</span>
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
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-semibold text-white focus:outline-none focus:border-emerald-400"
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
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-400"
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
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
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
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-emerald-400"
                      >
                        {incomeCategories.map((c) => (
                          <option key={c.id} value={c.id}>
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
                        onChange={(e) => setEditStatus(e.target.value as 'depositado' | 'pendiente')}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-emerald-400"
                      >
                        <option value="pendiente">Pendiente por Depositar</option>
                        <option value="depositado">Depositado en Cuenta</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">
                      Banco / Método Destino (Opcional)
                    </label>
                    <input
                      type="text"
                      list="income-bank-list"
                      value={editBankAccount}
                      onChange={(e) => setEditBankAccount(e.target.value)}
                      placeholder="Ej. Banesco, Zelle, Pago Móvil"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingInModal(false)}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-slate-300 cursor-pointer border border-slate-700"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-black text-slate-950 shadow-md cursor-pointer"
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
