import React, { useState, useEffect } from 'react';
import {
  Clock,
  RefreshCw,
  ArrowRight,
  Phone,
  Play,
  Pause,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';

interface WelcomePortalProps {
  onEnterApp: () => void;
}

const BACKGROUND_IMAGES = [
  '/assets/aistudio/deb98bc0fa0f6684ab878cbea38f3d16_7b36b79a.jpg',
  '/assets/aistudio/765587e389328e851fb9b1a5528fec76_4b950d4b.jpg',
  '/assets/aistudio/de30432d2b995a8805213c155ee5e47f_8b8519d6.jpg',
];

export const WelcomePortal: React.FC<WelcomePortalProps> = ({ onEnterApp }) => {
  const { bcvRate, refreshBcvRate } = useFinance();

  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isCintilloPaused, setIsCintilloPaused] = useState(false);
  const [isRefreshingRate, setIsRefreshingRate] = useState(false);
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const bgInterval = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % BACKGROUND_IMAGES.length);
    }, 7000);
    return () => clearInterval(bgInterval);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString('es-VE', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const formattedDate = currentTime.toLocaleDateString('es-VE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleManualRateRefresh = async () => {
    setIsRefreshingRate(true);
    try {
      await refreshBcvRate();
    } catch {
      // ignore
    }
    setTimeout(() => setIsRefreshingRate(false), 600);
  };

  return (
    <div className="min-h-screen w-full relative flex flex-col justify-between overflow-x-hidden bg-[#13171F] text-slate-100 selection:bg-teal-300 selection:text-[#13171F]">
      {/* Fondo dinámico con filtro suave y minimalista */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {BACKGROUND_IMAGES.map((imgSrc, index) => (
          <div
            key={imgSrc}
            className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 ease-in-out ${
              currentBgIndex === index ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ backgroundImage: `url('${imgSrc}')` }}
          />
        ))}
        <div className="absolute inset-0 bg-[#13171F]/85 backdrop-blur-[2px]" />
      </div>

      {/* 1. CINTILLO SUPERIOR MINIMALISTA */}
      <header className="sticky top-0 z-30 w-full bg-[#13171F]/80 backdrop-blur-md border-b border-white/[0.06] px-3 sm:px-6 py-2">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="relative flex-1 overflow-hidden py-1">
            <div
              className={`animate-cintillo ${
                isCintilloPaused ? 'cintillo-paused' : ''
              } flex items-center gap-8 text-xs text-slate-300`}
            >
              {/* Bloque 1 */}
              <div className="flex items-center gap-5 shrink-0">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                  <span className="font-mono text-slate-200 tabular-nums">{formattedTime}</span>
                  <span className="text-slate-500">·</span>
                  <span className="capitalize text-slate-400">{formattedDate}</span>
                </div>

                <span className="text-slate-600 select-none">·</span>

                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400">Tasa BCV:</span>
                  <span className="font-mono font-semibold text-teal-300 tabular-nums">
                    Bs. {bcvRate.toFixed(2)} / USD
                  </span>
                </div>

                <span className="text-slate-600 select-none">·</span>

                <span className="text-slate-400">
                  Finanzas S&amp;S · Gestión Financiera Minimalista
                </span>
              </div>

              <span className="text-slate-600 select-none">·</span>

              {/* Bloque 2 */}
              <div className="flex items-center gap-5 shrink-0" aria-hidden="true">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                  <span className="font-mono text-slate-200 tabular-nums">{formattedTime}</span>
                  <span className="text-slate-500">·</span>
                  <span className="capitalize text-slate-400">{formattedDate}</span>
                </div>

                <span className="text-slate-600 select-none">·</span>

                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400">Tasa BCV:</span>
                  <span className="font-mono font-semibold text-teal-300 tabular-nums">
                    Bs. {bcvRate.toFixed(2)} / USD
                  </span>
                </div>

                <span className="text-slate-600 select-none">·</span>

                <span className="text-slate-400">
                  Finanzas S&amp;S · Gestión Financiera Minimalista
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleManualRateRefresh}
              className="w-7 h-7 rounded-lg neo-circle flex items-center justify-center text-slate-300 hover:text-teal-300 cursor-pointer"
              title="Actualizar tasa BCV"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingRate ? 'animate-spin text-teal-300' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setIsCintilloPaused(!isCintilloPaused)}
              className="w-7 h-7 rounded-lg neo-circle flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              title={isCintilloPaused ? 'Reanudar' : 'Pausar'}
            >
              {isCintilloPaused ? (
                <Play className="w-3 h-3 text-teal-300" />
              ) : (
                <Pause className="w-3 h-3" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 2. BOTÓN DE INGRESO MINIMALISTA Y SUAVE */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8">
        <button
          type="button"
          onClick={onEnterApp}
          className="group relative inline-flex items-center gap-4 px-6 sm:px-8 py-4 rounded-2xl bg-[#1A202B]/90 backdrop-blur-md border border-white/10 hover:border-teal-300/40 text-slate-100 transition-all duration-200 hover:bg-[#1F2735] active:scale-[0.99] cursor-pointer shadow-[0_8px_30px_rgba(0,0,0,0.3)]"
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden border border-white/10 bg-[#13171F] p-0.5 shrink-0">
            <img
              src="/assets/aistudio/1793538153071_d5b55930.jpg"
              alt="Logo Finanzas S&S"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-lg"
            />
          </div>

          <div className="text-left pr-2">
            <span className="block text-[11px] font-medium tracking-wider uppercase text-teal-300/90">
              Finanzas S&amp;S
            </span>
            <span className="block text-base sm:text-lg font-semibold text-white tracking-tight">
              Ingresar al Sistema
            </span>
          </div>

          <div className="w-9 h-9 rounded-xl bg-teal-300/15 border border-teal-300/30 text-teal-300 flex items-center justify-center shrink-0 group-hover:translate-x-1 transition-transform">
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>

        {/* Indicadores minimalistas de imagen de fondo */}
        <div className="flex items-center gap-2 mt-6 z-10">
          {BACKGROUND_IMAGES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentBgIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                currentBgIndex === idx
                  ? 'w-6 bg-teal-300'
                  : 'w-1.5 bg-slate-600 hover:bg-slate-400'
              }`}
              aria-label={`Ver fondo ${idx + 1}`}
            />
          ))}
        </div>
      </main>

      {/* 3. CINTILLO INFERIOR MINIMALISTA */}
      <footer className="relative z-30 w-full bg-[#13171F]/85 backdrop-blur-md border-t border-white/[0.06] px-4 sm:px-6 py-2">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 text-[11px] text-slate-400">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/assets/aistudio/1793538153071_d5b55930.jpg"
              alt="Finanzas S&S"
              referrerPolicy="no-referrer"
              className="w-5 h-5 rounded-md object-cover border border-white/10 shrink-0"
            />
            <span className="font-medium text-slate-200 truncate">Finanzas S&amp;S</span>
            <span className="hidden sm:inline text-slate-600">·</span>
            <span className="hidden sm:inline truncate">S&amp;S Web Studio</span>
          </div>

          <div className="flex items-center gap-3 shrink-0 font-mono">
            <a
              href="tel:04245104245"
              className="inline-flex items-center gap-1 text-slate-300 hover:text-teal-300 transition-colors"
            >
              <Phone className="w-3 h-3 text-teal-300" />
              <span>0424-5104245</span>
            </a>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400">v2.5</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
