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
    <div className="min-h-screen w-full relative flex flex-col justify-between overflow-x-hidden bg-[#4C3F54] text-white selection:bg-[#F2C057] selection:text-[#231D27]">
      {/* Fondo dinámico con imágenes adjuntadas y velo elegante Fig (#4C3F54) */}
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
        <div className="absolute inset-0 bg-gradient-to-b from-[#4C3F54]/85 via-[#4C3F54]/75 to-[#33293A]/90 backdrop-blur-[2px]" />
      </div>

      {/* 1. CINTILLO SUPERIOR EN TONO FIG (#4C3F54) */}
      <header className="sticky top-0 z-30 w-full bg-[#4C3F54]/95 border-b border-white/10 px-3 sm:px-6 py-2 text-white backdrop-blur-sm">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="relative flex-1 overflow-hidden py-1">
            <div
              className={`animate-cintillo ${
                isCintilloPaused ? 'cintillo-paused' : ''
              } flex items-center gap-8 text-xs text-white/90`}
            >
              {/* Bloque 1 */}
              <div className="flex items-center gap-5 shrink-0">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#F2C057] shrink-0" />
                  <span className="font-mono text-white font-semibold tabular-nums">{formattedTime}</span>
                  <span className="text-white/35">·</span>
                  <span className="capitalize text-white/75">{formattedDate}</span>
                </div>

                <span className="text-white/30 select-none">·</span>

                <div className="flex items-center gap-1.5">
                  <span className="text-white/75">Tasa BCV:</span>
                  <span className="font-mono font-bold text-[#F2C057] tabular-nums">
                    Bs. {bcvRate.toFixed(2)} / USD
                  </span>
                </div>

                <span className="text-white/30 select-none">·</span>

                <span className="text-white/75">
                  Finanzas S&amp;S · Gestión Financiera Moderna
                </span>
              </div>

              <span className="text-white/30 select-none">·</span>

              {/* Bloque 2 */}
              <div className="flex items-center gap-5 shrink-0" aria-hidden="true">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#F2C057] shrink-0" />
                  <span className="font-mono text-white font-semibold tabular-nums">{formattedTime}</span>
                  <span className="text-white/35">·</span>
                  <span className="capitalize text-white/75">{formattedDate}</span>
                </div>

                <span className="text-white/30 select-none">·</span>

                <div className="flex items-center gap-1.5">
                  <span className="text-white/75">Tasa BCV:</span>
                  <span className="font-mono font-bold text-[#F2C057] tabular-nums">
                    Bs. {bcvRate.toFixed(2)} / USD
                  </span>
                </div>

                <span className="text-white/30 select-none">·</span>

                <span className="text-white/75">
                  Finanzas S&amp;S · Gestión Financiera Moderna
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleManualRateRefresh}
              className="w-7 h-7 rounded-lg bg-[#486824] hover:bg-[#39531C] flex items-center justify-center text-white cursor-pointer transition-colors"
              title="Actualizar tasa BCV"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingRate ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setIsCintilloPaused(!isCintilloPaused)}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-[#F2C057] hover:text-[#231D27] flex items-center justify-center text-white cursor-pointer transition-colors"
              title={isCintilloPaused ? 'Reanudar' : 'Pausar'}
            >
              {isCintilloPaused ? (
                <Play className="w-3 h-3" />
              ) : (
                <Pause className="w-3 h-3" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 2. BOTÓN DE INGRESO MODERNO */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-10">
        <div className="flex flex-col items-center text-center max-w-md w-full space-y-6">
          <div className="space-y-2">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#F2C057]/70 bg-[#4C3F54] p-1 mx-auto shadow-xl">
              <img
                src="/assets/aistudio/1793538153071_d5b55930.jpg"
                alt="Logo Finanzas S&S"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-xl"
              />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Finanzas <span className="text-[#F2C057]">S&amp;S</span>
            </h1>
            <p className="text-xs sm:text-sm text-white/80">
              Control de ingresos, egresos por categorías, deudas y tasa BCV
            </p>
          </div>

          <button
            type="button"
            onClick={onEnterApp}
            className="group relative inline-flex items-center justify-between gap-4 px-7 py-4 rounded-2xl bg-[#F2C057] hover:bg-[#E0AD42] text-[#231D27] transition-all duration-150 active:scale-[0.98] cursor-pointer shadow-[0_14px_34px_rgba(35,29,39,0.4)]"
          >
            <div className="text-left">
              <span className="block text-[11px] font-semibold text-[#4C3F54]">
                Acceso directo
              </span>
              <span className="font-display block text-base sm:text-lg font-extrabold text-[#231D27] tracking-tight">
                Ingresar al Sistema
              </span>
            </div>

            <div className="w-10 h-10 rounded-xl bg-[#4C3F54] text-[#F2C057] flex items-center justify-center shrink-0 group-hover:translate-x-1 transition-transform">
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </div>
          </button>

          {/* Indicadores de fondo */}
          <div className="flex items-center gap-2 pt-2">
            {BACKGROUND_IMAGES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentBgIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  currentBgIndex === idx
                    ? 'w-7 bg-[#F2C057]'
                    : 'w-1.5 bg-white/35 hover:bg-white/70'
                }`}
                aria-label={`Ver fondo ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </main>

      {/* 3. CINTILLO INFERIOR EN TONO FIG (#4C3F54) */}
      <footer className="relative z-30 w-full bg-[#4C3F54]/95 border-t border-white/10 px-4 sm:px-6 py-2.5 text-white backdrop-blur-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 text-[11px] text-white/75">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/assets/aistudio/1793538153071_d5b55930.jpg"
              alt="Finanzas S&S"
              referrerPolicy="no-referrer"
              className="w-5 h-5 rounded-md object-cover border border-[#F2C057]/40 shrink-0"
            />
            <span className="font-display font-bold text-white truncate">Finanzas S&amp;S</span>
            <span className="hidden sm:inline text-white/35">·</span>
            <span className="hidden sm:inline truncate">S&amp;S Web Studio</span>
          </div>

          <div className="flex items-center gap-3 shrink-0 font-mono">
            <a
              href="tel:04245104245"
              className="inline-flex items-center gap-1 text-white hover:text-[#F2C057] transition-colors"
            >
              <Phone className="w-3 h-3 text-[#F2C057]" />
              <span>0424-5104245</span>
            </a>
            <span className="text-white/35">·</span>
            <span className="text-white/70">v2.5</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
