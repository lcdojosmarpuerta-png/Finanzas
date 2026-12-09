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
      <div className="relative bg-[#1A202B]/95 backdrop-blur-xl border border-white/[0.08] rounded-2xl px-3 py-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
        <div className="grid grid-cols-3 items-center gap-1">
          {/* 1. Ingresos (Izquierda) */}
          <button
            type="button"
            onClick={() => onChangeModule('ingresos')}
            className={`relative flex flex-col items-center justify-center py-2 rounded-xl transition-all cursor-pointer group ${
              activeModule === 'ingresos'
                ? 'text-teal-300 bg-teal-500/10 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
            }`}
            title="Módulo de Ingresos"
          >
            <TrendingUp className="w-4 h-4 mb-0.5 transition-transform group-hover:scale-105" />
            <span className="text-[11px] tracking-tight">Ingresos</span>
          </button>

          {/* 2. Botón Flotante Central: Módulo Deudas */}
          <div className="relative flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={() => onChangeModule('deudas')}
              className={`relative -mt-5 w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer shadow-lg active:scale-95 ${
                activeModule === 'deudas'
                  ? 'bg-teal-300 text-[#13171F] ring-4 ring-[#13171F]'
                  : 'bg-[#252D3D] text-slate-200 hover:bg-[#2D3748] hover:text-white border border-white/10 ring-4 ring-[#13171F]'
              }`}
              title="Ir a Control de Deudas"
              aria-label="Ir a Control de Deudas"
            >
              <Landmark className="w-5 h-5 stroke-[2]" />
              {activeDebtsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-400 text-[#13171F] font-mono text-[9px] font-bold flex items-center justify-center">
                  {activeDebtsCount > 9 ? '9+' : activeDebtsCount}
                </span>
              )}
            </button>
            <span
              className={`text-[10px] tracking-tight mt-0.5 ${
                activeModule === 'deudas'
                  ? 'text-teal-300 font-semibold'
                  : 'text-slate-400 font-medium'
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
                ? 'text-rose-300 bg-rose-500/10 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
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
