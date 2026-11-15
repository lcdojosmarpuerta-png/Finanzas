import React from 'react';
import { X, Phone, MessageSquare, ShieldCheck, Tag, Info, ExternalLink } from 'lucide-react';

interface AppInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AppInfoModal: React.FC<AppInfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative neo-surface border border-slate-700/60 rounded-3xl w-full max-w-md p-6 sm:p-7 shadow-[10px_10px_30px_rgba(10,13,20,0.95),-8px_-8px_25px_rgba(45,57,80,0.35)] z-10 animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="neo-circle absolute top-4 right-4 text-slate-400 hover:text-white w-9 h-9 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Cerrar modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-800">
          <div className="w-9 h-9 rounded-xl neo-inset text-[#00F0D1] flex items-center justify-center">
            <Info className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-black text-white tracking-tight">Acerca de Finanzas S&amp;S</h2>
            <p className="text-[11px] text-slate-400">Información corporativa y versión del sistema</p>
          </div>
        </div>

        {/* Logo oficial de Finanzas S&S */}
        <div className="neo-inset rounded-2xl p-3 flex items-center justify-center border border-slate-800 mb-4 overflow-hidden">
          <img
            src="/assets/aistudio/1793538153071_d5b55930.jpg"
            alt="Logo Finanzas S&S"
            className="w-full max-h-48 object-contain rounded-xl"
          />
        </div>

        {/* Datos de la empresa y slogan */}
        <div className="text-center space-y-1.5 mb-5">
          <h3 className="text-lg font-black text-white tracking-tight">
            FINANZAS S&amp;S
          </h3>
          <p className="text-xs font-semibold text-[#00F0D1] italic">
            &ldquo;Ideas que conectan tu negocio al mundo.&rdquo;
          </p>
          <p className="text-[11px] text-slate-400">
            Desarrollado para: <strong className="text-slate-200">S&amp;S Web Studio</strong> · Por Josmar Puerta
          </p>
        </div>

        {/* Tarjeta de Contacto */}
        <div className="neo-inset rounded-2xl p-4 space-y-3 mb-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#00F0D1]" />
              Contacto Directo
            </span>
            <span className="text-xs font-mono font-bold text-white">0424-5104245</span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <a
              href="tel:04245104245"
              className="neo-surface flex items-center justify-center gap-1.5 py-2 px-3 text-white rounded-xl text-xs font-bold transition-colors border border-slate-700/60"
            >
              <Phone className="w-3.5 h-3.5 text-[#00F0D1]" />
              <span>Llamar</span>
            </a>
            <a
              href="https://wa.me/584245104245"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 py-2 px-3 bg-gradient-to-r from-[#00F0D1] to-[#00A3FF] text-[#19202D] rounded-xl text-xs font-black transition-all shadow-[0_0_15px_rgba(0,240,209,0.4)]"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Versión y Certificación */}
        <div className="flex items-center justify-between p-3 rounded-2xl neo-inset">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#00F0D1] shrink-0" />
            <span className="text-xs text-slate-300 font-medium">Control Financiero BCV</span>
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg neo-surface text-[#00F0D1] text-[11px] font-mono font-bold border border-[#00F0D1]/30">
            <Tag className="w-3 h-3 text-[#00F0D1]" />
            <span>v2.5.0 Actual</span>
          </div>
        </div>

        {/* Botón Cerrar */}
        <div className="mt-5">
          <button
            type="button"
            onClick={onClose}
            className="neo-surface w-full py-2.5 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer border border-slate-700 hover:border-slate-500"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
