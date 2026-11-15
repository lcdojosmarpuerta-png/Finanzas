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
      <header className="w-full bg-[#19202D]/95 backdrop-blur-xl border-b border-slate-800/80 sticky top-0 z-30 px-3 sm:px-6 py-2.5 sm:py-3 transition-all shadow-[0_6px_20px_rgba(10,14,21,0.6)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand / Logo: Neomorphic badge */}
          <button
            onClick={onGoToInicio}
            className="flex items-center gap-2.5 sm:gap-3 text-left hover:opacity-90 transition-opacity cursor-pointer shrink-0"
            title="Ir al Inicio (Dashboard)"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl neo-surface p-1 flex items-center justify-center shrink-0 overflow-hidden group-hover:scale-105 transition-transform">
              <img
                src="/assets/aistudio/1793538153071_d5b55930.jpg"
                alt="Finanzas S&S"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-xl"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="text-sm sm:text-lg font-black text-white tracking-tight leading-none">
                  Finanzas <span className="text-[#19202D] bg-[#00F0D1] font-black px-2 py-0.5 rounded-lg ml-0.5 shadow-[0_0_12px_rgba(0,240,209,0.4)]">S&amp;S</span>
                </h1>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 hidden sm:block">
                S&amp;S Web Studio · Control de Ingresos, Egresos &amp; Tasa Oficial
              </p>
            </div>
          </button>

          {/* Right side: Info + Local Storage + Connection indicator + Alert Bell + Portal exit */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Botón de Información (Emerge pantalla con logo, contacto 0424-5104245, versión) */}
            <button
              type="button"
              onClick={() => setInfoModalOpen(true)}
              className="p-2 sm:p-2.5 rounded-2xl neo-circle text-[#00F0D1] hover:text-white transition-all cursor-pointer shadow-sm flex items-center justify-center shrink-0 min-w-[38px] min-h-[38px]"
              title="Información de Finanzas S&S (Logo, contacto y versión)"
              aria-label="Información del sistema"
            >
              <Info className="w-4 h-4" />
            </button>

            {/* Local Storage Indicator Button */}
            <button
              onClick={() => setIsOfflineStatusModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl neo-surface-sm text-slate-200 text-[10px] sm:text-[11px] font-semibold transition-all cursor-pointer"
              title={`Guardado 100% Local (${storageStats.totalRecords} registros en dispositivo). Clic para ver almacenamiento.`}
            >
              <HardDrive className="w-3.5 h-3.5 text-[#00F0D1] shrink-0" />
              <span className="hidden sm:inline">Guardado Local</span>
            </button>

            {/* Connection Status */}
            {effectiveIsOnline ? (
              <button
                onClick={() => setIsOfflineStatusModalOpen(true)}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-2xl neo-surface-sm text-[#00F0D1] text-[11px] font-semibold transition-colors cursor-pointer"
                title="Conexión activa a internet. Clic para ver detalles."
              >
                <span className="w-2 h-2 rounded-full bg-[#00F0D1] shadow-[0_0_8px_rgba(0,240,209,0.8)]" />
                <span>En Línea</span>
              </button>
            ) : (
              <button
                onClick={() => setIsOfflineStatusModalOpen(true)}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-[10px] sm:text-xs font-bold transition-all duration-200 cursor-pointer shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                title="Modo sin conexión activo. Clic para ver almacenamiento local."
              >
                <WifiOff className="w-3.5 h-3.5 text-white shrink-0" />
                <span className="hidden xs:inline">Sin Conexión</span>
              </button>
            )}



            {/* Botón para volver a la portada de bienvenida */}
            {onReturnToPortal && (
              <button
                onClick={onReturnToPortal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl neo-circle text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                title="Volver a la portada de bienvenida"
              >
                <LogOut className="w-3.5 h-3.5 text-[#00F0D1]" />
                <span className="hidden lg:inline">Portada</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Modal Emergente de Información Corporativa */}
      <AppInfoModal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
      />
    </>
  );
};
