import React, { useState, useRef, useEffect } from 'react';
import { Plus, TrendingUp, TrendingDown } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';

/**
 * Botón flotante persistente para registrar rápidamente nuevos Ingresos o Egresos desde cualquier módulo.
 */
export const QuickAddFAB: React.FC = () => {
  const { requestQuickAdd } = useFinance();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const handleSelect = (type: 'income' | 'expense') => {
    setIsOpen(false);
    requestQuickAdd(type);
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-24 sm:bottom-26 right-4 sm:right-6 z-40 flex flex-col items-end gap-2.5"
    >
      {isOpen && (
        <div className="flex flex-col items-end gap-2 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <button
            type="button"
            onClick={() => handleSelect('income')}
            className="flex items-center gap-2.5 pl-4 pr-3.5 py-2.5 rounded-2xl bg-[#1E5C3E] hover:bg-[#15452E] text-white text-xs font-bold shadow-[0_8px_24px_rgba(20,58,42,0.34)] transition-all cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <span>Nuevo Ingreso</span>
            <span className="w-7 h-7 rounded-xl bg-white/15 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect('expense')}
            className="flex items-center gap-2.5 pl-4 pr-3.5 py-2.5 rounded-2xl bg-[#B52328] hover:bg-[#8E1A1E] text-white text-xs font-bold shadow-[0_8px_24px_rgba(181,35,40,0.34)] transition-all cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <span>Nuevo Egreso</span>
            <span className="w-7 h-7 rounded-xl bg-white/15 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-13 h-13 rounded-2xl flex items-center justify-center shadow-[0_10px_28px_rgba(20,58,42,0.38)] ring-2 ring-[#E6B84C]/55 transition-all duration-150 cursor-pointer active:scale-95 ${
          isOpen
            ? 'bg-[#143A2A] text-[#E6B84C]'
            : 'bg-[#1E5C3E] hover:bg-[#15452E] text-white'
        }`}
        title={isOpen ? 'Cerrar opciones rápidas' : 'Agregar ingreso o egreso'}
        aria-label={isOpen ? 'Cerrar opciones rápidas' : 'Agregar ingreso o egreso'}
        aria-expanded={isOpen}
      >
        <Plus
          className={`w-6 h-6 stroke-[2.5] transition-transform duration-150 ${
            isOpen ? 'rotate-45' : ''
          }`}
        />
      </button>
    </div>
  );
};
