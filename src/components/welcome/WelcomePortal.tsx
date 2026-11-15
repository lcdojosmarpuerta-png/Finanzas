import React, { useState, useEffect } from 'react';
import {
  Clock,
  RefreshCw,
  ArrowRight,
  Phone,
  ShieldCheck,
  Play,
  Pause,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';

interface WelcomePortalProps {
  onEnterApp: () => void;
}

const BACKGROUND_IMAGES = [
  '/assets/aistudio/deb98bc0fa0f6684ab878cbea38f3d16_7b36b79a.jpg', // Dedo tocando interfaz tecnológica con circuitos
  '/assets/aistudio/765587e389328e851fb9b1a5528fec76_4b950d4b.jpg', // Tablet con gráficos financieros y analítica
  '/assets/aistudio/de30432d2b995a8805213c155ee5e47f_8b8519d6.jpg', // Manos sobre teclado con red de datos
];

export const WelcomePortal: React.FC<WelcomePortalProps> = ({ onEnterApp }) => {
  const { bcvRate, refreshBcvRate } = useFinance();

  // Reloj dinámico en tiempo real
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isCintilloPaused, setIsCintilloPaused] = useState(false);
  const [cintilloSpeed, setCintilloSpeed] = useState<'normal' | 'fast'>('normal');
  const [isRefreshingRate, setIsRefreshingRate] = useState(false);

  // Ciclo automático y manual de las 3 imágenes de fondo adjuntadas
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Transición suave entre las imágenes de fondo cada 7 segundos
  useEffect(() => {
    const bgInterval = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % BACKGROUND_IMAGES.length);
    }, 7000);
    return () => clearInterval(bgInterval);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString('es-VE', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const formattedDate = currentTime.toLocaleDateString('es-VE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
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
    <div className="min-h-screen w-full relative flex flex-col justify-between overflow-x-hidden bg-[#19202D] text-slate-100 selection:bg-[#00F0D1] selection:text-black">
      {/* 
        =========================================================
        IMÁGENES ADJUNTADAS COMO FONDO DINÁMICO
        Transición suave entre las 3 imágenes con viñeta oscura de alto contraste
        =========================================================
      */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {BACKGROUND_IMAGES.map((imgSrc, index) => (
          <div
            key={imgSrc}
            className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 ease-in-out scale-105 transform ${
              currentBgIndex === index ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ backgroundImage: `url('${imgSrc}')` }}
          />
        ))}

        {/* Overlay oscuro neomórfico y viñeta cinemática */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#19202D]/95 via-[#19202D]/85 to-[#131924]/95 backdrop-blur-[2px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#19202D]/60 to-[#19202D]/95" />
      </div>

      {/* 1. CINTILLO SUPERIOR ROTATIVO NEOMÓRFICO CON COLORES DE CONTRASTE */}
      <header className="sticky top-0 z-30 w-full bg-[#19202D]/90 backdrop-blur-xl border-b border-slate-800/80 shadow-[0_8px_30px_rgba(12,16,24,0.8)] px-2 sm:px-4 py-1.5 sm:py-2">
        <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-3">
          {/* Riel Rotativo */}
          <div className="relative flex-1 overflow-hidden rounded-2xl neo-inset py-1.5 sm:py-2">
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 sm:w-16 bg-gradient-to-r from-[#151B27] to-transparent z-10" />
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 sm:w-16 bg-gradient-to-l from-[#151B27] to-transparent z-10" />

            <div
              className={`${
                cintilloSpeed === 'fast' ? 'animate-cintillo-fast' : 'animate-cintillo'
              } ${isCintilloPaused ? 'cintillo-paused' : ''} flex items-center gap-8 px-4`}
            >
              {/* Bloque 1 */}
              <div className="flex items-center gap-6 shrink-0">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                  <Clock className="w-4 h-4 text-[#00F0D1] shrink-0" />
                  <span className="font-semibold text-slate-400">Fecha &amp; Hora:</span>
                  <span className="font-mono font-bold text-white tabular-nums">{formattedTime}</span>
                  <span className="text-slate-500">·</span>
                  <span className="capitalize font-medium text-slate-300">{formattedDate}</span>
                </div>

                <span className="text-[#00F0D1] font-bold select-none">•</span>

                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                  <RefreshCw className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="font-semibold text-slate-400">Tasa Oficial BCV:</span>
                  <span className="font-mono font-black text-slate-950 bg-[#00F0D1] px-2.5 py-0.5 rounded-lg shadow-[0_0_15px_rgba(0,240,209,0.5)] tabular-nums">
                    Bs. {bcvRate.toFixed(2)}
                  </span>
                  <span className="text-slate-400 text-xs">/ USD</span>
                </div>

                <span className="text-red-500 font-bold select-none">•</span>

                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <ShieldCheck className="w-4 h-4 text-[#00F0D1] shrink-0" />
                  <span>S&amp;S Web Studio · Plataforma de Inteligencia Financiera</span>
                </div>
              </div>

              <span className="text-[#00F0D1] font-bold select-none">•</span>

              {/* Bloque 2 (Duplicado para rotación continua) */}
              <div className="flex items-center gap-6 shrink-0" aria-hidden="true">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                  <Clock className="w-4 h-4 text-[#00F0D1] shrink-0" />
                  <span className="font-semibold text-slate-400">Fecha &amp; Hora:</span>
                  <span className="font-mono font-bold text-white tabular-nums">{formattedTime}</span>
                  <span className="text-slate-500">·</span>
                  <span className="capitalize font-medium text-slate-300">{formattedDate}</span>
                </div>

                <span className="text-[#00F0D1] font-bold select-none">•</span>

                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                  <RefreshCw className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="font-semibold text-slate-400">Tasa Oficial BCV:</span>
                  <span className="font-mono font-black text-slate-950 bg-[#00F0D1] px-2.5 py-0.5 rounded-lg shadow-[0_0_15px_rgba(0,240,209,0.5)] tabular-nums">
                    Bs. {bcvRate.toFixed(2)}
                  </span>
                  <span className="text-slate-400 text-xs">/ USD</span>
                </div>

                <span className="text-red-500 font-bold select-none">•</span>

                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <ShieldCheck className="w-4 h-4 text-[#00F0D1] shrink-0" />
                  <span>S&amp;S Web Studio · Plataforma de Inteligencia Financiera</span>
                </div>
              </div>
            </div>
          </div>

          {/* Controles del cintillo */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleManualRateRefresh}
              className="neo-circle w-9 h-9 flex items-center justify-center text-[#00F0D1] hover:text-white transition-all cursor-pointer"
              title="Actualizar tasa BCV"
              aria-label="Actualizar tasa BCV"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingRate ? 'animate-spin text-[#00F0D1]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setIsCintilloPaused(!isCintilloPaused)}
              className="neo-circle w-9 h-9 flex items-center justify-center text-slate-300 hover:text-white transition-all cursor-pointer"
              title={isCintilloPaused ? 'Reanudar cintillo' : 'Pausar cintillo'}
              aria-label={isCintilloPaused ? 'Reanudar cintillo' : 'Pausar cintillo'}
            >
              {isCintilloPaused ? (
                <Play className="w-3.5 h-3.5 fill-current text-[#00F0D1]" />
              ) : (
                <Pause className="w-3.5 h-3.5 fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setCintilloSpeed(cintilloSpeed === 'normal' ? 'fast' : 'normal')}
              className="neo-circle w-9 h-9 flex items-center justify-center text-[#00F0D1] text-[11px] font-mono font-bold transition-all cursor-pointer"
              title="Cambiar velocidad de rotación"
            >
              {cintilloSpeed === 'normal' ? '1x' : '1.5x'}
            </button>
          </div>
        </div>
      </header>

      {/* 
        =========================================================
        2. PANTALLA CENTRAL:
        Rediseño neomórfico del botón de ingreso inspirado en el diseño adjunto
        Con superficie suave extruida, resplandor turquesa #00F0D1 y logo S&S
        =========================================================
      */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="relative group">
          {/* Halo de resplandor neón animado exterior */}
          <div className="absolute -inset-2 bg-gradient-to-r from-[#00F0D1]/60 via-[#0099FF]/40 to-[#00F0D1]/60 rounded-[36px] blur-2xl opacity-60 group-hover:opacity-100 transition duration-500 group-hover:duration-200 animate-pulse" />

          {/* Botón Principal Neomórfico Moderno con el Logo Adjuntado */}
          <button
            type="button"
            onClick={onEnterApp}
            className="neo-surface relative inline-flex items-center justify-center gap-3.5 sm:gap-5 px-8 sm:px-14 py-4 sm:py-5 rounded-3xl border border-[#00F0D1]/40 text-white font-extrabold text-lg sm:text-2xl tracking-wider transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] cursor-pointer overflow-hidden shadow-[9px_9px_22px_rgba(10,13,20,0.9),-7px_-7px_18px_rgba(45,57,80,0.35)]"
          >
            {/* Shimmer de luz diagonal al hover */}
            <div className="pointer-events-none absolute -inset-full top-0 bg-gradient-to-r from-transparent via-[#00F0D1]/10 to-transparent -skew-x-12 group-hover:animate-[shimmer_1.5s_infinite]" />

            {/* Logo adjuntado Finanzas S&S integrado en el botón */}
            <div className="w-12 h-12 sm:w-15 sm:h-15 rounded-2xl overflow-hidden border-2 border-[#00F0D1]/80 bg-[#151B27] p-0.5 shrink-0 shadow-[0_0_20px_rgba(0,240,209,0.4)]">
              <img
                src="/assets/aistudio/1793538153071_d5b55930.jpg"
                alt="Logo Finanzas S&S"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-xl"
              />
            </div>

            <div className="text-left">
              <span className="block text-[11px] font-mono tracking-widest uppercase text-[#00F0D1] font-bold">
                Finanzas S&amp;S
              </span>
              <span className="block text-xl sm:text-2xl font-black text-white tracking-tight drop-shadow-md">
                Ingresar al Sistema
              </span>
            </div>

            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-[#00F0D1] to-[#00A3FF] text-[#19202D] flex items-center justify-center shrink-0 ml-1 sm:ml-2 group-hover:translate-x-1.5 transition-transform duration-200 shadow-[0_0_20px_rgba(0,240,209,0.8)]">
              <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[3]" />
            </div>
          </button>
        </div>

        {/* Indicadores de galería de fondo (para ver cuál de las 3 imágenes está activa) */}
        <div className="flex items-center gap-2 mt-8 z-10 neo-inset px-3 py-1.5 rounded-full">
          {BACKGROUND_IMAGES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentBgIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                currentBgIndex === idx
                  ? 'w-8 bg-[#00F0D1] shadow-[0_0_12px_rgba(0,240,209,0.8)]'
                  : 'w-2 bg-slate-600 hover:bg-slate-400'
              }`}
              title={`Fondo ${idx + 1}`}
              aria-label={`Ver fondo ${idx + 1}`}
            />
          ))}
        </div>
      </main>

      {/* 
        =========================================================
        3. CINTILLO INFERIOR REDISEÑADO:
        Neomórfico, ultra-delgado con contrastes luminosos
        =========================================================
      */}
      <footer className="relative z-30 w-full bg-[#19202D]/95 backdrop-blur-xl border-t border-slate-800 shadow-[0_-10px_30px_rgba(12,16,24,0.8)] px-3 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex flex-col xs:flex-row items-center justify-between gap-2 sm:gap-4 text-xs">
          {/* Logo y Slogan compacto */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden border border-[#00F0D1]/50 bg-[#151B27] p-0.5 shadow-sm flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/1793538153071_d5b55930.jpg"
                alt="Finanzas S&S"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-md"
              />
            </div>
            <p className="text-[11px] sm:text-xs font-black text-white tracking-tight truncate">
              FINANZAS S&amp;S
            </p>
            <span className="text-[#00F0D1] hidden md:inline">·</span>
            <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium truncate hidden md:inline">
              Ideas que conectan tu negocio al mundo.
            </p>
          </div>

          {/* Contacto y Versión actual */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a
              href="tel:04245104245"
              className="neo-surface inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[#00F0D1] hover:text-white border border-[#00F0D1]/30 text-[10px] sm:text-xs font-mono font-bold transition-all shadow-sm"
              title="Contacto S&S Web Studio"
            >
              <Phone className="w-3 h-3 text-[#00F0D1] shrink-0" />
              <span>0424-5104245</span>
            </a>

            <div className="neo-surface inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-slate-800 text-[10px] sm:text-xs font-mono font-bold text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00F0D1] shadow-[0_0_8px_rgba(0,240,209,0.8)] shrink-0" />
              <span>v2.5.0 Actual</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
