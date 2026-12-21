import React from 'react';
import {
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
      id: 'ingresos',
      title: 'Ingresos',
      description: 'Control y registro de ingresos y honorarios',
      icon: TrendingUp,
      stat: `Total: +${formatUSD(totalIncomeUSD)}`,
      color: 'text-[#1E5C3E]',
      bgColor: 'bg-[#1E5C3E]/12 border-[#1E5C3E]/25',
    },
    {
      id: 'egresos',
      title: 'Egresos',
      description: 'Registro de gastos agrupados por categorías',
      icon: TrendingDown,
      stat: `Total: -${formatUSD(totalExpensesPaidUSD)}`,
      color: 'text-[#B52328]',
      bgColor: 'bg-[#B52328]/12 border-[#B52328]/25',
    },
    {
      id: 'deudas',
      title: 'Control de Deudas',
      description: 'Acreedores, abonos y liquidación total',
      icon: Landmark,
      badge: activeDebtsCount,
      stat: `Resta: ${formatUSD(totalDebtsRemainingUSD)}`,
      color: 'text-[#9E7416]',
      bgColor: 'bg-[#E6B84C]/25 border-[#E6B84C]/50',
    },
    {
      id: 'cobrar',
      title: 'Cuentas por Cobrar',
      description: 'Clientes deudores y recordatorios por WhatsApp',
      icon: HandCoins,
      badge: pendingReceivablesCount,
      stat: `Pendiente: ${formatUSD(totalReceivablesPendingUSD)}`,
      color: 'text-[#1E5C3E]',
      bgColor: 'bg-[#1E5C3E]/12 border-[#1E5C3E]/25',
    },
    {
      id: 'calendario',
      title: 'Calendario',
      description: 'Control de ingresos y egresos organizados por fecha',
      icon: Calendar,
      color: 'text-[#143A2A]',
      bgColor: 'bg-[#143A2A]/12 border-[#143A2A]/25',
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
        className="fixed inset-0 bg-[#1A241E]/65 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative bg-white border border-[#143A2A]/15 rounded-3xl w-full max-w-2xl shadow-2xl z-10 max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header Fig #143A2A */}
        <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E6B84C] text-[#1A241E] font-bold flex items-center justify-center shadow-xs">
              <DollarSign className="w-5 h-5 stroke-[2.6]" />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
                Menú Completo del Sistema
              </h3>
              <p className="text-xs text-white/75">
                Acceso directo a todos los módulos y herramientas financieras
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modules Grid */}
        <div className="p-5 sm:p-6 flex-1 overflow-y-auto space-y-4">
          <div>
            <span className="text-[11px] font-bold text-[#5C6760] uppercase tracking-wider block mb-2.5 px-1">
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
                    className={`p-3.5 rounded-2xl border text-left transition-all duration-200 flex items-start justify-between gap-3 group cursor-pointer ${
                      isActive
                        ? 'bg-[#F4F1EA] border-[#143A2A] ring-1 ring-[#143A2A]/30'
                        : 'bg-white border-[#143A2A]/12 hover:border-[#143A2A]/45'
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
                          <span className="font-display text-xs sm:text-sm font-bold text-[#1A241E] truncate">
                            {m.title}
                          </span>
                          {isActive && (
                            <span className="text-[9px] font-mono font-bold text-white bg-[#143A2A] px-1.5 py-0.5 rounded">
                              ACTIVO
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#5C6760] mt-0.5 line-clamp-1">
                          {m.description}
                        </p>
                        {m.stat && (
                          <p className="text-[10px] font-mono text-[#1A241E] font-semibold mt-1">
                            {m.stat}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0 pt-0.5">
                      {m.badge !== undefined && m.badge > 0 && (
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#B52328] text-white">
                          {m.badge}
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#5C6760] group-hover:text-[#143A2A] transition-colors" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tools & Global Controls */}
          <div className="pt-4 border-t border-[#143A2A]/10">
            <span className="text-[11px] font-bold text-[#5C6760] uppercase tracking-wider block mb-2.5 px-1">
              Herramientas del Sistema
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenCategories();
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl neo-inset hover:border-[#143A2A]/40 transition-colors text-left cursor-pointer"
              >
                <Tag className="w-4 h-4 text-[#143A2A]" />
                <div>
                  <span className="text-xs font-bold text-[#1A241E] block">Categorías</span>
                  <span className="text-[10px] text-[#5C6760]">Crear y personalizar</span>
                </div>
              </button>

              <button
                onClick={() => {
                  onClose();
                  onOpenProfile();
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl neo-inset hover:border-[#143A2A]/40 transition-colors text-left cursor-pointer"
              >
                <User className="w-4 h-4 text-[#143A2A]" />
                <div>
                  <span className="text-xs font-bold text-[#1A241E] block">Perfiles ({profiles.length})</span>
                  <span className="text-[10px] text-[#5C6760]">Gestionar y cambiar</span>
                </div>
              </button>

              {onOpenReport && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenReport();
                  }}
                  className="flex items-center gap-2.5 p-3 rounded-2xl neo-inset hover:border-[#1E5C3E]/45 transition-colors text-left cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#1E5C3E]" />
                  <div>
                    <span className="text-xs font-bold text-[#1E5C3E] block">Reporte Excel</span>
                    <span className="text-[10px] text-[#5C6760]">Exportar &amp; WhatsApp</span>
                  </div>
                </button>
              )}

              <button
                onClick={() => {
                  onClose();
                  setIsOfflineStatusModalOpen(true);
                }}
                className={`flex items-center gap-2.5 p-3 rounded-2xl border transition-colors text-left cursor-pointer ${
                  effectiveIsOnline
                    ? 'neo-inset hover:border-[#143A2A]/40'
                    : 'border-[#B52328]/40 bg-[#B52328]/8'
                }`}
              >
                {effectiveIsOnline ? (
                  <Wifi className="w-4 h-4 text-[#1E5C3E]" />
                ) : (
                  <WifiOff className="w-4 h-4 text-[#B52328] animate-pulse" />
                )}
                <div>
                  <span className="text-xs font-bold text-[#1A241E] block flex items-center gap-1.5">
                    <span>Memoria &amp; Red</span>
                    {!effectiveIsOnline && (
                      <span className="text-[9px] text-[#B52328] font-bold">Offline</span>
                    )}
                  </span>
                  <span className="text-[10px] text-[#5C6760]">
                    {storageStats.totalRecords} registros locales
                  </span>
                </div>
              </button>

              <button
                onClick={() => {
                  onClose();
                  setIsBackupModalOpen(true);
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl neo-inset hover:border-[#9E7416]/45 transition-colors text-left cursor-pointer"
              >
                <FileJson className="w-4 h-4 text-[#9E7416]" />
                <div>
                  <span className="text-xs font-bold text-[#1A241E] block">Copia de Seguridad</span>
                  <span className="text-[10px] text-[#5C6760]">Exportar &amp; Restaurar</span>
                </div>
              </button>

              <button
                onClick={() => {
                  onClose();
                  onOpenResetModal();
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl border border-[#B52328]/30 bg-[#B52328]/5 hover:bg-[#B52328]/12 transition-colors text-left cursor-pointer"
              >
                <Trash2 className="w-4 h-4 text-[#B52328]" />
                <div>
                  <span className="text-xs font-bold text-[#B52328] block">Reiniciar Todo</span>
                  <span className="text-[10px] text-[#5C6760]">Limpiar registros</span>
                </div>
              </button>
            </div>
          </div>

          {/* Footer info */}
          <div className="pt-3 border-t border-[#143A2A]/10 flex items-center justify-between text-xs text-[#5C6760]">
            <span className="flex items-center gap-1.5 text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1E5C3E]" />
              Finanzas S&amp;S · Control Financiero
            </span>
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-[#143A2A] hover:bg-[#0E291D] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              Cerrar Menú
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
