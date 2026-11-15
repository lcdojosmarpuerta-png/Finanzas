import React, { useState } from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  Menu,
  DollarSign,
  X,
  Calendar,
  ArrowDownRight,
  ArrowUpRight,
} from 'lucide-react';
import { ActiveModule } from '../../types/finance.ts';

interface MobileBottomNavProps {
  activeModule: ActiveModule;
  onChangeModule: (module: ActiveModule) => void;
  onOpenMenu: () => void;
  pendingCount?: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeModule,
  onChangeModule,
  onOpenMenu,
  pendingCount = 0,
}) => {
  const [isQuickMenuOpen, setIsQuickMenuOpen] = useState(false);

  const handleSelectModule = (mod: ActiveModule) => {
    onChangeModule(mod);
    setIsQuickMenuOpen(false);
  };

  return (
    <>
      {/* 
        =========================================================
        MODAL FLOTANTE DE ACCIONES FINANCIERAS CLAVE
        (Se activa al pulsar el Botón Central Flotante Circular)
        =========================================================
      */}
      {isQuickMenuOpen && (
        <>
          {/* Backdrop con desenfoque suave */}
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 animate-in fade-in duration-200"
            onClick={() => setIsQuickMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Tarjeta flotante de accesos directos financieros */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Acciones Financieras Clave"
            className="fixed bottom-24 sm:bottom-28 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-sm sm:max-w-md neo-surface rounded-3xl p-4 sm:p-5 shadow-[0_25px_60px_rgba(0,0,0,0.85)] animate-in fade-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-700/50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#00F0D1] to-[#00B4D8] text-[#19202D] flex items-center justify-center font-bold shadow-[0_0_15px_rgba(0,240,209,0.4)]">
                  <DollarSign className="w-5 h-5 stroke-[2.8]" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white tracking-tight">
                    Acciones Financieras Clave
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Acceso rápido e interactivo a funciones clave
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsQuickMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-red-400 neo-circle rounded-xl transition-colors cursor-pointer"
                title="Cerrar menú"
                aria-label="Cerrar menú"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-3.5">
              {/* 1. Nuevo Ingreso */}
              <button
                type="button"
                onClick={() => handleSelectModule('ingresos')}
                className="flex items-center gap-2.5 p-3 rounded-2xl neo-surface-sm hover:border-[#00F0D1]/50 text-left transition-all cursor-pointer group active:scale-95"
              >
                <div className="w-9 h-9 rounded-xl neo-inset text-[#00F0D1] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <TrendingUp className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-white block truncate">
                    Nuevo Ingreso
                  </span>
                  <span className="text-[10px] text-[#00F0D1] font-semibold block truncate">
                    Registrar entrada
                  </span>
                </div>
              </button>

              {/* 2. Nuevo Egreso */}
              <button
                type="button"
                onClick={() => handleSelectModule('egresos')}
                className="flex items-center gap-2.5 p-3 rounded-2xl neo-surface-sm hover:border-red-500/50 text-left transition-all cursor-pointer group active:scale-95"
              >
                <div className="w-9 h-9 rounded-xl neo-inset text-red-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <TrendingDown className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-white block truncate">
                    Nuevo Egreso
                  </span>
                  <span className="text-[10px] text-red-400 font-semibold block truncate">
                    Registrar gasto
                  </span>
                </div>
              </button>

              {/* 3. Inicio (Dashboard) */}
              <button
                type="button"
                onClick={() => handleSelectModule('inicio')}
                className="flex items-center gap-2.5 p-3 rounded-2xl neo-surface-sm hover:border-[#00F0D1]/50 text-left transition-all cursor-pointer group active:scale-95"
              >
                <div className="w-9 h-9 rounded-xl neo-inset text-[#00F0D1] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <LayoutDashboard className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-white block truncate">
                    Inicio
                  </span>
                  <span className="text-[10px] text-[#00F0D1] font-semibold block truncate">
                    Panel principal
                  </span>
                </div>
              </button>

              {/* 4. Calendario Mensual */}
              <button
                type="button"
                onClick={() => handleSelectModule('calendario')}
                className="flex items-center gap-2.5 p-3 rounded-2xl neo-surface-sm hover:border-sky-500/50 text-left transition-all cursor-pointer group active:scale-95"
              >
                <div className="w-9 h-9 rounded-xl neo-inset text-sky-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Calendar className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-white block truncate">
                    Calendario
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold block truncate">
                    Visor mensual
                  </span>
                </div>
              </button>

              {/* 5. Cuentas por Cobrar */}
              <button
                type="button"
                onClick={() => handleSelectModule('cobrar')}
                className="flex items-center gap-2.5 p-3 rounded-2xl neo-surface-sm hover:border-teal-500/50 text-left transition-all cursor-pointer group active:scale-95"
              >
                <div className="w-9 h-9 rounded-xl neo-inset text-[#00F0D1] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <ArrowDownRight className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-white block truncate">
                    Por Cobrar
                  </span>
                  <span className="text-[10px] text-[#00F0D1] font-semibold block truncate">
                    Clientes &amp; saldo
                  </span>
                </div>
              </button>

              {/* 6. Control de Deudas */}
              <button
                type="button"
                onClick={() => handleSelectModule('deudas')}
                className="flex items-center gap-2.5 p-3 rounded-2xl neo-surface-sm hover:border-rose-500/50 text-left transition-all cursor-pointer group active:scale-95"
              >
                <div className="w-9 h-9 rounded-xl neo-inset text-rose-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <ArrowUpRight className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-white block truncate">
                    Deudas
                  </span>
                  <span className="text-[10px] text-rose-400 font-semibold block truncate">
                    Acreedores &amp; pagos
                  </span>
                </div>
              </button>
            </div>
          </div>
        </>
      )}

      {/* 
        =========================================================
        BARRA DE NAVEGACIÓN INFERIOR (BOTTOM NAVIGATION BAR)
        Inspirada en el diseño neomórfico con botón circular central en cian brillante
        =========================================================
      */}
      <nav
        aria-label="Barra de navegación principal"
        className="fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.25rem)] max-w-md sm:max-w-lg transition-all"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 0px)' }}
      >
        <div className="relative neo-surface rounded-[28px] sm:rounded-full px-3 py-1.5 sm:py-2">
          <div className="grid grid-cols-5 items-center">
            {/* 1. Inicio */}
            <button
              type="button"
              onClick={() => handleSelectModule('inicio')}
              className={`relative flex flex-col items-center justify-center py-1 transition-all cursor-pointer group ${
                activeModule === 'inicio'
                  ? 'text-[#00F0D1] font-extrabold'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Ir al Inicio"
            >
              <LayoutDashboard className="w-5 h-5 mb-0.5 transition-transform group-hover:scale-110" />
              <span className="text-[10px] tracking-tight">Inicio</span>
              {activeModule === 'inicio' && (
                <span className="w-4 h-1 bg-[#00F0D1] rounded-full mt-0.5 shadow-[0_0_8px_rgba(0,240,209,0.9)]" />
              )}
            </button>

            {/* 2. Ingresos */}
            <button
              type="button"
              onClick={() => handleSelectModule('ingresos')}
              className={`relative flex flex-col items-center justify-center py-1 transition-all cursor-pointer group ${
                activeModule === 'ingresos'
                  ? 'text-[#00F0D1] font-extrabold'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Ver Ingresos"
            >
              <TrendingUp className="w-5 h-5 mb-0.5 transition-transform group-hover:scale-110" />
              <span className="text-[10px] tracking-tight">Ingresos</span>
              {activeModule === 'ingresos' && (
                <span className="w-4 h-1 bg-[#00F0D1] rounded-full mt-0.5 shadow-[0_0_8px_rgba(0,240,209,0.9)]" />
              )}
            </button>

            {/* 
              3. BOTÓN CENTRAL JERARQUIZADO VISUALMENTE
              Botón flotante circular con icono en Cian/Turquesa Neomórfico Brillante
            */}
            <div className="relative flex flex-col items-center justify-center -my-2">
              <button
                type="button"
                onClick={() => setIsQuickMenuOpen(!isQuickMenuOpen)}
                className={`relative -mt-6 sm:-mt-7 w-13 h-13 sm:w-15 sm:h-15 rounded-full bg-gradient-to-tr from-[#00F0D1] via-[#00E5BE] to-[#0099FF] text-[#19202D] flex items-center justify-center shadow-[0_10px_28px_rgba(0,240,209,0.55),0_0_20px_rgba(0,240,209,0.35)] border-4 border-[#19202D] transition-transform duration-200 cursor-pointer hover:scale-105 active:scale-95 group ${
                  isQuickMenuOpen ? 'ring-2 ring-[#00F0D1]' : ''
                }`}
                title="Acciones Financieras Clave"
                aria-label="Acciones Financieras Clave"
              >
                <DollarSign
                  className={`w-6 h-6 sm:w-7 sm:h-7 stroke-[2.8] transition-transform duration-200 ${
                    isQuickMenuOpen ? 'rotate-45' : 'group-hover:scale-110'
                  }`}
                />
              </button>
              <span className="text-[9px] sm:text-[10px] tracking-tight font-extrabold text-[#00F0D1] mt-0.5">
                Finanzas
              </span>
            </div>

            {/* 4. Egresos */}
            <button
              type="button"
              onClick={() => handleSelectModule('egresos')}
              className={`relative flex flex-col items-center justify-center py-1 transition-all cursor-pointer group ${
                activeModule === 'egresos'
                  ? 'text-red-400 font-extrabold'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Ver Egresos"
            >
              <TrendingDown className="w-5 h-5 mb-0.5 transition-transform group-hover:scale-110" />
              <span className="text-[10px] tracking-tight">Egresos</span>
              {activeModule === 'egresos' && (
                <span className="w-4 h-1 bg-red-500 rounded-full mt-0.5 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
              )}
            </button>

            {/* 5. Menú Completo / Más */}
            <button
              type="button"
              onClick={() => {
                setIsQuickMenuOpen(false);
                onOpenMenu();
              }}
              className="relative flex flex-col items-center justify-center py-1 text-slate-400 hover:text-white transition-all cursor-pointer group active:scale-95"
              title="Abrir Menú Completo"
            >
              <div className="relative mb-0.5">
                <Menu className="w-5 h-5 transition-transform group-hover:scale-110" />
                {pendingCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-red-500 text-white font-mono text-[9px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center border border-slate-900 shadow-sm">
                    {pendingCount > 9 ? '9+' : pendingCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-tight font-medium">Más</span>
            </button>
          </div>
        </div>
      </nav>
    </>
  );
};
