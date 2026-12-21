import React from 'react';
import { X, Phone, MessageSquare, ShieldCheck, Info } from 'lucide-react';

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
        className="fixed inset-0 bg-[#1A241E]/65 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative bg-white border border-[#143A2A]/15 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-150">
        {/* Header Fig #143A2A */}
        <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#E6B84C] text-[#1A241E] flex items-center justify-center">
              <Info className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-sm sm:text-base font-bold text-white tracking-tight">
                Información de la App
              </h2>
              <p className="text-[11px] text-white/75">
                Datos corporativos y versión del sistema
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 text-white w-8 h-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {/* Logo oficial de Finanzas S&S */}
          <div className="neo-inset rounded-xl p-3 flex items-center justify-center mb-4 overflow-hidden">
            <img
              src="/assets/aistudio/1793538153071_d5b55930.jpg"
              alt="Logo Finanzas S&S"
              referrerPolicy="no-referrer"
              className="w-full max-h-44 object-contain rounded-lg"
            />
          </div>

          {/* Datos de la empresa y slogan */}
          <div className="text-center space-y-1 mb-5">
            <h3 className="font-display text-lg font-bold text-[#1A241E] tracking-tight">
              Finanzas S&amp;S
            </h3>
            <p className="text-xs text-[#1E5C3E] font-semibold italic">
              &ldquo;Ideas que conectan tu negocio al mundo.&rdquo;
            </p>
            <p className="text-[11px] text-[#5C6760]">
              Desarrollado para <strong className="text-[#1A241E]">S&amp;S Web Studio</strong> · Josmar Puerta
            </p>
          </div>

          {/* Tarjeta de Contacto */}
          <div className="neo-inset rounded-xl p-4 space-y-3 mb-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1A241E] flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#143A2A]" />
                Contacto Directo
              </span>
              <span className="text-xs font-mono font-bold text-[#1A241E]">0424-5104245</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href="tel:04245104245"
                className="bg-white border border-[#143A2A]/12 flex items-center justify-center gap-1.5 py-2 px-3 text-[#1A241E] hover:border-[#143A2A]/45 rounded-xl text-xs font-bold transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#143A2A]" />
                <span>Llamar</span>
              </a>
              <a
                href="https://wa.me/584245104245"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2 px-3 bg-[#1E5C3E] hover:bg-[#15452E] text-white rounded-xl text-xs font-bold transition-all shadow-xs"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Versión y Certificación */}
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl neo-inset text-xs">
            <div className="flex items-center gap-2 text-[#1A241E] font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#1E5C3E] shrink-0" />
              <span>Control Financiero BCV</span>
            </div>
            <span className="font-mono text-[11px] text-[#143A2A] font-bold">
              v2.5.0
            </span>
          </div>

          {/* Botón Cerrar */}
          <div className="mt-4">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 bg-[#143A2A] hover:bg-[#0E291D] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
