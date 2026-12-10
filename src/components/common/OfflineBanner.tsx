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
        className="w-full bg-[#09184D] border-b border-white/10 px-4 py-1.5 flex items-center justify-between text-xs text-[#EDF2FA]"
      >
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between gap-3">
          <button
            onClick={() => setOfflineBannerDismissed(false)}
            className="flex items-center gap-2 font-medium hover:text-white transition-colors cursor-pointer text-left"
          >
            <WifiOff className="w-3.5 h-3.5 text-[#7B5BF2] shrink-0" />
            <span>
              Modo Offline · {storageStats.totalRecords} registros locales
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsOfflineStatusModalOpen(true)}
              className="text-[11px] text-[#7B5BF2] font-semibold hover:underline cursor-pointer"
            >
              Ver Estado
            </button>
            <button
              onClick={() => setOfflineBannerDismissed(false)}
              className="p-1 rounded text-[#EDF2FA]/70 hover:text-white transition-colors cursor-pointer"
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
      className="w-full bg-[#09184D] border-b border-white/10 px-4 sm:px-6 py-2.5 relative z-25"
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#7B5BF2] text-white flex items-center justify-center shrink-0">
            <WifiOff className="w-4 h-4" />
          </div>

          <div className="text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-white">Modo Sin Conexión</span>
              <span className="text-white/40">·</span>
              <span className="font-mono text-[#EDF2FA]/80 flex items-center gap-1">
                <HardDrive className="w-3 h-3 text-[#7B5BF2]" />
                {storageStats.totalRecords} registros locales
              </span>
              <span className="text-white/40">·</span>
              <span className="font-mono text-[#EDF2FA]/80">
                BCV: Bs. {bcvRate.toFixed(2)}
              </span>
            </div>
            {feedback && (
              <p className="text-[11px] text-[#EDF2FA] mt-0.5">{feedback}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
          <button
            onClick={handleCheckConnection}
            disabled={isChecking}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin text-[#7B5BF2]' : ''}`} />
            <span>{isChecking ? 'Comprobando...' : 'Reintentar'}</span>
          </button>

          <button
            onClick={() => setIsOfflineStatusModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#7B5BF2] hover:bg-[#6846E8] text-white text-xs font-semibold transition-all cursor-pointer"
          >
            Almacenamiento
          </button>

          <button
            onClick={() => setOfflineBannerDismissed(true)}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Minimizar aviso"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
