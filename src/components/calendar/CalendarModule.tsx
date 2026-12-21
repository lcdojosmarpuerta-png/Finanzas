import React, { useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Wallet,
  X,
  Filter,
  ExternalLink,
  CalendarDays,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { IncomeItem, ExpenseItem } from '../../types/finance.ts';
import { formatUSD, formatBs, calcBs } from '../../services/bcvService.ts';

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const WEEKDAY_NAMES_ES = [
  'Lun',
  'Mar',
  'Mié',
  'Jue',
  'Vie',
  'Sáb',
  'Dom',
];

interface DayTransactions {
  incomes: IncomeItem[];
  expenses: ExpenseItem[];
  totalIncomeUSD: number;
  totalExpenseUSD: number;
}

export const CalendarModule: React.FC = () => {
  const { data, bcvRate, setActiveModule, getCategoryById } = useFinance();

  const today = useMemo(() => new Date(), []);
  const todayStr = useMemo(() => {
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, [today]);

  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayStr);
  const [filterType, setFilterType] = useState<'all' | 'incomes' | 'expenses'>('all');
  const [dayDetailsModalDate, setDayDetailsModalDate] = useState<string | null>(null);
  const [selectedDetailItem, setSelectedDetailItem] = useState<{
    type: 'income' | 'expense';
    item: IncomeItem | ExpenseItem;
  } | null>(null);

  const currentYear = currentMonthDate.getFullYear();
  const currentMonth = currentMonthDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleGoToToday = () => {
    const now = new Date();
    setCurrentMonthDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDateStr(todayStr);
  };

  const transactionsByDate = useMemo(() => {
    const map = new Map<string, DayTransactions>();

    const getEntry = (dateKey: string): DayTransactions => {
      let entry = map.get(dateKey);
      if (!entry) {
        entry = {
          incomes: [],
          expenses: [],
          totalIncomeUSD: 0,
          totalExpenseUSD: 0,
        };
        map.set(dateKey, entry);
      }
      return entry;
    };

    data.incomes.forEach((inc) => {
      const dateKey = inc.date ? inc.date.split('T')[0] : '';
      if (dateKey) {
        const entry = getEntry(dateKey);
        entry.incomes.push(inc);
        entry.totalIncomeUSD += inc.amountUSD || 0;
      }
    });

    data.expenses.forEach((exp) => {
      const dateKey = exp.date ? exp.date.split('T')[0] : '';
      if (dateKey) {
        const entry = getEntry(dateKey);
        entry.expenses.push(exp);
        entry.totalExpenseUSD += exp.amountUSD || 0;
      }
    });

    return map;
  }, [data.incomes, data.expenses]);

  const monthStats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;
    const activeDaysSet = new Set<string>();

    const currentMonthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;

    transactionsByDate.forEach((dayData, dateKey) => {
      if (dateKey.startsWith(currentMonthPrefix)) {
        totalIncome += dayData.totalIncomeUSD;
        totalExpense += dayData.totalExpenseUSD;
        incomeCount += dayData.incomes.length;
        expenseCount += dayData.expenses.length;
        if (dayData.incomes.length > 0 || dayData.expenses.length > 0) {
          activeDaysSet.add(dateKey);
        }
      }
    });

    const netUSD = totalIncome - totalExpense;

    return {
      totalIncome,
      totalExpense,
      incomeCount,
      expenseCount,
      netUSD,
      activeDaysCount: activeDaysSet.size,
    };
  }, [transactionsByDate, currentYear, currentMonth]);

  const calendarGrid = useMemo(() => {
    const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayIndex = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7;
    const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();

    const days: {
      dateStr: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      data?: DayTransactions;
    }[] = [];

    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      const prevDate = new Date(currentYear, currentMonth - 1, dayNum);
      const y = prevDate.getFullYear();
      const m = String(prevDate.getMonth() + 1).padStart(2, '0');
      const d = String(dayNum).padStart(2, '0');
      const dateStr = `${y}-${m}-${d}`;
      days.push({
        dateStr,
        dayNumber: dayNum,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        data: transactionsByDate.get(dateStr),
      });
    }

    for (let d = 1; d <= totalDaysInMonth; d++) {
      const m = String(currentMonth + 1).padStart(2, '0');
      const dayStr = String(d).padStart(2, '0');
      const dateStr = `${currentYear}-${m}-${dayStr}`;
      days.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
        data: transactionsByDate.get(dateStr),
      });
    }

    const totalSlots = Math.ceil(days.length / 7) * 7;
    const remainingSlots = totalSlots - days.length;
    for (let d = 1; d <= remainingSlots; d++) {
      const nextDate = new Date(currentYear, currentMonth + 1, d);
      const y = nextDate.getFullYear();
      const m = String(nextDate.getMonth() + 1).padStart(2, '0');
      const dayStr = String(d).padStart(2, '0');
      const dateStr = `${y}-${m}-${dayStr}`;
      days.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        data: transactionsByDate.get(dateStr),
      });
    }

    return days;
  }, [currentYear, currentMonth, todayStr, transactionsByDate]);

  const handleDayClick = (dateStr: string, dayData?: DayTransactions) => {
    setSelectedDateStr(dateStr);
    if (dayData && (dayData.incomes.length > 0 || dayData.expenses.length > 0)) {
      setDayDetailsModalDate(dateStr);
    }
  };

  const modalDayTransactions = useMemo(() => {
    if (!dayDetailsModalDate) return null;
    return (
      transactionsByDate.get(dayDetailsModalDate) || {
        incomes: [],
        expenses: [],
        totalIncomeUSD: 0,
        totalExpenseUSD: 0,
      }
    );
  }, [transactionsByDate, dayDetailsModalDate]);

  const formattedModalDate = useMemo(() => {
    if (!dayDetailsModalDate) return '';
    const [y, m, d] = dayDetailsModalDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d, 12, 0, 0);
    return dateObj.toLocaleDateString('es-VE', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }, [dayDetailsModalDate]);

  return (
    <div className="space-y-5">
      {/* 1. CALENDARIO */}
      <div className="neo-surface rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-[#143A2A]/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#143A2A] text-[#E6B84C] flex items-center justify-center shrink-0 shadow-sm">
              <CalendarDays className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1A241E] tracking-tight leading-tight">
                Calendario Financiero
              </h2>
              <span className="text-xs text-[#5C6760]">
                Consulta tus movimientos por fecha
              </span>
            </div>
          </div>

          {/* Selector de Mes & Botón "Hoy" */}
          <div className="flex items-center gap-2 self-start md:self-center flex-wrap">
            <div className="flex items-center neo-inset rounded-2xl p-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="w-9 h-9 rounded-xl bg-white hover:bg-[#143A2A] text-[#1A241E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Mes anterior"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="px-3 sm:px-4 py-1 text-center min-w-[140px] sm:min-w-[160px]">
                <span className="font-display text-sm sm:text-base font-bold text-[#1A241E] capitalize block leading-tight">
                  {MONTH_NAMES_ES[currentMonth]} {currentYear}
                </span>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                className="w-9 h-9 rounded-xl bg-white hover:bg-[#143A2A] text-[#1A241E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Mes siguiente"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleGoToToday}
              className="px-3.5 py-2.5 rounded-xl bg-[#E6B84C] hover:bg-[#CFA034] text-[#1A241E] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 shadow-xs whitespace-nowrap"
              title="Ir al día de hoy"
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Hoy</span>
            </button>
          </div>
        </div>

        {/* Filtro de Visualización */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-[#5C6760] font-semibold mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-[#5C6760]" />
              Mostrar:
            </span>
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filterType === 'all'
                  ? 'bg-[#143A2A] text-white shadow-xs'
                  : 'neo-inset text-[#5C6760] hover:text-[#1A241E]'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setFilterType('incomes')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                filterType === 'incomes'
                  ? 'bg-[#1E5C3E] text-white shadow-xs'
                  : 'neo-inset text-[#5C6760] hover:text-[#1A241E]'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Solo Ingresos
            </button>
            <button
              type="button"
              onClick={() => setFilterType('expenses')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                filterType === 'expenses'
                  ? 'bg-[#B52328] text-white shadow-xs'
                  : 'neo-inset text-[#5C6760] hover:text-[#1A241E]'
              }`}
            >
              <TrendingDown className="w-3.5 h-3.5" />
              Solo Egresos
            </button>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-[#5C6760] flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-md bg-[#1E5C3E] inline-block" />
              <span>Ingresos</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-md bg-[#B52328] inline-block" />
              <span>Egresos</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-md bg-[#E6B84C] inline-block" />
              <span>Hoy</span>
            </div>
          </div>
        </div>

        {/* Cabecera de Días de la Semana */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center pt-2">
          {WEEKDAY_NAMES_ES.map((dayName) => (
            <div
              key={dayName}
              className="py-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider rounded-xl bg-[#143A2A] text-white"
            >
              {dayName}
            </div>
          ))}
        </div>

        {/* Cuadrícula de Días */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {calendarGrid.map((dayObj) => {
            const { dateStr, dayNumber, isCurrentMonth, isToday, data: dayData } = dayObj;

            const isSelected = dateStr === selectedDateStr;
            const hasIncomes = !!(dayData && dayData.incomes.length > 0);
            const hasExpenses = !!(dayData && dayData.expenses.length > 0);

            const showIncomes =
              hasIncomes && (filterType === 'all' || filterType === 'incomes');
            const showExpenses =
              hasExpenses && (filterType === 'all' || filterType === 'expenses');

            const hasActiveMovements = showIncomes || showExpenses;

            return (
              <div
                key={dateStr}
                onClick={() => handleDayClick(dateStr, dayData)}
                className={`min-h-[84px] sm:min-h-[112px] p-1.5 sm:p-2 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between relative group select-none ${
                  isSelected
                    ? 'border-[#143A2A] bg-[#F4F1EA] ring-2 ring-[#143A2A]/35 z-10'
                    : isCurrentMonth
                    ? 'border-[#143A2A]/10 bg-white hover:border-[#143A2A]/40'
                    : 'border-[#143A2A]/5 bg-[#F4F1EA]/55 opacity-45 hover:opacity-80'
                } ${isToday && !isSelected ? 'ring-2 ring-[#E6B84C]' : ''}`}
              >
                {/* Cabecera del día */}
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-xs sm:text-sm font-bold font-mono rounded-lg px-1.5 py-0.5 leading-none ${
                      isToday
                        ? 'bg-[#E6B84C] text-[#1A241E] shadow-xs'
                        : isSelected
                        ? 'bg-[#143A2A] text-white'
                        : isCurrentMonth
                        ? 'text-[#1A241E]'
                        : 'text-[#5C6760]'
                    }`}
                  >
                    {dayNumber}
                  </span>

                  {isToday && (
                    <span className="hidden sm:inline-block text-[9px] font-bold text-[#9E7416] uppercase font-mono">
                      Hoy
                    </span>
                  )}
                </div>

                {/* Indicadores de Movimientos */}
                <div className="space-y-1 my-1">
                  {showIncomes && (
                    <div
                      className="flex items-center justify-between gap-1 px-1.5 py-0.5 rounded-lg bg-[#1E5C3E]/12 border border-[#1E5C3E]/25 text-[#1E5C3E] text-[10px] sm:text-[11px] font-bold font-mono tracking-tight truncate"
                      title={`${dayData?.incomes.length} ingreso(s): +${formatUSD(
                        dayData?.totalIncomeUSD || 0
                      )}`}
                    >
                      <div className="flex items-center gap-0.5 shrink-0">
                        <TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                      </div>
                      <span className="truncate">
                        +${(dayData?.totalIncomeUSD || 0).toFixed(0)}
                      </span>
                    </div>
                  )}

                  {showExpenses && (
                    <div
                      className="flex items-center justify-between gap-1 px-1.5 py-0.5 rounded-lg bg-[#B52328]/12 border border-[#B52328]/25 text-[#B52328] text-[10px] sm:text-[11px] font-bold font-mono tracking-tight truncate"
                      title={`${dayData?.expenses.length} egreso(s): -${formatUSD(
                        dayData?.totalExpenseUSD || 0
                      )}`}
                    >
                      <div className="flex items-center gap-0.5 shrink-0">
                        <TrendingDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                      </div>
                      <span className="truncate">
                        -${(dayData?.totalExpenseUSD || 0).toFixed(0)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Pie de Celda */}
                <div className="flex items-center justify-between text-[9px] text-[#5C6760]">
                  {hasActiveMovements ? (
                    <div className="flex items-center gap-1 w-full justify-between">
                      <span className="text-[9px] font-mono truncate">
                        {(dayData?.incomes.length || 0) + (dayData?.expenses.length || 0)} ops
                      </span>
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#143A2A]" />
                      )}
                    </div>
                  ) : (
                    <span className="text-[#5C6760]/45 text-[10px] leading-none">·</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. VISOR MENSUAL INTERACTIVO */}
      <div className="neo-surface rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#143A2A]/10">
          <div className="w-9 h-9 rounded-xl bg-[#143A2A] text-[#E6B84C] flex items-center justify-center font-bold">
            <Wallet className="w-5 h-5" />
          </div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#1A241E] tracking-tight">
            Visor Mensual Interactivo
          </h3>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* 1. Ingresos del Mes */}
          <div className="neo-inset rounded-2xl p-3.5 sm:p-4 relative overflow-hidden">
            <div className="h-1 w-full bg-[#1E5C3E] absolute top-0 left-0 right-0" />
            <div className="flex items-center justify-between text-[11px] text-[#5C6760] mb-1 pt-0.5">
              <span className="font-bold uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-[#1E5C3E]" />
                Ingresos
              </span>
              <span className="text-[10px] font-mono text-[#1E5C3E] font-bold">
                {monthStats.incomeCount} ops
              </span>
            </div>
            <div className="font-display text-lg sm:text-2xl font-bold text-[#1E5C3E] tabular-nums">
              +{formatUSD(monthStats.totalIncome)}
            </div>
            <div className="text-[10px] sm:text-xs text-[#5C6760] font-mono mt-0.5">
              {formatBs(calcBs(monthStats.totalIncome, bcvRate))}
            </div>
          </div>

          {/* 2. Egresos del Mes */}
          <div className="neo-inset rounded-2xl p-3.5 sm:p-4 relative overflow-hidden">
            <div className="h-1 w-full bg-[#B52328] absolute top-0 left-0 right-0" />
            <div className="flex items-center justify-between text-[11px] text-[#5C6760] mb-1 pt-0.5">
              <span className="font-bold uppercase tracking-wider flex items-center gap-1.5">
                <TrendingDown className="w-3.5 h-3.5 text-[#B52328]" />
                Egresos
              </span>
              <span className="text-[10px] font-mono text-[#B52328] font-bold">
                {monthStats.expenseCount} ops
              </span>
            </div>
            <div className="font-display text-lg sm:text-2xl font-bold text-[#B52328] tabular-nums">
              -{formatUSD(monthStats.totalExpense)}
            </div>
            <div className="text-[10px] sm:text-xs text-[#5C6760] font-mono mt-0.5">
              {formatBs(calcBs(monthStats.totalExpense, bcvRate))}
            </div>
          </div>

          {/* 3. Balance Neto del Mes */}
          <div className="neo-inset rounded-2xl p-3.5 sm:p-4 relative overflow-hidden">
            <div className="h-1 w-full bg-[#143A2A] absolute top-0 left-0 right-0" />
            <div className="flex items-center justify-between text-[11px] text-[#5C6760] mb-1 pt-0.5">
              <span className="font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-[#143A2A]" />
                Balance Neto
              </span>
              <span
                className={`text-[10px] font-bold ${
                  monthStats.netUSD >= 0 ? 'text-[#1E5C3E]' : 'text-[#B52328]'
                }`}
              >
                {monthStats.netUSD >= 0 ? 'Superávit' : 'Déficit'}
              </span>
            </div>
            <div
              className={`font-display text-lg sm:text-2xl font-bold tabular-nums ${
                monthStats.netUSD >= 0 ? 'text-[#1A241E]' : 'text-[#B52328]'
              }`}
            >
              {formatUSD(monthStats.netUSD)}
            </div>
            <div className="text-[10px] sm:text-xs text-[#5C6760] font-mono mt-0.5">
              {formatBs(calcBs(monthStats.netUSD, bcvRate))}
            </div>
          </div>

          {/* 4. Tasa BCV & Días Activos */}
          <div className="neo-inset rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between relative overflow-hidden">
            <div className="h-1 w-full bg-[#E6B84C] absolute top-0 left-0 right-0" />
            <div className="flex items-center justify-between text-[11px] text-[#5C6760] pt-0.5">
              <span className="font-bold uppercase tracking-wider">Tasa Oficial BCV</span>
              <span className="text-[10px] font-mono text-[#9E7416] font-bold">USD</span>
            </div>
            <div className="font-display text-base sm:text-xl font-bold text-[#1A241E] tabular-nums mt-1">
              Bs. {bcvRate.toFixed(2)}
            </div>
            <div className="text-[10px] sm:text-[11px] text-[#5C6760] mt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#E6B84C] shrink-0" />
              <span>{monthStats.activeDaysCount} días activos</span>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL EMERGENTE AL HACER CLIC EN UN DÍA CON MOVIMIENTOS */}
      {dayDetailsModalDate && modalDayTransactions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            className="fixed inset-0 bg-[#1A241E]/65 backdrop-blur-xs transition-opacity"
            onClick={() => setDayDetailsModalDate(null)}
          />

          <div className="relative bg-white border border-[#143A2A]/15 rounded-3xl w-full max-w-xl shadow-2xl z-10 max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between">
              <h4 className="font-display text-base sm:text-lg font-bold text-white capitalize">
                {formattedModalDate}
              </h4>

              <button
                type="button"
                onClick={() => setDayDetailsModalDate(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4 flex-1 overflow-y-auto flex flex-col">
              {/* Resumen del Día */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#1E5C3E]/10 border border-[#1E5C3E]/25 text-[#1A241E]">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#5C6760] block">
                    Ingresos ({modalDayTransactions.incomes.length})
                  </span>
                  <span className="text-base sm:text-lg font-bold font-mono text-[#1E5C3E] tabular-nums">
                    +{formatUSD(modalDayTransactions.totalIncomeUSD)}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#B52328]/10 border border-[#B52328]/25 text-[#1A241E]">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#5C6760] block">
                    Egresos ({modalDayTransactions.expenses.length})
                  </span>
                  <span className="text-base sm:text-lg font-bold font-mono text-[#B52328] tabular-nums">
                    -{formatUSD(modalDayTransactions.totalExpenseUSD)}
                  </span>
                </div>
              </div>

              {/* Listado de Transacciones */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {modalDayTransactions.incomes.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#5C6760] uppercase tracking-wider block">
                      Ingresos
                    </span>
                    {modalDayTransactions.incomes.map((inc) => {
                      const cat = getCategoryById(inc.categoryId);
                      return (
                        <div
                          key={inc.id}
                          onClick={() =>
                            setSelectedDetailItem({ type: 'income', item: inc })
                          }
                          className="p-3 rounded-xl neo-inset hover:border-[#1E5C3E] transition-all cursor-pointer flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1E5C3E]/15 text-[#1E5C3E] flex items-center justify-center shrink-0">
                              <TrendingUp className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-[#1A241E] truncate">
                                {inc.description}
                              </p>
                              <span className="text-[10px] text-[#5C6760]">
                                {cat?.name || 'General'} · {inc.status}
                              </span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-sm font-bold text-[#1E5C3E] font-mono tabular-nums">
                              +{formatUSD(inc.amountUSD)}
                            </div>
                            <div className="text-[10px] text-[#5C6760] font-mono tabular-nums">
                              {formatBs(calcBs(inc.amountUSD, bcvRate))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {modalDayTransactions.expenses.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#5C6760] uppercase tracking-wider block">
                      Egresos
                    </span>
                    {modalDayTransactions.expenses.map((exp) => {
                      const cat = getCategoryById(exp.categoryId);
                      return (
                        <div
                          key={exp.id}
                          onClick={() =>
                            setSelectedDetailItem({ type: 'expense', item: exp })
                          }
                          className="p-3 rounded-xl neo-inset hover:border-[#B52328] transition-all cursor-pointer flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#B52328]/15 text-[#B52328] flex items-center justify-center shrink-0">
                              <TrendingDown className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-[#1A241E] truncate">
                                {exp.description}
                              </p>
                              <span className="text-[10px] text-[#5C6760]">
                                {cat?.name || 'General'} · {exp.status}
                              </span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-sm font-bold text-[#B52328] font-mono tabular-nums">
                              -{formatUSD(exp.amountUSD)}
                            </div>
                            <div className="text-[10px] text-[#5C6760] font-mono tabular-nums">
                              {formatBs(calcBs(exp.amountUSD, bcvRate))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-[#143A2A]/10 flex justify-end">
                <button
                  type="button"
                  onClick={() => setDayDetailsModalDate(null)}
                  className="px-4 py-2 rounded-xl bg-[#143A2A] hover:bg-[#0E291D] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE FICHA ESPECÍFICA DE TRANSACCIÓN */}
      {selectedDetailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            className="fixed inset-0 bg-[#1A241E]/65 backdrop-blur-xs transition-opacity"
            onClick={() => setSelectedDetailItem(null)}
          />

          <div className="relative bg-white border border-[#143A2A]/15 rounded-3xl w-full max-w-lg shadow-2xl z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 ${
                    selectedDetailItem.type === 'income' ? 'bg-[#1E5C3E]' : 'bg-[#B52328]'
                  }`}
                >
                  {selectedDetailItem.type === 'income' ? (
                    <TrendingUp className="w-5 h-5" />
                  ) : (
                    <TrendingDown className="w-5 h-5" />
                  )}
                </div>
                <h4 className="font-display text-base sm:text-lg font-bold text-white leading-tight truncate">
                  {selectedDetailItem.item.description}
                </h4>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDetailItem(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
                title="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="neo-inset rounded-2xl p-4 text-center">
                <div
                  className={`font-display text-2xl sm:text-4xl font-extrabold tracking-tight tabular-nums ${
                    selectedDetailItem.type === 'income' ? 'text-[#1E5C3E]' : 'text-[#B52328]'
                  }`}
                >
                  {selectedDetailItem.type === 'income' ? '+' : '-'}
                  {formatUSD(selectedDetailItem.item.amountUSD)}
                </div>
                <p className="text-xs sm:text-sm font-mono text-[#5C6760] font-bold mt-1">
                  {formatBs(calcBs(selectedDetailItem.item.amountUSD, bcvRate))}
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl neo-inset">
                  <span className="text-[#5C6760] font-medium">Fecha:</span>
                  <span className="text-[#1A241E] font-mono font-bold">
                    {selectedDetailItem.item.date}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl neo-inset">
                  <span className="text-[#5C6760] font-medium">Categoría:</span>
                  <span className="text-[#1A241E] font-bold">
                    {getCategoryById(selectedDetailItem.item.categoryId)?.name || 'General'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl neo-inset">
                  <span className="text-[#5C6760] font-medium">Estado:</span>
                  <span className="font-bold uppercase text-[11px] text-[#143A2A]">
                    {selectedDetailItem.item.status}
                  </span>
                </div>

                {'bankAccount' in selectedDetailItem.item && selectedDetailItem.item.bankAccount && (
                  <div className="flex items-center justify-between p-2.5 rounded-xl neo-inset">
                    <span className="text-[#5C6760] font-medium">Cuenta / Banco:</span>
                    <span className="text-[#1A241E] font-mono font-semibold">
                      {selectedDetailItem.item.bankAccount}
                    </span>
                  </div>
                )}

                {'dueDate' in selectedDetailItem.item && selectedDetailItem.item.dueDate && (
                  <div className="flex items-center justify-between p-2.5 rounded-xl neo-inset">
                    <span className="text-[#5C6760] font-medium">Vencimiento:</span>
                    <span className="text-[#B52328] font-mono font-bold">
                      {selectedDetailItem.item.dueDate}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedDetailItem.type === 'income' ? 'ingresos' : 'egresos';
                    setSelectedDetailItem(null);
                    setDayDetailsModalDate(null);
                    setActiveModule(target);
                  }}
                  className={`px-4 py-2 rounded-xl text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedDetailItem.type === 'income'
                      ? 'bg-[#1E5C3E] hover:bg-[#15452E]'
                      : 'bg-[#B52328] hover:bg-[#8E1A1E]'
                  }`}
                >
                  <span>Administrar en {selectedDetailItem.type === 'income' ? 'Ingresos' : 'Egresos'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDetailItem(null)}
                  className="px-4 py-2 rounded-xl neo-circle text-[#5C6760] hover:text-[#1A241E] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
