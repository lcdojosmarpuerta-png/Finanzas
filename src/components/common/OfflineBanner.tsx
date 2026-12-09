import React, { useState } from 'react';
import { WifiOff, RefreshCw, HardDrive, ChevronDown, ChevronUp } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';

export const OfflineBanner: React.FC = () => {
  const {
    effectiveIsOnline,
    checkConnectivity,
    storageStats,
    bcvRate,
    offlineBannerDismissed,
    setOfflineBannerDismissed,
    setIsOfflineStatusModalOpen,
  } = useFinance();

  const [isChecking, setIsChecking] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (effectiveIsOnline) {
    return null;
  }

  const handleCheckConnection = async () => {
    setIsChecking(true);
    setFeedback(null);
    const connected = await checkConnectivity();
    setIsChecking(false);
    if (!connected) {
      setFeedback('Aún sin conexión. Tus datos locales siguen disponibles.');
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  if (offlineBannerDismissed) {
    return (
      <aside
        aria-label="Aviso compacto de modo sin conexión"
        className="w-full bg-[#1A202B] border-b border-white/[0.06] px-4 py-1.5 flex items-center justify-between text-xs text-slate-300"
      >
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between gap-3">
          <button
            onClick={() => setOfflineBannerDismissed(false)}
            className="flex items-center gap-2 font-medium hover:text-white transition-colors cursor-pointer text-left"
          >
            <WifiOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>
              Modo Offline · {storageStats.totalRecords} registros locales
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsOfflineStatusModalOpen(true)}
              className="text-[11px] text-teal-300 hover:underline cursor-pointer"
            >
              Ver Estado
            </button>
            <button
              onClick={() => setOfflineBannerDismissed(false)}
              className="p-1 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Expandir aviso"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Aviso de modo sin conexión"
      className="w-full bg-[#1A202B] border-b border-white/[0.06] px-4 sm:px-6 py-2.5 relative z-25"
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
            <WifiOff className="w-4 h-4" />
          </div>

          <div className="text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-slate-100">Modo Sin Conexión</span>
              <span className="text-slate-500">·</span>
              <span className="font-mono text-slate-400 flex items-center gap-1">
                <HardDrive className="w-3 h-3 text-teal-300" />
                {storageStats.totalRecords} registros locales
              </span>
              <span className="text-slate-500">·</span>
              <span className="font-mono text-slate-400">
                BCV: Bs. {bcvRate.toFixed(2)}
              </span>
            </div>
            {feedback && (
              <p className="text-[11px] text-amber-300 mt-0.5">{feedback}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
          <button
            onClick={handleCheckConnection}
            disabled={isChecking}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg neo-circle text-slate-200 hover:text-white text-xs font-medium transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin text-teal-300' : ''}`} />
            <span>{isChecking ? 'Comprobando...' : 'Reintentar'}</span>
          </button>

          <button
            onClick={() => setIsOfflineStatusModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-teal-300/15 hover:bg-teal-300/25 border border-teal-300/30 text-teal-200 text-xs font-medium transition-all cursor-pointer"
          >
            Almacenamiento
          </button>

          <button
            onClick={() => setOfflineBannerDismissed(true)}
            className="p-1.5 rounded-lg neo-circle text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Minimizar aviso"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
