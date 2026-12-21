import React, { useState, useEffect } from 'react';
import {
  Clock,
  RefreshCw,
  ArrowRight,
  Phone,
  Play,
  Pause,
  Snowflake,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import {
  HolidayLightsStrand,
  HollyCornerAccent,
  FestiveSnowfall,
} from '../common/ChristmasDecor.tsx';
import xmasPineGold4k from '../../assets/images/xmas_pine_gold_4k_1797840206190.jpg';
import xmasSkyline4k from '../../assets/images/xmas_skyline_4k_1797840202918.jpg';
import xmasChaletDusk4k from '../../assets/images/xmas_chalet_dusk_4k_1797840204507.jpg';

interface WelcomePortalProps {
  onEnterApp: () => void;
}

const BACKGROUND_IMAGES = [
  {
    src: xmasPineGold4k,
    label: 'Ramas de pino y ornamentos dorados',
  },
  {
    src: xmasSkyline4k,
    label: 'Ciudad iluminada en víspera de Navidad',
  },
  {
    src: xmasChaletDusk4k,
    label: 'Terraza invernal con corona navideña',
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
    <div className="min-h-screen w-full relative flex flex-col justify-between overflow-x-hidden bg-[#0E291D] text-white selection:bg-[#E6B84C] selection:text-[#1A241E]">
      {/* Fondos navideños en calidad 4K con transición suave */}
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
        {/* Velo sutil verde bosque para preservar nitidez 4K y legibilidad del banner */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E291D]/60 via-[#0E291D]/25 to-[#0E291D]/78" />
      </div>

      {/* Caída sutil de copos de nieve */}
      <FestiveSnowfall />

      {/* 1. BANNER / CINTILLO SUPERIOR NAVIDEÑO EN VERDE PINO (#143A2A) */}
      <header className="sticky top-0 z-30 w-full bg-[#143A2A]/95 border-b border-[#E6B84C]/30 text-white backdrop-blur-md shadow-md">
        <div className="px-3 sm:px-6 py-2.5">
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
                    <Clock className="w-3.5 h-3.5 text-[#E6B84C] shrink-0" />
                    <span className="font-mono text-white font-semibold tabular-nums">{formattedTime}</span>
                    <span className="text-white/35">·</span>
                    <span className="capitalize text-white/80">{formattedDate}</span>
                  </div>

                  <span className="text-white/30 select-none">·</span>

                  <div className="flex items-center gap-1.5">
                    <span className="text-white/80">Tasa BCV:</span>
                    <span className="font-mono font-bold text-[#E6B84C] tabular-nums">
                      Bs. {bcvRate.toFixed(2)} / USD
                    </span>
                  </div>

                  <span className="text-white/30 select-none">·</span>

                  <span className="text-white/90 font-medium inline-flex items-center gap-1.5">
                    <Snowflake className="w-3.5 h-3.5 text-[#E6B84C] shrink-0" />
                    <span>Finanzas S&amp;S · Felices Fiestas y Próspero Año Nuevo</span>
                  </span>
                </div>

                <span className="text-white/30 select-none">·</span>

                {/* Bloque 2 */}
                <div className="flex items-center gap-5 shrink-0" aria-hidden="true">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#E6B84C] shrink-0" />
                    <span className="font-mono text-white font-semibold tabular-nums">{formattedTime}</span>
                    <span className="text-white/35">·</span>
                    <span className="capitalize text-white/80">{formattedDate}</span>
                  </div>

                  <span className="text-white/30 select-none">·</span>

                  <div className="flex items-center gap-1.5">
                    <span className="text-white/80">Tasa BCV:</span>
                    <span className="font-mono font-bold text-[#E6B84C] tabular-nums">
                      Bs. {bcvRate.toFixed(2)} / USD
                    </span>
                  </div>

                  <span className="text-white/30 select-none">·</span>

                  <span className="text-white/90 font-medium inline-flex items-center gap-1.5">
                    <Snowflake className="w-3.5 h-3.5 text-[#E6B84C] shrink-0" />
                    <span>Finanzas S&amp;S · Felices Fiestas y Próspero Año Nuevo</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleManualRateRefresh}
                className="w-7 h-7 rounded-lg bg-[#1E5C3E] hover:bg-[#15452E] flex items-center justify-center text-white cursor-pointer transition-colors"
                title="Actualizar tasa BCV"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingRate ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setIsCintilloPaused(!isCintilloPaused)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-[#E6B84C] hover:text-[#1A241E] flex items-center justify-center text-white cursor-pointer transition-colors"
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
        </div>
        {/* Guirnalda de luces cálidas */}
        <HolidayLightsStrand />
      </header>

      {/* 2. BANNER CENTRAL DESTACADO CON ADORNOS NAVIDEÑOS Y BOTÓN DE INGRESO */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 py-10">
        <div className="relative w-full max-w-md rounded-3xl bg-[#0E291D]/80 backdrop-blur-md border border-[#E6B84C]/40 shadow-[0_24px_64px_rgba(0,0,0,0.58)] overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#B52328] via-[#E6B84C] to-[#1E5C3E]" />
          <HollyCornerAccent position="top-right" />
          <HollyCornerAccent position="top-left" />

          <div className="relative px-6 py-8 sm:px-9 sm:py-10 flex flex-col items-center text-center space-y-6">
            <div className="space-y-3">
              <div className="w-18 h-18 rounded-2xl overflow-hidden border-2 border-[#E6B84C] bg-[#143A2A] p-1 mx-auto shadow-[0_8px_24px_rgba(230,184,76,0.28)]">
                <img
                  src="/assets/aistudio/1793538153071_d5b55930.jpg"
                  alt="Logo Finanzas S&S"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>

              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#E6B84C] inline-flex items-center gap-1.5 mb-1">
                  <Snowflake className="w-3 h-3" />
                  <span>Edición Navideña</span>
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight drop-shadow-sm">
                  Finanzas <span className="text-[#E6B84C]">S&amp;S</span>
                </h1>
                <p className="text-xs sm:text-sm text-white/85 mt-1.5 leading-relaxed max-w-xs mx-auto">
                  Control de ingresos, egresos por categorías, deudas y tasa BCV en tiempo real
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onEnterApp}
              className="group w-full sm:w-auto min-w-[260px] inline-flex items-center justify-between gap-4 px-7 py-4 rounded-2xl bg-[#E6B84C] hover:bg-[#F0C866] text-[#1A241E] ring-4 ring-[#E6B84C]/25 transition-all duration-150 active:scale-[0.98] cursor-pointer shadow-[0_14px_38px_rgba(230,184,76,0.34)]"
            >
              <div className="text-left">
                <span className="block text-[11px] font-bold text-[#143A2A] uppercase tracking-wider">
                  Acceso directo
                </span>
                <span className="font-display block text-base sm:text-lg font-extrabold text-[#1A241E] tracking-tight">
                  Ingresar al Sistema
                </span>
              </div>

              <div className="w-10 h-10 rounded-xl bg-[#B52328] text-white flex items-center justify-center shrink-0 group-hover:translate-x-1 transition-transform shadow-sm">
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </div>
            </button>

            {/* Selector de fondos 4K navideños */}
            <div className="flex items-center gap-2 pt-1">
              {BACKGROUND_IMAGES.map((bg, idx) => (
                <button
                  key={bg.label}
                  type="button"
                  onClick={() => setCurrentBgIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    currentBgIndex === idx
                      ? 'w-8 bg-[#E6B84C]'
                      : 'w-2 bg-white/35 hover:bg-white/75'
                  }`}
                  aria-label={`Ver fondo navideño 4K ${idx + 1}: ${bg.label}`}
                />
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* 3. BANNER INFERIOR EN VERDE PINO (#143A2A) */}
      <footer className="relative z-30 w-full bg-[#143A2A]/95 border-t border-[#E6B84C]/25 px-4 sm:px-6 py-2.5 text-white backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 text-[11px] text-white/80">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/assets/aistudio/1793538153071_d5b55930.jpg"
              alt="Finanzas S&S"
              referrerPolicy="no-referrer"
              className="w-5 h-5 rounded-md object-cover border border-[#E6B84C]/50 shrink-0"
            />
            <span className="font-display font-bold text-white truncate">Finanzas S&amp;S</span>
            <span className="hidden sm:inline text-white/35">·</span>
            <span className="hidden sm:inline truncate">S&amp;S Web Studio</span>
          </div>

          <div className="flex items-center gap-3 shrink-0 font-mono">
            <a
              href="tel:04245104245"
              className="inline-flex items-center gap-1 text-white hover:text-[#E6B84C] transition-colors"
            >
              <Phone className="w-3 h-3 text-[#E6B84C]" />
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
