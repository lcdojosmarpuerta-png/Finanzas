import React from 'react';
import {
  Landmark,
  Calendar,
  HandCoins,
  FileJson,
  Info,
  LogOut,
  X,
  ChevronRight,
  UserCog,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { ActiveModule } from '../../types/finance.ts';
import { HollyCornerAccent } from './ChristmasDecor.tsx';

interface LeftSideMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenInfoModal: () => void;
  onOpenProfileModal: () => void;
  onLogout: () => void;
}

export const LeftSideMenuDrawer: React.FC<LeftSideMenuDrawerProps> = ({
  isOpen,
  onClose,
  onOpenInfoModal,
  onOpenProfileModal,
  onLogout,
}) => {
  const { activeModule, setActiveModule, setIsBackupModalOpen, data } = useFinance();

  if (!isOpen) return null;

  const activeDebtsCount = data.debts.filter((d) => d.status === 'activa').length;
  const pendingReceivablesCount = data.receivables.filter((r) => r.status === 'pendiente').length;

  const handleSelectModule = (module: ActiveModule) => {
    setActiveModule(module);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0E291D]/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-150"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel Desplegable Izquierdo en Verde Pino (#143A2A) con ramillete de acebo */}
      <aside
        aria-label="Menú lateral desplegable"
        className="relative z-10 w-72 max-w-[82vw] h-full bg-[#143A2A] text-white border-r border-[#E6B84C]/25 flex flex-col justify-between p-5 shadow-2xl overflow-hidden animate-in slide-in-from-left duration-200"
      >
        <HollyCornerAccent position="bottom-right" className="opacity-55" />

        <div className="relative z-10">
          {/* Cabecera del Menú Lateral */}
          <div className="flex items-center justify-between pb-4 border-b border-white/12">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl border border-[#E6B84C]/50 bg-white/10 p-0.5 overflow-hidden shrink-0">
                <img
                  src="/assets/aistudio/1793538153071_d5b55930.jpg"
                  alt="Finanzas S&S"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
              <div>
                <span className="font-display text-base font-bold text-white block leading-none">
                  Finanzas <span className="text-[#E6B84C]">S&amp;S</span>
                </span>
                <span className="text-[11px] text-white/65 mt-1 block">Menú principal</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-[#E6B84C] hover:text-[#1A241E] flex items-center justify-center text-white transition-colors cursor-pointer"
              aria-label="Cerrar menú"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Lista de Opciones Solicitadas */}
          <nav className="mt-5 space-y-1.5">
            {/* 1. Deudas */}
            <button
              type="button"
              onClick={() => handleSelectModule('deudas')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer group ${
                activeModule === 'deudas'
                  ? 'bg-[#E6B84C] text-[#1A241E] font-bold shadow-xs'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Landmark className="w-4 h-4" />
                <span>Deudas</span>
              </div>
              <div className="flex items-center gap-1.5">
                {activeDebtsCount > 0 && (
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      activeModule === 'deudas' ? 'text-[#1A241E]' : 'text-[#E6B84C]'
                    }`}
                  >
                    {activeDebtsCount}
                  </span>
                )}
                <ChevronRight className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
              </div>
            </button>

            {/* 2. Calendario */}
            <button
              type="button"
              onClick={() => handleSelectModule('calendario')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer group ${
                activeModule === 'calendario'
                  ? 'bg-[#E6B84C] text-[#1A241E] font-bold shadow-xs'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4" />
                <span>Calendario</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
            </button>

            {/* 3. Cuentas por cobrar */}
            <button
              type="button"
              onClick={() => handleSelectModule('cobrar')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer group ${
                activeModule === 'cobrar'
                  ? 'bg-[#E6B84C] text-[#1A241E] font-bold shadow-xs'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <HandCoins className="w-4 h-4" />
                <span>Cuentas por cobrar</span>
              </div>
              <div className="flex items-center gap-1.5">
                {pendingReceivablesCount > 0 && (
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      activeModule === 'cobrar' ? 'text-[#1A241E]' : 'text-[#E6B84C]'
                    }`}
                  >
                    {pendingReceivablesCount}
                  </span>
                )}
                <ChevronRight className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
              </div>
            </button>

            <div className="my-3 border-t border-white/12" />

            {/* 4. Editar usuario (único acceso a edición y creación de perfiles) */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProfileModal();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-white/90 hover:text-white hover:bg-white/10 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <UserCog className="w-4 h-4 text-[#E6B84C]" />
                <span>Editar usuario</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
            </button>

            {/* 5. Copia de seguridad */}
            <button
              type="button"
              onClick={() => {
                onClose();
                setIsBackupModalOpen(true);
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-white/90 hover:text-white hover:bg-white/10 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <FileJson className="w-4 h-4 text-[#E6B84C]" />
                <span>Copia de seguridad</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
            </button>

            {/* 5. Información de la app */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenInfoModal();
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-white/90 hover:text-white hover:bg-white/10 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <Info className="w-4 h-4 text-[#E6B84C]" />
                <span>Información de la app</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
            </button>
          </nav>
        </div>

        {/* 6. Cerrar sesión */}
        <div className="relative z-10 pt-4 border-t border-white/12">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold bg-[#B52328] hover:bg-[#8E1A1E] text-white transition-all cursor-pointer group shadow-sm active:scale-[0.98]"
          >
            <div className="flex items-center gap-2.5">
              <LogOut className="w-4 h-4" />
              <span>Cerrar sesión</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </aside>
    </div>
  );
};
