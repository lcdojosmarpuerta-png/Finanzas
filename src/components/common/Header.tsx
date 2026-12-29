import React, { useState } from 'react';
import { WifiOff, HardDrive, Menu } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { AppInfoModal } from './AppInfoModal.tsx';
import { LeftSideMenuDrawer } from './LeftSideMenuDrawer.tsx';
import { RotatingTopBar } from './RotatingTopBar.tsx';
import { HolidayLightsStrand } from './ChristmasDecor.tsx';

interface HeaderProps {
  onOpenMenuCompleto?: () => void;
  onGoToInicio?: () => void;
  onReturnToPortal?: () => void;
  onOpenProfileModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onGoToInicio,
  onReturnToPortal,
  onOpenProfileModal,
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
      <div className="sticky top-0 z-30 w-full bg-[#143A2A] text-white shadow-[0_6px_24px_rgba(20,58,42,0.22)]">
        {/* Barra superior navideña en Verde Pino (#143A2A) */}
        <header className="w-full border-b border-[#E6B84C]/20 px-4 sm:px-6 py-2.5 transition-all">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
            {/* Lado izquierdo: Botón Menú Desplegable + Marca */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setLeftDrawerOpen(true)}
                className="w-9 h-9 rounded-xl bg-[#E6B84C] hover:bg-[#CFA034] text-[#1A241E] flex items-center justify-center cursor-pointer shrink-0 transition-all active:scale-95 shadow-xs"
                title="Abrir menú lateral"
                aria-label="Abrir menú lateral"
              >
                <Menu className="w-4 h-4 stroke-[2.4]" />
              </button>

              <button
                onClick={onGoToInicio}
                className="flex items-center gap-2.5 text-left hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                title="Ir a Ingresos"
              >
                <div className="w-8 h-8 rounded-xl border border-[#E6B84C]/50 bg-white/10 p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src="/assets/aistudio/1793538153071_d5b55930.jpg"
                    alt="Finanzas S&S"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
                <h1 className="font-display text-base sm:text-lg font-bold text-white tracking-tight whitespace-nowrap">
                  Finanzas <span className="text-[#E6B84C]">S&amp;S</span>
                </h1>
              </button>
            </div>

            {/* Lado derecho: Almacenamiento local y estado offline */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setIsOfflineStatusModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/18 border border-[#E6B84C]/25 text-white text-xs font-medium cursor-pointer transition-colors whitespace-nowrap"
                title={`Guardado Local (${storageStats.totalRecords} registros)`}
              >
                <HardDrive className="w-3.5 h-3.5 text-[#E6B84C] shrink-0" />
                <span className="hidden sm:inline">Local</span>
              </button>

              {!effectiveIsOnline && (
                <button
                  onClick={() => setIsOfflineStatusModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#B52328] hover:bg-[#8E1A1E] text-white text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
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

        {/* Guirnalda sutil de luces navideñas */}
        <div className="bg-[#0E291D]">
          <HolidayLightsStrand />
        </div>
      </div>

      {/* Menú Lateral Izquierdo Desplegable */}
      <LeftSideMenuDrawer
        isOpen={leftDrawerOpen}
        onClose={() => setLeftDrawerOpen(false)}
        onOpenInfoModal={() => setInfoModalOpen(true)}
        onOpenProfileModal={onOpenProfileModal}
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
