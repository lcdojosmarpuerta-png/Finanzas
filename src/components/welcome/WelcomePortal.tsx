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
import skyline4k from '../../assets/images/welcome_skyline_4k_1797414646499.jpg';
import horizon4k from '../../assets/images/welcome_horizon_glass_4k_1797414645178.jpg';
import abstractGold4k from '../../assets/images/welcome_abstract_gold_4k_1797414642808.jpg';

interface WelcomePortalProps {
  onEnterApp: () => void;
}

const BACKGROUND_IMAGES = [
  {
    src: skyline4k,
    label: 'Horizonte financiero nocturno',
  },
  {
    src: horizon4k,
    label: 'Vista panorámica minimalista',
  },
  {
    src: abstractGold4k,
    label: 'Arquitectura abstracta oro y ciruela',
  },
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
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const bgInterval = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % BACKGROUND_IMAGES.length);
    }, 7500);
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
    <div className="min-h-screen w-full relative flex flex-col justify-between overflow-x-hidden bg-[#231D27] text-white selection:bg-[#F2C057] selection:text-[#231D27]">
      {/* Fondos de pantalla en alta definición 4K con transición suave sin desenfoque */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {BACKGROUND_IMAGES.map((bg, index) => (
          <img
            key={bg.label}
            src={bg.src}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
              currentBgIndex === index ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        {/* Velo sutil de contraste para preservar nitidez 4K y legibilidad del banner */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#231D27]/55 via-[#231D27]/25 to-[#231D27]/75" />
      </div>

      {/* 1. BANNER / CINTILLO SUPERIOR EN TONO FIG (#4C3F54) */}
      <header className="sticky top-0 z-30 w-full bg-[#4C3F54]/92 border-b border-[#F2C057]/25 px-3 sm:px-6 py-2.5 text-white backdrop-blur-md shadow-md">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="relative flex-1 overflow-hidden py-0.5">
            <div
              className={`animate-cintillo ${
                isCintilloPaused ? 'cintillo-paused' : ''
              } flex items-center gap-8 text-xs text-white/95`}
            >
              {/* Bloque 1 */}
              <div className="flex items-center gap-5 shrink-0">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#F2C057] shrink-0" />
                  <span className="font-mono text-white font-semibold tabular-nums">{formattedTime}</span>
                  <span className="text-white/35">·</span>
                  <span className="capitalize text-white/80">{formattedDate}</span>
                </div>

                <span className="text-white/30 select-none">·</span>

                <div className="flex items-center gap-1.5">
                  <span className="text-white/80">Tasa BCV:</span>
                  <span className="font-mono font-bold text-[#F2C057] tabular-nums">
                    Bs. {bcvRate.toFixed(2)} / USD
                  </span>
                </div>

                <span className="text-white/30 select-none">·</span>

                <span className="text-white/85 font-medium">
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
                  <span className="capitalize text-white/80">{formattedDate}</span>
                </div>

                <span className="text-white/30 select-none">·</span>

                <div className="flex items-center gap-1.5">
                  <span className="text-white/80">Tasa BCV:</span>
                  <span className="font-mono font-bold text-[#F2C057] tabular-nums">
                    Bs. {bcvRate.toFixed(2)} / USD
                  </span>
                </div>

                <span className="text-white/30 select-none">·</span>

                <span className="text-white/85 font-medium">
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

      {/* 2. BANNER CENTRAL DESTACADO Y BOTÓN DE INGRESO */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl bg-[#231D27]/76 backdrop-blur-md border border-[#F2C057]/35 shadow-[0_24px_64px_rgba(0,0,0,0.55)] overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#486824] via-[#F2C057] to-[#D13525]" />

          <div className="px-6 py-8 sm:px-9 sm:py-10 flex flex-col items-center text-center space-y-6">
            <div className="space-y-3">
              <div className="w-18 h-18 rounded-2xl overflow-hidden border-2 border-[#F2C057] bg-[#4C3F54] p-1 mx-auto shadow-[0_8px_24px_rgba(242,192,87,0.28)]">
                <img
                  src="/assets/aistudio/1793538153071_d5b55930.jpg"
                  alt="Logo Finanzas S&S"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>

              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight drop-shadow-sm">
                  Finanzas <span className="text-[#F2C057]">S&amp;S</span>
                </h1>
                <p className="text-xs sm:text-sm text-white/85 mt-1.5 leading-relaxed max-w-xs mx-auto">
                  Control de ingresos, egresos por categorías, deudas y tasa BCV en tiempo real
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onEnterApp}
              className="group w-full sm:w-auto min-w-[260px] inline-flex items-center justify-between gap-4 px-7 py-4 rounded-2xl bg-[#F2C057] hover:bg-[#F7CE6D] text-[#231D27] ring-4 ring-[#F2C057]/25 transition-all duration-150 active:scale-[0.98] cursor-pointer shadow-[0_14px_38px_rgba(242,192,87,0.38)]"
            >
              <div className="text-left">
                <span className="block text-[11px] font-bold text-[#4C3F54] uppercase tracking-wider">
                  Acceso directo
                </span>
                <span className="font-display block text-base sm:text-lg font-extrabold text-[#231D27] tracking-tight">
                  Ingresar al Sistema
                </span>
              </div>

              <div className="w-10 h-10 rounded-xl bg-[#4C3F54] text-[#F2C057] flex items-center justify-center shrink-0 group-hover:translate-x-1 transition-transform shadow-sm">
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </div>
            </button>

            {/* Selector de fondos 4K */}
            <div className="flex items-center gap-2 pt-1">
              {BACKGROUND_IMAGES.map((bg, idx) => (
                <button
                  key={bg.label}
                  type="button"
                  onClick={() => setCurrentBgIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    currentBgIndex === idx
                      ? 'w-8 bg-[#F2C057]'
                      : 'w-2 bg-white/35 hover:bg-white/75'
                  }`}
                  aria-label={`Ver fondo 4K ${idx + 1}: ${bg.label}`}
                />
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* 3. BANNER INFERIOR EN TONO FIG (#4C3F54) */}
      <footer className="relative z-30 w-full bg-[#4C3F54]/92 border-t border-[#F2C057]/25 px-4 sm:px-6 py-2.5 text-white backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 text-[11px] text-white/80">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/assets/aistudio/1793538153071_d5b55930.jpg"
              alt="Finanzas S&S"
              referrerPolicy="no-referrer"
              className="w-5 h-5 rounded-md object-cover border border-[#F2C057]/50 shrink-0"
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
            <span className="text-white/75">v2.5</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
