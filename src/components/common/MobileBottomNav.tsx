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
      {/* Barra inferior flotante moderna en tono Fig (#4C3F54) */}
      <div className="relative bg-[#4C3F54] border border-white/12 rounded-2xl px-3 py-1.5 shadow-[0_10px_30px_rgba(76,63,84,0.34)]">
        <div className="grid grid-cols-3 items-center gap-1.5">
          {/* 1. Ingresos (Izquierda) - Basil (#486824) cuando activo */}
          <button
            type="button"
            onClick={() => onChangeModule('ingresos')}
            className={`relative flex flex-col items-center justify-center py-2 rounded-xl transition-all cursor-pointer group ${
              activeModule === 'ingresos'
                ? 'bg-[#486824] text-white font-bold shadow-xs'
                : 'text-white/75 hover:text-white hover:bg-white/10'
            }`}
            title="Módulo de Ingresos"
          >
            <TrendingUp className="w-4 h-4 mb-0.5 transition-transform group-hover:scale-105" />
            <span className="text-[11px] tracking-tight whitespace-nowrap">Ingresos</span>
          </button>

          {/* 2. Botón Flotante Central: Módulo Deudas - Swiss Cheese (#F2C057) */}
          <div className="relative flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={() => onChangeModule('deudas')}
              className={`relative -mt-6 w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-150 cursor-pointer shadow-lg active:scale-95 ring-4 ring-[#F7F6F3] ${
                activeModule === 'deudas'
                  ? 'bg-[#F2C057] text-[#231D27] scale-105'
                  : 'bg-[#F2C057] hover:bg-[#E0AD42] text-[#231D27]'
              }`}
              title="Ir a Control de Deudas"
              aria-label="Ir a Control de Deudas"
            >
              <Landmark className="w-5 h-5 stroke-[2.2]" />
              {activeDebtsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D13525] text-white font-mono text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {activeDebtsCount > 9 ? '9+' : activeDebtsCount}
                </span>
              )}
            </button>
            <span
              className={`text-[10px] tracking-tight mt-0.5 whitespace-nowrap ${
                activeModule === 'deudas'
                  ? 'text-[#F2C057] font-bold'
                  : 'text-white/80 font-medium'
              }`}
            >
              Deudas
            </span>
          </div>

          {/* 3. Egresos (Derecha) - Apple Red (#D13525) cuando activo */}
          <button
            type="button"
            onClick={() => onChangeModule('egresos')}
            className={`relative flex flex-col items-center justify-center py-2 rounded-xl transition-all cursor-pointer group ${
              activeModule === 'egresos'
                ? 'bg-[#D13525] text-white font-bold shadow-xs'
                : 'text-white/75 hover:text-white hover:bg-white/10'
            }`}
            title="Módulo de Egresos"
          >
            <TrendingDown className="w-4 h-4 mb-0.5 transition-transform group-hover:scale-105" />
            <span className="text-[11px] tracking-tight whitespace-nowrap">Egresos</span>
          </button>
        </div>
      </div>
    </nav>
  );
};
