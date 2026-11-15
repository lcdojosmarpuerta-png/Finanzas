import React, { useRef } from 'react';
import { Upload, RotateCcw } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  allowUpload?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = false,
  allowUpload = false,
  className = '',
}) => {
  const { data, updateProfile } = useFinance();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const customLogo = data.profile.customLogoUrl;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          updateProfile({ customLogoUrl: reader.result });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetLogo = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateProfile({ customLogoUrl: '' });
  };

  const sizeMap = {
    sm: 'w-9 h-9 rounded-xl',
    md: 'w-12 h-12 rounded-2xl',
    lg: 'w-20 h-20 sm:w-24 sm:h-24 rounded-3xl',
    xl: 'w-28 h-28 sm:w-36 sm:h-36 rounded-[2rem]',
  };

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div className="relative group">
        <div
          className={`${sizeMap[size]} bg-slate-950 border-2 border-emerald-500/40 shadow-[0_12px_35px_rgba(0,0,0,0.8),0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center overflow-hidden relative transition-transform duration-300 group-hover:scale-[1.03]`}
        >
          <img
            src={customLogo || '/assets/aistudio/1793538153071_d5b55930.jpg'}
            alt="Logo Finanzas S&S"
            className="w-full h-full object-cover"
          />
        </div>

        {allowUpload && (
          <div className="mt-2 flex items-center justify-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-700 shadow-sm text-[11px] font-bold transition-all cursor-pointer active:scale-95"
              title="Adjuntar o cambiar imagen del logo"
            >
              <Upload className="w-3 h-3 text-emerald-400" />
              <span>{customLogo ? 'Cambiar Logo' : 'Adjuntar Logo'}</span>
            </button>
            {customLogo && (
              <button
                type="button"
                onClick={handleResetLogo}
                className="p-1 rounded-full bg-slate-900 hover:bg-red-950 text-red-400 border border-slate-800 shadow-sm text-[11px] transition-all cursor-pointer"
                title="Restaurar logo predeterminado"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {showText && (
        <div className="text-left">
          <div className="flex items-center gap-1.5">
            <span className="text-base sm:text-lg font-black tracking-tight text-white leading-none">
              FINANZAS <span className="text-emerald-400">S&amp;S</span>
            </span>
            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-700/60 uppercase">
              PRO
            </span>
          </div>
          <p className="text-[10px] sm:text-xs font-semibold text-slate-400 mt-0.5">
            Control de Ingresos y Egresos · BCV
          </p>
        </div>
      )}
    </div>
  );
};
