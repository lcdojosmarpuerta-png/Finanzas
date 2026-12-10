import React, { useState } from 'react';
import { WifiOff, HardDrive, Menu } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { AppInfoModal } from './AppInfoModal.tsx';
import { LeftSideMenuDrawer } from './LeftSideMenuDrawer.tsx';
import { RotatingTopBar } from './RotatingTopBar.tsx';

interface HeaderProps {
  onOpenMenuCompleto?: () => void;
  onGoToInicio?: () => void;
  onReturnToPortal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onGoToInicio,
  onReturnToPortal,
}) => {
  const {
    effectiveIsOnline,
    setIsOfflineStatusModalOpen,
    storageStats,
  } = useFinance();

  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);

  return (
    <>
      <div className="sticky top-0 z-30 w-full bg-[#09184D] text-white shadow-[0_4px_20px_rgba(9,24,77,0.15)]">
        {/* Barra superior de Menú (#09184D) */}
        <header className="w-full border-b border-white/10 px-4 sm:px-6 py-2.5 transition-all">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
            {/* Lado izquierdo: Botón Menú Desplegable (#0066FF) + Marca */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setLeftDrawerOpen(true)}
                className="w-9 h-9 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors shadow-sm"
                title="Abrir menú lateral"
                aria-label="Abrir menú lateral"
              >
                <Menu className="w-4 h-4" />
              </button>

              <button
                onClick={onGoToInicio}
                className="flex items-center gap-2.5 text-left hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                title="Ir a Ingresos"
              >
                <div className="w-8 h-8 rounded-xl border border-white/20 bg-white/10 p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src="/assets/aistudio/1793538153071_d5b55930.jpg"
                    alt="Finanzas S&S"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
                <h1 className="text-sm sm:text-base font-semibold text-white tracking-tight whitespace-nowrap">
                  Finanzas <span className="text-[#0066FF] bg-white px-1.5 py-0.5 rounded-md font-bold ml-0.5">S&amp;S</span>
                </h1>
              </button>
            </div>

            {/* Lado derecho: Estado de almacenamiento local y conexión */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={() => setIsOfflineStatusModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[11px] font-medium cursor-pointer transition-colors"
                title={`Guardado Local (${storageStats.totalRecords} registros)`}
              >
                <HardDrive className="w-3.5 h-3.5 text-[#0066FF] bg-white rounded p-0.5 shrink-0" />
                <span className="hidden sm:inline">Local</span>
              </button>

              {!effectiveIsOnline && (
                <button
                  onClick={() => setIsOfflineStatusModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-500 text-white text-[11px] font-medium cursor-pointer"
                  title="Modo sin conexión activo"
                >
                  <WifiOff className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden xs:inline">Offline</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Barra superior rotativa presente en todos los módulos */}
        <RotatingTopBar />
      </div>

      {/* Menú Lateral Izquierdo Desplegable */}
      <LeftSideMenuDrawer
        isOpen={leftDrawerOpen}
        onClose={() => setLeftDrawerOpen(false)}
        onOpenInfoModal={() => setInfoModalOpen(true)}
        onLogout={() => {
          if (onReturnToPortal) {
            onReturnToPortal();
          }
        }}
      />

      {/* Modal de Información de la App */}
      <AppInfoModal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
      />
    </>
  );
};
