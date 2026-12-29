import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Landmark,
  HandCoins,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { ActiveModule } from '../../types/finance.ts';

interface MobileBottomNavProps {
  activeModule: ActiveModule;
  onChangeModule: (module: ActiveModule) => void;
  activeDebtsCount?: number;
  sortOrder: 'asc' | 'desc';
  onToggleSortOrder: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeModule,
  onChangeModule,
  activeDebtsCount = 0,
  sortOrder,
  onToggleSortOrder,
}) => {
  return (
    <nav
      aria-label="Barra de navegación principal"
      className="fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.25rem)] max-w-md transition-all"
    >
      {/* Barra inferior flotante navideña en Verde Pino (#143A2A) con Ordenar centrado */}
      <div className="relative bg-[#143A2A] border border-[#E6B84C]/30 rounded-2xl px-2 py-1.5 shadow-[0_10px_30px_rgba(20,58,42,0.38)]">
        <div className="grid grid-cols-5 items-center gap-1">
          {/* 1. Ingresos */}
          <button
            type="button"
            onClick={() => onChangeModule('ingresos')}
            className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all cursor-pointer group ${
              activeModule === 'ingresos'
                ? 'bg-[#1E5C3E] text-white font-bold shadow-xs'
                : 'text-white/75 hover:text-white hover:bg-white/10'
            }`}
            title="Módulo de Ingresos"
          >
            <TrendingUp className="w-4 h-4 mb-0.5 transition-transform group-hover:scale-105" />
            <span className="text-[10px] sm:text-[11px] tracking-tight whitespace-nowrap">
              Ingresos
            </span>
          </button>

          {/* 2. Deudas (como opción regular del panel) */}
          <button
            type="button"
            onClick={() => onChangeModule('deudas')}
            className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all cursor-pointer group ${
              activeModule === 'deudas'
                ? 'bg-[#E6B84C] text-[#1A241E] font-bold shadow-xs'
                : 'text-white/75 hover:text-white hover:bg-white/10'
            }`}
            title="Control de Deudas"
          >
            <div className="relative">
              <Landmark className="w-4 h-4 mb-0.5 transition-transform group-hover:scale-105" />
              {activeDebtsCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#B52328] text-white font-mono text-[9px] font-bold flex items-center justify-center">
                  {activeDebtsCount > 9 ? '9+' : activeDebtsCount}
                </span>
              )}
            </div>
            <span className="text-[10px] sm:text-[11px] tracking-tight whitespace-nowrap">
              Deudas
            </span>
          </button>

          {/* 3. Botón Central: Ordenar (Ascendente / Descendente) */}
          <div className="relative flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={onToggleSortOrder}
              className="relative -mt-6 w-12 h-12 rounded-2xl bg-[#E6B84C] hover:bg-[#CFA034] text-[#1A241E] flex items-center justify-center transition-all duration-150 cursor-pointer shadow-lg active:scale-95 ring-4 ring-[#F8F6F2]"
              title={`Ordenar por fecha: ${sortOrder === 'asc' ? 'Ascendente (cambiar a Descendente)' : 'Descendente (cambiar a Ascendente)'}`}
              aria-label={`Ordenar por fecha (${sortOrder === 'asc' ? 'Ascendente' : 'Descendente'})`}
            >
              {sortOrder === 'asc' ? (
                <ArrowUp className="w-5 h-5 stroke-[2.5]" />
              ) : (
                <ArrowDown className="w-5 h-5 stroke-[2.5]" />
              )}
            </button>
            <span className="text-[10px] text-[#E6B84C] font-bold tracking-tight mt-0.5 whitespace-nowrap">
              {sortOrder === 'asc' ? 'Asc.' : 'Desc.'}
            </span>
          </div>

          {/* 4. Cuentas por Cobrar */}
          <button
            type="button"
            onClick={() => onChangeModule('cobrar')}
            className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all cursor-pointer group ${
              activeModule === 'cobrar'
                ? 'bg-[#1E5C3E] text-white font-bold shadow-xs'
                : 'text-white/75 hover:text-white hover:bg-white/10'
            }`}
            title="Cuentas por Cobrar"
          >
            <HandCoins className="w-4 h-4 mb-0.5 transition-transform group-hover:scale-105" />
            <span className="text-[10px] sm:text-[11px] tracking-tight whitespace-nowrap">
              Cobrar
            </span>
          </button>

          {/* 5. Egresos */}
          <button
            type="button"
            onClick={() => onChangeModule('egresos')}
            className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all cursor-pointer group ${
              activeModule === 'egresos'
                ? 'bg-[#B52328] text-white font-bold shadow-xs'
                : 'text-white/75 hover:text-white hover:bg-white/10'
            }`}
            title="Módulo de Egresos"
          >
            <TrendingDown className="w-4 h-4 mb-0.5 transition-transform group-hover:scale-105" />
            <span className="text-[10px] sm:text-[11px] tracking-tight whitespace-nowrap">
              Egresos
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
};
