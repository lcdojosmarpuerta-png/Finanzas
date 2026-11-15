import React from 'react';
import { Phone, ShieldCheck, Tag } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-[#0B0F19]/95 border-t border-slate-800 pt-4 pb-28 sm:pb-28 md:pb-28 px-4 sm:px-8 mt-auto z-10 shadow-[0_-8px_25px_rgba(0,0,0,0.7)] transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
        {/* Logo + Slogan de la empresa */}
        <div className="flex items-center gap-3 flex-wrap justify-center md:justify-start">
          <div className="w-10 h-10 rounded-xl bg-slate-950 border border-emerald-500/40 p-0.5 shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
            <img
              src="/assets/aistudio/1793538153071_d5b55930.jpg"
              alt="Finanzas S&S"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-lg"
            />
          </div>
          <div className="text-left">
            <p className="text-xs sm:text-sm font-black text-white tracking-tight">
              FINANZAS S&amp;S · <span className="font-bold text-emerald-400">Control de Ingresos y Egresos</span>
            </p>
            <p className="text-[11px] text-slate-400">
              <strong>S&amp;S Web Studio · Josmar Puerta - Bnas/Vzla</strong>
            </p>
          </div>
        </div>

        {/* Contacto + Versión actual del sitio app */}
        <div className="flex items-center gap-2.5 sm:gap-3 text-xs text-slate-300 flex-wrap justify-center md:justify-end">
          <a
            href="tel:04245104245"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-400 hover:text-emerald-300 font-bold text-xs border border-emerald-500/40 transition-colors shadow-sm"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>0424-5104245</span>
          </a>

          <span className="text-slate-600 hidden sm:inline">·</span>

          <span className="hidden sm:flex items-center gap-1 font-semibold text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Control Financiero BCV
          </span>

          <span className="text-slate-600">·</span>

          {/* Versión actual del sitio app en el cintillo inferior */}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xl bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 font-mono text-[11px] font-bold shadow-xs">
            <Tag className="w-3 h-3 text-emerald-400" />
            <span>Versión 2.5.0 Actual</span>
          </span>
        </div>
      </div>
    </footer>
  );
};
