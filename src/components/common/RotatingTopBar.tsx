import React, { useState, useEffect } from 'react';
import { Clock, RefreshCw, Play, Pause } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';

export const RotatingTopBar: React.FC = () => {
  const { bcvRate, refreshBcvRate } = useFinance();

  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isPaused, setIsPaused] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString('es-VE', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const formattedDate = currentTime.toLocaleDateString('es-VE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleRefreshRate = async () => {
    setIsRefreshing(true);
    try {
      await refreshBcvRate();
    } catch {
      // ignore
    }
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <div className="w-full bg-[#09184D] border-b border-white/10 px-3 sm:px-6 py-1.5">
      <div className="max-w-5xl mx-auto flex items-center gap-2.5">
        {/* Riel rotativo continuo */}
        <div className="relative flex-1 overflow-hidden py-0.5">
          <div
            className={`animate-cintillo ${
              isPaused ? 'cintillo-paused' : ''
            } flex items-center gap-8 text-xs text-white/90`}
          >
            {/* Bloque 1 */}
            <div className="flex items-center gap-5 shrink-0">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#0066FF] shrink-0" />
                <span className="font-mono text-white font-semibold tabular-nums">{formattedTime}</span>
                <span className="text-white/40">·</span>
                <span className="capitalize text-[#EDF2FA]/80">{formattedDate}</span>
              </div>

              <span className="text-white/40 select-none">·</span>

              <div className="flex items-center gap-1.5">
                <span className="text-[#EDF2FA]/80">Tasa Oficial BCV:</span>
                <span className="font-mono font-bold text-white bg-[#0066FF] px-2 py-0.5 rounded-md tabular-nums">
                  Bs. {bcvRate.toFixed(2)} / USD
                </span>
              </div>

              <span className="text-white/40 select-none">·</span>

              <span className="text-[#EDF2FA]/80">
                Finanzas S&amp;S · Control de Ingresos, Egresos &amp; Obligaciones
              </span>
            </div>

            <span className="text-white/40 select-none">·</span>

            {/* Bloque 2 (Duplicado para rotación continua) */}
            <div className="flex items-center gap-5 shrink-0" aria-hidden="true">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#0066FF] shrink-0" />
                <span className="font-mono text-white font-semibold tabular-nums">{formattedTime}</span>
                <span className="text-white/40">·</span>
                <span className="capitalize text-[#EDF2FA]/80">{formattedDate}</span>
              </div>

              <span className="text-white/40 select-none">·</span>

              <div className="flex items-center gap-1.5">
                <span className="text-[#EDF2FA]/80">Tasa Oficial BCV:</span>
                <span className="font-mono font-bold text-white bg-[#0066FF] px-2 py-0.5 rounded-md tabular-nums">
                  Bs. {bcvRate.toFixed(2)} / USD
                </span>
              </div>

              <span className="text-white/40 select-none">·</span>

              <span className="text-[#EDF2FA]/80">
                Finanzas S&amp;S · Control de Ingresos, Egresos &amp; Obligaciones
              </span>
            </div>
          </div>
        </div>

        {/* Controles minimalistas del cintillo (#0066FF) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleRefreshRate}
            className="w-6 h-6 rounded-md bg-[#0066FF] hover:bg-[#0052CC] flex items-center justify-center text-white cursor-pointer transition-colors"
            title="Actualizar tasa BCV"
            aria-label="Actualizar tasa BCV"
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setIsPaused(!isPaused)}
            className="w-6 h-6 rounded-md bg-white/10 hover:bg-[#0066FF] flex items-center justify-center text-white cursor-pointer transition-colors"
            title={isPaused ? 'Reanudar cintillo' : 'Pausar cintillo'}
            aria-label={isPaused ? 'Reanudar cintillo' : 'Pausar cintillo'}
          >
            {isPaused ? (
              <Play className="w-3 h-3" />
            ) : (
              <Pause className="w-3 h-3" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
