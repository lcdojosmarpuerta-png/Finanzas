import React from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  Landmark,
  HandCoins,
  Tag,
  User,
  Trash2,
  X,
  ChevronRight,
  ShieldCheck,
  DollarSign,
  FileSpreadsheet,
  Wifi,
  WifiOff,
  FileJson,
  Calendar,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { ActiveModule } from '../../types/finance.ts';
import { formatUSD } from '../../services/bcvService.ts';

interface MenuCompletoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenProfile: () => void;
  onOpenCategories: () => void;
  onOpenResetModal: () => void;
  onOpenReport?: () => void;
}

export const MenuCompletoModal: React.FC<MenuCompletoModalProps> = ({
  isOpen,
  onClose,
  onOpenProfile,
  onOpenCategories,
  onOpenResetModal,
  onOpenReport,
}) => {
  const {
    activeModule,
    setActiveModule,
    data,
    totalIncomeUSD,
    totalExpensesPaidUSD,
    totalDebtsRemainingUSD,
    totalReceivablesPendingUSD,
    netAvailableBalanceUSD,
    effectiveIsOnline,
    setIsOfflineStatusModalOpen,
    setIsBackupModalOpen,
    storageStats,
    profiles,
  } = useFinance();

  if (!isOpen) return null;

  const pendingReceivablesCount = data.receivables.filter((r) => r.status === 'pendiente').length;
  const activeDebtsCount = data.debts.filter((d) => d.status === 'activa').length;

  const modules: {
    id: ActiveModule;
    title: string;
    description: string;
    icon: React.ElementType;
    badge?: number;
    stat?: string;
    color: string;
    bgColor: string;
  }[] = [
    {
      id: 'inicio',
      title: 'Inicio (Dashboard General)',
      description: 'Vista principal, saldo neto, perfil y movimientos',
      icon: LayoutDashboard,
      stat: `Saldo: ${formatUSD(netAvailableBalanceUSD)}`,
      color: 'text-[#00F0D1]',
      bgColor: 'bg-[#00F0D1]/10 border-[#00F0D1]/30',
    },
    {
      id: 'ingresos',
      title: 'Ingresos',
      description: 'Control y registro de ingresos y honorarios',
      icon: TrendingUp,
      stat: `Total: +${formatUSD(totalIncomeUSD)}`,
      color: 'text-[#00F0D1]',
      bgColor: 'bg-[#00F0D1]/10 border-[#00F0D1]/30',
    },
    {
      id: 'egresos',
      title: 'Egresos',
      description: 'Registro de gastos pagados y presupuestos',
      icon: TrendingDown,
      stat: `Total: -${formatUSD(totalExpensesPaidUSD)}`,
      color: 'text-[#FF5B68]',
      bgColor: 'bg-[#FF5B68]/10 border-[#FF5B68]/30',
    },
    {
      id: 'deudas',
      title: 'Control de Deudas',
      description: 'Acreedores, abonos y liquidación total',
      icon: Landmark,
      badge: activeDebtsCount,
      stat: `Resta: ${formatUSD(totalDebtsRemainingUSD)}`,
      color: 'text-[#FF5B68]',
      bgColor: 'bg-[#FF5B68]/10 border-[#FF5B68]/30',
    },
    {
      id: 'cobrar',
      title: 'Cuentas por Cobrar',
      description: 'Clientes deudores y recordatorios por WhatsApp',
      icon: HandCoins,
      badge: pendingReceivablesCount,
      stat: `Pendiente: ${formatUSD(totalReceivablesPendingUSD)}`,
      color: 'text-[#00F0D1]',
      bgColor: 'bg-[#00F0D1]/10 border-[#00F0D1]/30',
    },
    {
      id: 'calendario',
      title: 'Calendario',
      description: 'Control de ingresos y egresos organizados por fecha',
      icon: Calendar,
      color: 'text-[#00F0D1]',
      bgColor: 'bg-[#00F0D1]/10 border-[#00F0D1]/30',
    },
  ];

  const handleSelect = (id: ActiveModule) => {
    setActiveModule(id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog Neomorphic */}
      <div className="relative neo-surface border border-slate-700/80 rounded-2xl sm:rounded-3xl w-full max-w-2xl p-5 sm:p-7 shadow-[10px_10px_35px_rgba(10,13,20,0.95),-8px_-8px_25px_rgba(45,57,80,0.35)] z-10 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#00F0D1] to-[#0099FF] text-[#19202D] font-bold flex items-center justify-center shadow-lg shadow-[#00F0D1]/20">
              <DollarSign className="w-5 h-5 stroke-[2.8]" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
                Menú Completo del Sistema
              </h3>
              <p className="text-xs text-slate-400">
                Acceso directo a todos los módulos y herramientas financieras
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="neo-circle w-9 h-9 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modules Grid */}
        <div className="mt-4 flex-1 overflow-y-auto space-y-2.5 pr-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 px-1">
            Módulos de Gestión
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {modules.map((m) => {
              const Icon = m.icon;
              const isActive = activeModule === m.id;

              return (
                <button
                  key={m.id}
                  onClick={() => handleSelect(m.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all duration-200 flex items-start justify-between gap-3 group relative overflow-hidden cursor-pointer ${
                    isActive
                      ? 'neo-surface border-[#00F0D1] ring-1 ring-[#00F0D1]/40 shadow-[0_4px_20px_rgba(0,240,209,0.2)]'
                      : 'neo-surface border-slate-700/60 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${m.bgColor} ${m.color}`}
                    >
                      <Icon className="w-4 h-4 stroke-[2.2]" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white truncate">
                          {m.title}
                        </span>
                        {isActive && (
                          <span className="text-[9px] font-mono font-black text-[#19202D] bg-[#00F0D1] px-1.5 py-0.2 rounded shadow-sm">
                            ACTIVO
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                        {m.description}
                      </p>
                      {m.stat && (
                        <p className="text-[10px] font-mono text-slate-300 font-semibold mt-1">
                          {m.stat}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0 pt-0.5">
                    {m.badge !== undefined && m.badge > 0 && (
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-red-500/20 text-[#FF5B68] border border-red-500/30">
                        {m.badge}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-[#00F0D1] transition-colors" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Tools & Global Controls */}
          <div className="pt-4 mt-2 border-t border-slate-800">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 px-1">
              Herramientas del Sistema
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenCategories();
                }}
                className="neo-surface flex items-center gap-2.5 p-3 rounded-2xl border border-slate-700/60 hover:border-[#00F0D1]/40 transition-colors text-left cursor-pointer"
              >
                <Tag className="w-4 h-4 text-[#00F0D1]" />
                <div>
                  <span className="text-xs font-semibold text-white block">Categorías</span>
                  <span className="text-[10px] text-slate-400">Crear y personalizar</span>
                </div>
              </button>

              <button
                onClick={() => {
                  onClose();
                  onOpenProfile();
                }}
                className="neo-surface flex items-center gap-2.5 p-3 rounded-2xl border border-slate-700/60 hover:border-[#00F0D1]/40 transition-colors text-left cursor-pointer"
              >
                <User className="w-4 h-4 text-[#00F0D1]" />
                <div>
                  <span className="text-xs font-semibold text-white block">Perfiles ({profiles.length})</span>
                  <span className="text-[10px] text-slate-400">Gestionar y cambiar</span>
                </div>
              </button>

              {onOpenReport && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenReport();
                  }}
                  className="neo-surface flex items-center gap-2.5 p-3 rounded-2xl border border-slate-700/60 hover:border-[#00F0D1]/40 transition-colors text-left cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#00F0D1]" />
                  <div>
                    <span className="text-xs font-semibold text-[#00F0D1] block">Reporte Excel</span>
                    <span className="text-[10px] text-slate-400">Exportar &amp; WhatsApp</span>
                  </div>
                </button>
              )}

              <button
                onClick={() => {
                  onClose();
                  setIsOfflineStatusModalOpen(true);
                }}
                className={`neo-surface flex items-center gap-2.5 p-3 rounded-2xl border transition-colors text-left cursor-pointer ${
                  effectiveIsOnline
                    ? 'border-slate-700/60 hover:border-[#00F0D1]/40'
                    : 'border-red-500/40 bg-red-950/20'
                }`}
              >
                {effectiveIsOnline ? (
                  <Wifi className="w-4 h-4 text-[#00F0D1]" />
                ) : (
                  <WifiOff className="w-4 h-4 text-red-400 animate-pulse" />
                )}
                <div>
                  <span className="text-xs font-semibold text-white block flex items-center gap-1.5">
                    <span>Memoria &amp; Red</span>
                    {!effectiveIsOnline && (
                      <span className="text-[9px] bg-red-500/20 text-red-300 px-1 py-0.2 rounded font-bold">
                        Offline
                      </span>
                    )}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {storageStats.totalRecords} registros locales
                  </span>
                </div>
              </button>

              <button
                onClick={() => {
                  onClose();
                  setIsBackupModalOpen(true);
                }}
                className="neo-surface flex items-center gap-2.5 p-3 rounded-2xl border border-slate-700/60 hover:border-[#00F0D1]/40 transition-colors text-left cursor-pointer"
              >
                <FileJson className="w-4 h-4 text-[#00F0D1]" />
                <div>
                  <span className="text-xs font-semibold text-[#00F0D1] block">Copia de Seguridad</span>
                  <span className="text-[10px] text-slate-400">Exportar &amp; Restaurar</span>
                </div>
              </button>

              <button
                onClick={() => {
                  onClose();
                  onOpenResetModal();
                }}
                className="neo-surface flex items-center gap-2.5 p-3 rounded-2xl border border-red-500/40 hover:bg-red-950/30 transition-colors text-left cursor-pointer"
              >
                <Trash2 className="w-4 h-4 text-[#FF5B68]" />
                <div>
                  <span className="text-xs font-semibold text-[#FF5B68] block">Reiniciar Todo</span>
                  <span className="text-[10px] text-slate-400">Limpiar registros</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#00F0D1]" />
            Finanzas S&amp;S · Inteligencia Financiera
          </span>
          <button
            onClick={onClose}
            className="neo-surface px-4 py-1.5 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer border border-slate-700 hover:border-slate-500"
          >
            Cerrar Menú
          </button>
        </div>
      </div>
    </div>
  );
};
