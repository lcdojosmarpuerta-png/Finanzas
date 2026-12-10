import React from 'react';
import { TrendingUp, TrendingDown, Landmark } from 'lucide-react';
import { ActiveModule } from '../../types/finance.ts';

interface MobileBottomNavProps {
  activeModule: ActiveModule;
  onChangeModule: (module: ActiveModule) => void;
  activeDebtsCount?: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeModule,
  onChangeModule,
  activeDebtsCount = 0,
}) => {
  return (
    <nav
      aria-label="Barra de navegación principal"
      className="fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-sm transition-all"
    >
      {/* Barra inferior flotante en color Menu (#09184D) */}
      <div className="relative bg-[#09184D] border border-white/10 rounded-2xl px-3 py-1.5 shadow-[0_8px_28px_rgba(9,24,77,0.3)]">
        <div className="grid grid-cols-3 items-center gap-1">
          {/* 1. Ingresos (Izquierda) */}
          <button
            type="button"
            onClick={() => onChangeModule('ingresos')}
            className={`relative flex flex-col items-center justify-center py-2 rounded-xl transition-all cursor-pointer group ${
              activeModule === 'ingresos'
                ? 'bg-[#7B5BF2] text-white font-semibold shadow-sm'
                : 'text-[#EDF2FA]/75 hover:text-white hover:bg-white/10'
            }`}
            title="Módulo de Ingresos"
          >
            <TrendingUp className="w-4 h-4 mb-0.5 transition-transform group-hover:scale-105" />
            <span className="text-[11px] tracking-tight">Ingresos</span>
          </button>

          {/* 2. Botón Flotante Central: Módulo Deudas (#7B5BF2) */}
          <div className="relative flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={() => onChangeModule('deudas')}
              className={`relative -mt-5 w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer shadow-lg active:scale-95 ring-4 ring-[#EDF2FA] ${
                activeModule === 'deudas'
                  ? 'bg-[#7B5BF2] text-white'
                  : 'bg-[#7B5BF2] hover:bg-[#6846E8] text-white'
              }`}
              title="Ir a Control de Deudas"
              aria-label="Ir a Control de Deudas"
            >
              <Landmark className="w-5 h-5 stroke-[2.2]" />
              {activeDebtsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-white text-[#09184D] font-mono text-[9px] font-bold flex items-center justify-center shadow-xs">
                  {activeDebtsCount > 9 ? '9+' : activeDebtsCount}
                </span>
              )}
            </button>
            <span
              className={`text-[10px] tracking-tight mt-0.5 ${
                activeModule === 'deudas'
                  ? 'text-white font-bold'
                  : 'text-[#EDF2FA]/80 font-medium'
              }`}
            >
              Deudas
            </span>
          </div>

          {/* 3. Egresos (Derecha) */}
          <button
            type="button"
            onClick={() => onChangeModule('egresos')}
            className={`relative flex flex-col items-center justify-center py-2 rounded-xl transition-all cursor-pointer group ${
              activeModule === 'egresos'
                ? 'bg-[#7B5BF2] text-white font-semibold shadow-sm'
                : 'text-[#EDF2FA]/75 hover:text-white hover:bg-white/10'
            }`}
            title="Módulo de Egresos"
          >
            <TrendingDown className="w-4 h-4 mb-0.5 transition-transform group-hover:scale-105" />
            <span className="text-[11px] tracking-tight">Egresos</span>
          </button>
        </div>
      </div>
    </nav>
  );
};
