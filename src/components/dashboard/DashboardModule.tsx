import React, { useState, useEffect, useMemo } from 'react';
import {
  User,
  Users,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  ArrowUp,
  ArrowDown,
  AlertCircle,
  Calendar,
  Search,
  CheckCircle2,
  RefreshCw,
  Clock,
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  ChevronRight,
  Sparkles,
  Layers,
  HandCoins,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { formatUSD, formatBs, calcBs } from '../../services/bcvService.ts';

interface DashboardModuleProps {
  onOpenProfile: () => void;
  onOpenResetModal?: () => void;
  onOpenMenuCompleto?: () => void;
  onOpenReport?: () => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  onOpenProfile,
}) => {
  const {
    data,
    bcvRate,
    refreshBcvRate,
    netAvailableBalanceUSD,
    getCategoryById,
    setActiveModule,
  } = useFinance();

  // Reloj en vivo para el cintillo rotativo
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString('es-VE', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const formattedDate = currentTime.toLocaleDateString('es-VE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Última fecha de ingreso del usuario (registrada y visible bajo datos de usuario)
  const [lastLoginDate] = useState<string>(() => {
    const saved = localStorage.getItem('finanzas_last_login_date');
    if (saved) return saved;
    const current = new Date().toLocaleDateString('es-VE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    localStorage.setItem('finanzas_last_login_date', current);
    return current;
  });

  // Search & filter for recent movements
  const [movementSearch, setMovementSearch] = useState('');
  const [movementFilter, setMovementFilter] = useState<'all' | 'ingreso' | 'egreso' | 'cobro'>('all');

  // Actualizar movimientos históricos state
  const [isRefreshingMovements, setIsRefreshingMovements] = useState(false);
  const [lastMovementsUpdate, setLastMovementsUpdate] = useState<Date>(new Date());
  const [showRefreshBadge, setShowRefreshBadge] = useState(false);

  const handleRefreshMovements = async () => {
    setIsRefreshingMovements(true);
    try {
      await refreshBcvRate();
    } catch {
      // ignore
    }
    setLastMovementsUpdate(new Date());
    setTimeout(() => {
      setIsRefreshingMovements(false);
      setShowRefreshBadge(true);
      setTimeout(() => setShowRefreshBadge(false), 2500);
    }, 600);
  };

  // Totales financieros para los indicadores neomórficos
  const totalIncomeUSD = useMemo(() => {
    return data.incomes
      .filter((i) => i.status === 'depositado')
      .reduce((acc, curr) => acc + curr.amountUSD, 0);
  }, [data.incomes]);

  const totalExpensesUSD = useMemo(() => {
    return data.expenses
      .filter((e) => e.status === 'pagado')
      .reduce((acc, curr) => acc + curr.amountUSD, 0);
  }, [data.expenses]);

  const totalReceivablesUSD = useMemo(() => {
    return data.receivables
      .filter((r) => r.status === 'pendiente')
      .reduce((acc, curr) => acc + curr.amountUSD, 0);
  }, [data.receivables]);

  const totalDebtsUSD = useMemo(() => {
    return data.debts
      .filter((d) => d.status === 'activa')
      .reduce((acc, curr) => {
        const paid = curr.payments.reduce((a, p) => a + p.amountUSD, 0);
        return acc + Math.max(0, curr.totalAmountUSD - paid);
      }, 0);
  }, [data.debts]);

  // Unified recent movements sorted descending
  const recentMovements = [
    ...data.incomes.map((inc) => ({
      id: inc.id,
      title: inc.description,
      type: 'ingreso' as const,
      amountUSD: inc.amountUSD,
      date: inc.date,
      createdAt: inc.createdAt,
      categoryId: inc.categoryId,
      statusText: inc.status === 'pendiente' ? 'Ingreso Por Depositar' : 'Ingreso Depositado',
      isPending: inc.status === 'pendiente',
    })),
    ...data.expenses.map((exp) => ({
      id: exp.id,
      title: exp.description,
      type: 'egreso' as const,
      amountUSD: exp.amountUSD,
      date: exp.date,
      createdAt: exp.createdAt,
      categoryId: exp.categoryId,
      statusText: exp.status === 'pagado' ? 'Egreso Pagado' : 'Egreso Pendiente',
      isPending: exp.status === 'pendiente',
    })),
    ...data.receivables
      .filter((r) => r.status === 'pagado')
      .map((r) => ({
        id: r.id,
        title: `Cobro: ${r.clientName} - ${r.description}`,
        type: 'cobro' as const,
        amountUSD: r.amountUSD,
        date: r.paidAt ? r.paidAt.split('T')[0] : r.date,
        createdAt: r.paidAt || r.createdAt,
        categoryId: 'cobro',
        statusText: 'Cuenta Cobrada',
        isPending: false,
      })),
    ...data.debts.flatMap((d) =>
      d.payments.map((p) => ({
        id: p.id,
        title: `Abono Deuda: ${d.creditor} (${p.note || d.description})`,
        type: 'egreso' as const,
        amountUSD: p.amountUSD,
        date: p.date,
        createdAt: p.date,
        categoryId: 'deuda',
        statusText: 'Pago a Deuda',
        isPending: false,
      }))
    ),
  ]
    .filter((m) => {
      const matchType = movementFilter === 'all' || m.type === movementFilter;
      const matchSearch = m.title.toLowerCase().includes(movementSearch.toLowerCase());
      return matchType && matchSearch;
    })
    .sort((a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime());

  const isNetPositive = netAvailableBalanceUSD >= 0;
  const activeUserName = data.profile.name || 'JOSMAR PUERTA';

  // Peak metric para el gráfico neomórfico de olas
  const peakMetricUSD = useMemo(() => {
    if (netAvailableBalanceUSD > 0) return netAvailableBalanceUSD;
    if (totalIncomeUSD > 0) return totalIncomeUSD;
    return 3306;
  }, [netAvailableBalanceUSD, totalIncomeUSD]);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. CINTILLO ROTATIVO SUPERIOR NEOMÓRFICO */}
      <div className="w-full overflow-hidden rounded-2xl neo-surface py-2 px-1 relative">
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 sm:w-16 bg-gradient-to-r from-[#19202D] to-transparent z-10" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 sm:w-16 bg-gradient-to-l from-[#19202D] to-transparent z-10" />

        <div className="animate-cintillo flex items-center gap-8 px-4">
          {/* Bloque 1 */}
          <div className="flex items-center gap-6 shrink-0">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
              <Clock className="w-3.5 h-3.5 text-[#00F0D1] shrink-0" />
              <span className="font-semibold text-slate-400">Fecha &amp; Hora:</span>
              <span className="font-mono font-bold text-white tabular-nums">{formattedTime}</span>
              <span className="text-slate-500">·</span>
              <span className="capitalize font-medium text-slate-300">{formattedDate}</span>
            </div>

            <span className="text-[#00F0D1] font-bold select-none">•</span>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
              <RefreshCw className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="font-semibold text-slate-400">Tasa Oficial BCV:</span>
              <span className="font-mono font-black text-[#19202D] bg-[#00F0D1] px-2.5 py-0.5 rounded-lg shadow-[0_0_12px_rgba(0,240,209,0.4)] tabular-nums">
                Bs. {bcvRate.toFixed(2)}
              </span>
              <span className="text-slate-400 text-xs">/ USD</span>
            </div>

            <span className="text-red-400 font-bold select-none">•</span>

            <div className="flex items-center gap-2 text-xs text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00F0D1] shrink-0" />
              <span>Finanzas S&amp;S · Inteligencia Neomórfica</span>
            </div>
          </div>

          <span className="text-[#00F0D1] font-bold select-none">•</span>

          {/* Bloque 2 (Duplicado para rotación continua) */}
          <div className="flex items-center gap-6 shrink-0" aria-hidden="true">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
              <Clock className="w-3.5 h-3.5 text-[#00F0D1] shrink-0" />
              <span className="font-semibold text-slate-400">Fecha &amp; Hora:</span>
              <span className="font-mono font-bold text-white tabular-nums">{formattedTime}</span>
              <span className="text-slate-500">·</span>
              <span className="capitalize font-medium text-slate-300">{formattedDate}</span>
            </div>

            <span className="text-[#00F0D1] font-bold select-none">•</span>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
              <RefreshCw className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="font-semibold text-slate-400">Tasa Oficial BCV:</span>
              <span className="font-mono font-black text-[#19202D] bg-[#00F0D1] px-2.5 py-0.5 rounded-lg shadow-[0_0_12px_rgba(0,240,209,0.4)] tabular-nums">
                Bs. {bcvRate.toFixed(2)}
              </span>
              <span className="text-slate-400 text-xs">/ USD</span>
            </div>

            <span className="text-red-400 font-bold select-none">•</span>

            <div className="flex items-center gap-2 text-xs text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00F0D1] shrink-0" />
              <span>Finanzas S&amp;S · Inteligencia Neomórfica</span>
            </div>
          </div>
        </div>
      </div>

      {/* 
        =========================================================
        2. BARRA DE USUARIO NEOMÓRFICA (Inspirada en Pantalla 1 y 2)
        Avatar circular con anillo cian + Saludo + Botones circulares neomórficos
        =========================================================
      */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex items-center gap-3.5 sm:gap-4 neo-surface rounded-3xl py-3 px-4 sm:py-3.5 sm:px-6">
          {/* Avatar circular neomórfico con aro cian */}
          <button
            type="button"
            onClick={onOpenProfile}
            className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full p-0.5 bg-gradient-to-tr from-[#00F0D1] to-[#0099FF] shadow-[0_0_15px_rgba(0,240,209,0.4)] flex items-center justify-center shrink-0 group transition-transform duration-200 hover:scale-105 cursor-pointer"
            title="Ver o modificar foto y perfil de usuario"
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-[#19202D] flex items-center justify-center">
              {data.profile.avatarUrl ? (
                <img
                  src={data.profile.avatarUrl}
                  alt={data.profile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-6 h-6 sm:w-7 sm:h-7 text-[#00F0D1]" />
              )}
            </div>
          </button>

          <div className="min-w-0 text-left">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-xl font-black text-white tracking-tight uppercase truncate">
                HOLA, {activeUserName}
              </h1>
              <button
                type="button"
                onClick={onOpenProfile}
                className="w-7 h-7 rounded-xl neo-circle flex items-center justify-center text-[#00F0D1] hover:text-white cursor-pointer active:scale-95 shrink-0"
                title="Cambiar de perfil de usuario"
                aria-label="Cambiar de perfil"
              >
                <Users className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
              <span className="text-[#00F0D1] font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-[#00F0D1]" />
                Administrador
              </span>
              <span>·</span>
              <span className="font-mono text-[11px] text-slate-400">
                Acceso: {lastLoginDate}
              </span>
            </div>
          </div>
        </div>

        {/* Botones de acción rápida estilo neomórfico circular */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefreshMovements}
            disabled={isRefreshingMovements}
            className="p-3 rounded-2xl neo-circle text-[#00F0D1] hover:text-white cursor-pointer active:scale-95"
            title="Actualizar tasa BCV y movimientos"
            aria-label="Actualizar tasa BCV"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshingMovements ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setActiveModule('calendario')}
            className="p-3 rounded-2xl neo-circle text-[#00F0D1] hover:text-white cursor-pointer active:scale-95"
            title="Ver Calendario"
            aria-label="Ver Calendario"
          >
            <Calendar className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 
        =========================================================
        3. HERO PRINCIPAL: BALANCE NETO + INDICADORES DE FLUJO + OLA FINANCIERA
        (Inspirado directamente en la Pantalla 2 de la imagen de referencia)
        =========================================================
      */}
      <div className="neo-surface rounded-[32px] p-6 sm:p-8 relative overflow-hidden space-y-6">
        {/* Glow sutil en el fondo */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 pointer-events-none rounded-full blur-3xl opacity-10 bg-[#00F0D1]" />

        {/* Monto Principal: $267,345 estilo Neomórfico */}
        <div className="text-center relative z-10 space-y-2">
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-slate-400 block">
            Saldo Neto Disponible
          </span>

          <div className="flex items-baseline justify-center gap-2">
            <span
              className={`text-4xl xs:text-5xl sm:text-6xl md:text-7xl font-black tracking-tight tabular-nums font-mono ${
                isNetPositive ? 'text-white' : 'text-red-400'
              }`}
            >
              {formatUSD(netAvailableBalanceUSD)}
            </span>
            <span className="text-sm sm:text-lg font-bold text-[#00F0D1] font-mono">USD</span>
          </div>

          <div className="pt-1">
            <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full neo-inset text-[#00F0D1] font-mono text-xs sm:text-sm font-bold">
              <span>{formatBs(calcBs(netAvailableBalanceUSD, bcvRate))}</span>
              <span className="text-slate-400 text-[10px]">· @ Bs. {bcvRate.toFixed(2)}</span>
            </span>
          </div>
        </div>

        {/* 
          INDICADORES DE FLUJO CIRCULARES (Exacto a la Pantalla 2 de la imagen)
          ↑ $34,345 (Ingresos) | ↓ $17,345 (Egresos)
        */}
        <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto pt-2 relative z-10">
          {/* Ingresos con botón circular flecha arriba */}
          <div
            onClick={() => setActiveModule('ingresos')}
            className="flex items-center gap-3 p-3 sm:p-4 rounded-2xl neo-inset hover:border-[#00F0D1]/40 cursor-pointer transition-all group"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full neo-circle flex items-center justify-center shrink-0 text-[#00F0D1] group-hover:scale-105 transition-transform shadow-[0_0_12px_rgba(0,240,209,0.3)]">
              <ArrowUp className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-base font-black font-mono text-white truncate tabular-nums">
                +{formatUSD(totalIncomeUSD)}
              </p>
              <p className="text-[10px] sm:text-xs text-slate-400 font-medium">Ingresos Totales</p>
            </div>
          </div>

          {/* Egresos con botón circular flecha abajo */}
          <div
            onClick={() => setActiveModule('egresos')}
            className="flex items-center gap-3 p-3 sm:p-4 rounded-2xl neo-inset hover:border-red-500/40 cursor-pointer transition-all group"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full neo-circle flex items-center justify-center shrink-0 text-red-400 group-hover:scale-105 transition-transform shadow-[0_0_12px_rgba(239,68,68,0.3)]">
              <ArrowDown className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-base font-black font-mono text-white truncate tabular-nums">
                -{formatUSD(totalExpensesUSD)}
              </p>
              <p className="text-[10px] sm:text-xs text-slate-400 font-medium">Egresos Totales</p>
            </div>
          </div>
        </div>

        {/* 
          GRÁFICO DE OLA FINANCIERA (Exacto a la Pantalla 2 de la imagen)
          Montaña de onda fluida en degradado cian con tooltip de pico ($3,306)
          y meses en el eje inferior: Abr, Jun, Ago, Oct, Feb
        */}
        <div className="relative pt-6 max-w-2xl mx-auto">
          {/* Tooltip flotante con el pico financiero ($3,306 / métrica pico) */}
          <div className="absolute top-1 left-2/3 -translate-x-1/2 flex flex-col items-center z-20 pointer-events-none">
            <div className="px-3 py-1 rounded-full neo-surface text-[#00F0D1] text-xs font-mono font-black shadow-[0_0_15px_rgba(0,240,209,0.5)] border border-[#00F0D1]/50">
              ${formatUSD(peakMetricUSD)}
            </div>
            <div className="w-2.5 h-2.5 rounded-full bg-[#00F0D1] shadow-[0_0_10px_rgba(0,240,209,0.9)] mt-1 animate-pulse" />
          </div>

          {/* SVG Wave Canvas */}
          <div className="w-full h-32 sm:h-40 overflow-hidden">
            <svg
              viewBox="0 0 600 160"
              preserveAspectRatio="none"
              className="w-full h-full"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="waveGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00F0D1" stopOpacity="0.45" />
                  <stop offset="50%" stopColor="#00B4D8" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#19202D" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="strokeGradient" x1="0" y1="0" x2="600" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#00F0D1" />
                  <stop offset="65%" stopColor="#00E5BE" />
                  <stop offset="100%" stopColor="#0099FF" />
                </linearGradient>
              </defs>

              {/* Area filled wave */}
              <path
                d="M0 130 C 80 130, 120 70, 180 85 C 240 100, 280 140, 340 110 C 400 80, 410 25, 450 25 C 490 25, 530 115, 600 95 L 600 160 L 0 160 Z"
                fill="url(#waveGradient)"
              />

              {/* Glowing stroke line */}
              <path
                d="M0 130 C 80 130, 120 70, 180 85 C 240 100, 280 140, 340 110 C 400 80, 410 25, 450 25 C 490 25, 530 115, 600 95"
                stroke="url(#strokeGradient)"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Eje de meses con punto activo (Abr, Jun, Ago, Oct, Feb) */}
          <div className="flex items-center justify-between px-2 pt-2 text-xs font-mono text-slate-400">
            <span className="hover:text-white transition-colors cursor-pointer">Ene</span>
            <span className="hover:text-white transition-colors cursor-pointer">Mar</span>
            <span className="hover:text-white transition-colors cursor-pointer">May</span>
            <div className="flex flex-col items-center">
              <span className="text-[#00F0D1] font-bold">Jul</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#00F0D1] mt-0.5 shadow-[0_0_8px_rgba(0,240,209,0.8)]" />
            </div>
            <span className="hover:text-white transition-colors cursor-pointer">Sep</span>
            <span className="hover:text-white transition-colors cursor-pointer">Nov</span>
          </div>
        </div>
      </div>

      {/* 
        =========================================================
        4. TARJETA DIGITAL CIAN LUMINOSA + TASA BCV
        (Inspirada directamente en la Pantalla 3 de la imagen de referencia)
        =========================================================
      */}
      <div className="neo-cyan-card rounded-3xl p-6 sm:p-7 text-[#121824] relative overflow-hidden transition-transform duration-200 hover:scale-[1.01]">
        {/* Shimmer de luz diagonal */}
        <div className="pointer-events-none absolute -top-12 -right-12 w-64 h-64 bg-white/20 rounded-full blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-[#121824]/80">
                Finanzas S&amp;S
              </span>
              <h4 className="text-lg sm:text-xl font-black text-[#121824] tracking-tight">
                BCV Digital Card
              </h4>
            </div>
            <div className="px-3 py-1 rounded-full bg-[#121824] text-[#00F0D1] font-mono text-xs font-black shadow-md flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5" />
              <span>CARD</span>
            </div>
          </div>

          <div className="py-2">
            <p className="font-mono text-lg sm:text-2xl font-black tracking-widest text-[#121824]">
              •••• •••• •••• 2026
            </p>
          </div>

          <div className="flex items-center justify-between text-xs font-bold pt-2 border-t border-[#121824]/15">
            <div>
              <span className="text-[10px] uppercase text-[#121824]/70 block font-medium">
                Titular
              </span>
              <span className="font-black text-sm uppercase">{activeUserName}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase text-[#121824]/70 block font-medium">
                Tasa Oficial BCV
              </span>
              <span className="font-mono font-black text-sm">Bs. {bcvRate.toFixed(2)} / USD</span>
            </div>
          </div>
        </div>
      </div>

      {/* 
        =========================================================
        5. CUADRÍCULA DE 4 TARJETAS NEOMÓRFICAS (Inspirada en Pantalla 1)
        2x2 de tarjetas cuadradas suaves con botones circulares en esquina superior
        =========================================================
      */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* 1. Ingresos */}
        <div
          onClick={() => setActiveModule('ingresos')}
          className="neo-surface rounded-3xl p-4 sm:p-5 flex flex-col justify-between hover:scale-[1.02] transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-full neo-circle text-[#00F0D1] flex items-center justify-center shrink-0 mb-3 shadow-[0_0_12px_rgba(0,240,209,0.3)] group-hover:scale-110 transition-transform">
            <TrendingUp className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Ingresos
            </span>
            <p className="text-base sm:text-lg font-black font-mono text-white mt-0.5 tabular-nums">
              {formatUSD(totalIncomeUSD)}
            </p>
            <span className="text-[10px] text-[#00F0D1] font-semibold flex items-center gap-1 mt-1">
              <span>Registrar</span>
              <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* 2. Egresos */}
        <div
          onClick={() => setActiveModule('egresos')}
          className="neo-surface rounded-3xl p-4 sm:p-5 flex flex-col justify-between hover:scale-[1.02] transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-full neo-circle text-red-400 flex items-center justify-center shrink-0 mb-3 shadow-[0_0_12px_rgba(239,68,68,0.3)] group-hover:scale-110 transition-transform">
            <TrendingDown className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Egresos
            </span>
            <p className="text-base sm:text-lg font-black font-mono text-white mt-0.5 tabular-nums">
              {formatUSD(totalExpensesUSD)}
            </p>
            <span className="text-[10px] text-red-400 font-semibold flex items-center gap-1 mt-1">
              <span>Registrar</span>
              <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* 3. Por Cobrar */}
        <div
          onClick={() => setActiveModule('cobrar')}
          className="neo-surface rounded-3xl p-4 sm:p-5 flex flex-col justify-between hover:scale-[1.02] transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-full neo-circle text-sky-400 flex items-center justify-center shrink-0 mb-3 shadow-[0_0_12px_rgba(56,189,248,0.3)] group-hover:scale-110 transition-transform">
            <HandCoins className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Por Cobrar
            </span>
            <p className="text-base sm:text-lg font-black font-mono text-white mt-0.5 tabular-nums">
              {formatUSD(totalReceivablesUSD)}
            </p>
            <span className="text-[10px] text-sky-400 font-semibold flex items-center gap-1 mt-1">
              <span>Ver Clientes</span>
              <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* 4. Deudas */}
        <div
          onClick={() => setActiveModule('deudas')}
          className="neo-surface rounded-3xl p-4 sm:p-5 flex flex-col justify-between hover:scale-[1.02] transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-full neo-circle text-rose-400 flex items-center justify-center shrink-0 mb-3 shadow-[0_0_12px_rgba(251,113,133,0.3)] group-hover:scale-110 transition-transform">
            <Layers className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Deudas
            </span>
            <p className="text-base sm:text-lg font-black font-mono text-white mt-0.5 tabular-nums">
              {formatUSD(totalDebtsUSD)}
            </p>
            <span className="text-[10px] text-rose-400 font-semibold flex items-center gap-1 mt-1">
              <span>Ver Deudas</span>
              <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>

      {/* 
        =========================================================
        6. ÚLTIMOS MOVIMIENTOS HISTÓRICOS (Inspirado en Pantalla 2)
        Lista neomórfica limpia con botones circulares en cian y montos claros
        =========================================================
      */}
      <div className="neo-surface rounded-3xl p-4 sm:p-7 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-700/50">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#00F0D1]" />
                Últimos Movimientos
              </h3>
              {showRefreshBadge && (
                <span className="text-xs font-bold text-[#00F0D1] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> ¡Actualizado!
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Transacciones ordenadas descendentemente por fecha
            </p>
          </div>

          {/* Controles de filtro y búsqueda neomórficos hundidos */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={movementSearch}
                onChange={(e) => setMovementSearch(e.target.value)}
                placeholder="Buscar operación..."
                className="neo-inset rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none w-32 sm:w-40"
              />
            </div>

            <select
              value={movementFilter}
              onChange={(e) => setMovementFilter(e.target.value as any)}
              className="neo-inset rounded-xl px-3 py-1.5 text-xs text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all">Todos</option>
              <option value="ingreso">Ingresos</option>
              <option value="egreso">Egresos</option>
              <option value="cobro">Cobros</option>
            </select>

            <span className="text-xs text-[#00F0D1] font-mono font-bold px-2.5 py-1 neo-inset rounded-xl tabular-nums">
              {recentMovements.length}
            </span>
          </div>
        </div>

        {recentMovements.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl neo-inset text-[#00F0D1] mx-auto flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-[#00F0D1]" />
            </div>
            <p className="text-sm text-white font-bold">No se encontraron movimientos</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Utiliza el menú o los accesos rápidos para registrar ingresos o egresos.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentMovements.slice(0, 10).map((m) => {
              const category = getCategoryById(m.categoryId);
              const isIncome = m.type === 'ingreso' || m.type === 'cobro';

              return (
                <div
                  key={`${m.type}-${m.id}`}
                  className="p-3 sm:px-4 sm:py-3.5 rounded-2xl neo-inset flex items-center justify-between gap-3 hover:scale-[1.005] transition-all duration-150 group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full neo-circle flex items-center justify-center shrink-0 ${
                        isIncome
                          ? 'text-[#00F0D1] shadow-[0_0_10px_rgba(0,240,209,0.25)]'
                          : 'text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.25)]'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowUp className="w-5 h-5 stroke-[2.5]" />
                      ) : (
                        <ArrowDown className="w-5 h-5 stroke-[2.5]" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-white truncate group-hover:text-[#00F0D1] transition-colors">
                        {m.title}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                        <span className="font-mono tabular-nums">{m.date}</span>
                        <span>·</span>
                        <span className="truncate">
                          {category ? category.name : m.statusText}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm sm:text-base font-black font-mono tabular-nums ${
                        isIncome ? 'text-[#00F0D1]' : 'text-red-400'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatUSD(m.amountUSD)}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400 tabular-nums">
                      {formatBs(calcBs(m.amountUSD, bcvRate))}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
