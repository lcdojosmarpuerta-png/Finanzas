import React, { useState } from 'react';
import { WifiOff, HardDrive, LogOut, Info } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { AppInfoModal } from './AppInfoModal.tsx';

interface HeaderProps {
  onOpenMenuCompleto?: () => void;
  onGoToInicio?: () => void;
  onReturnToPortal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMenuCompleto: _unused,
  onGoToInicio,
  onReturnToPortal,
}) => {
  const {
    effectiveIsOnline,
    setIsOfflineStatusModalOpen,
    storageStats,
  } = useFinance();

  const [infoModalOpen, setInfoModalOpen] = useState(false);

  return (
    <>
      <header className="w-full bg-[#13171F]/90 backdrop-blur-md border-b border-white/[0.06] sticky top-0 z-30 px-4 sm:px-6 py-2.5 transition-all">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          {/* Brand / Logo: Minimalista */}
          <button
            onClick={onGoToInicio}
            className="flex items-center gap-2.5 text-left hover:opacity-90 transition-opacity cursor-pointer shrink-0"
            title="Ir a Ingresos"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-white/10 bg-[#1A202B] p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src="/assets/aistudio/1793538153071_d5b55930.jpg"
                alt="Finanzas S&S"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
            <div className="flex items-baseline gap-2">
              <h1 className="text-sm sm:text-base font-semibold text-slate-100 tracking-tight whitespace-nowrap">
                Finanzas <span className="text-teal-300 font-bold">S&amp;S</span>
              </h1>
            </div>
          </button>

          {/* Right side: Minimalist actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setInfoModalOpen(true)}
              className="w-8 h-8 rounded-lg neo-circle text-slate-300 hover:text-teal-300 flex items-center justify-center cursor-pointer"
              title="Información de Finanzas S&S"
              aria-label="Información del sistema"
            >
              <Info className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsOfflineStatusModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg neo-circle text-slate-300 hover:text-white text-[11px] font-medium cursor-pointer"
              title={`Guardado Local (${storageStats.totalRecords} registros)`}
            >
              <HardDrive className="w-3.5 h-3.5 text-teal-300 shrink-0" />
              <span className="hidden sm:inline">Local</span>
            </button>

            {!effectiveIsOnline && (
              <button
                onClick={() => setIsOfflineStatusModalOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[11px] font-medium cursor-pointer"
                title="Modo sin conexión activo"
              >
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xs:inline">Offline</span>
              </button>
            )}

            {onReturnToPortal && (
              <button
                onClick={onReturnToPortal}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg neo-circle text-slate-300 hover:text-white text-[11px] font-medium cursor-pointer"
                title="Volver a la portada"
              >
                <LogOut className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden lg:inline">Portada</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <AppInfoModal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
      />
    </>
  );
};
