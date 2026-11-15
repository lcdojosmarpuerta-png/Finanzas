import React, { useState } from 'react';
import {
  Wifi,
  WifiOff,
  HardDrive,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  X,
  Database,
  TrendingUp,
  TrendingDown,
  Landmark,
  HandCoins,
  Tag,
  Clock,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  FileJson,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { formatUSD } from '../../services/bcvService.ts';

export const OfflineStatusModal: React.FC = () => {
  const {
    isOfflineStatusModalOpen,
    setIsOfflineStatusModalOpen,
    effectiveIsOnline,
    isOnline,
    isSimulatingOffline,
    toggleSimulateOffline,
    checkConnectivity,
    storageStats,
    data,
    bcvRate,
    netAvailableBalanceUSD,
    setIsBackupModalOpen,
  } = useFinance();

  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  if (!isOfflineStatusModalOpen) return null;

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    const ok = await checkConnectivity();
    setIsTesting(false);
    if (ok) {
      setTestResult('¡Conexión verificada con éxito! El sistema tiene acceso a internet.');
    } else {
      setTestResult(
        isSimulatingOffline
          ? 'Modo simulación offline activo: el sistema opera 100% con LocalStorage.'
          : 'Sin acceso a internet detectado. Todos los datos locales permanecen disponibles para consulta.'
      );
    }
  };

  const formattedSavedDate = new Date(storageStats.lastSavedAt).toLocaleString('es-VE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={() => setIsOfflineStatusModalOpen(false)}
      />

      {/* Modal Card */}
      <div className="relative neo-surface rounded-3xl w-full max-w-xl p-5 sm:p-7 z-10 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                effectiveIsOnline
                  ? 'bg-[#00F0D1]/10 border-[#00F0D1]/30 text-[#00F0D1]'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              }`}
            >
              {effectiveIsOnline ? (
                <Wifi className="w-5 h-5 stroke-[2.2]" />
              ) : (
                <WifiOff className="w-5 h-5 stroke-[2.2] animate-pulse" />
              )}
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
                Estado de Red & Almacenamiento Local
              </h3>
              <p className="text-xs text-slate-400">
                Disponibilidad de datos y persistencia offline garantizada
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsOfflineStatusModalOpen(false)}
            className="w-9 h-9 rounded-full neo-circle flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Network & LocalStorage Status Hero */}
        <div className="mt-4 space-y-4">
          <div
            className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${
              effectiveIsOnline
                ? 'bg-[#00F0D1]/5 border-[#00F0D1]/20 text-slate-200'
                : 'bg-amber-950/25 border-amber-500/30 text-amber-200'
            }`}
          >
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    effectiveIsOnline ? 'bg-[#00F0D1] animate-pulse' : 'bg-amber-400 animate-ping'
                  }`}
                />
                <span className="text-xs font-bold uppercase tracking-wider text-[#00F0D1]">
                  {effectiveIsOnline ? 'Conexión a Internet Activa' : 'Modo Sin Conexión (Offline)'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {effectiveIsOnline
                  ? 'El sistema está conectado a internet para consultar en tiempo real las tasas oficiales del BCV.'
                  : 'No hay conexión a internet disponible. Todos los datos están seguros y puedes consultar saldos, movimientos y emitir reportes normalmente.'}
              </p>
            </div>

            <button
              onClick={handleTestConnection}
              disabled={isTesting}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl neo-surface text-white text-xs font-semibold shrink-0 hover:text-[#00F0D1] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin text-[#00F0D1]' : ''}`} />
              <span>{isTesting ? 'Probando...' : 'Probar'}</span>
            </button>
          </div>

          {testResult && (
            <div className="p-3 rounded-xl neo-inset text-xs text-slate-200 font-mono animate-in fade-in duration-200">
              {testResult}
            </div>
          )}

          {/* LocalStorage Health & Stats Box */}
          <div className="neo-inset rounded-2xl p-4.5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-[#00F0D1]" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Persistencia LocalStorage (Navegador)
                </span>
              </div>
              <span className="text-[11px] font-mono text-[#00F0D1] flex items-center gap-1 bg-[#00F0D1]/10 px-2 py-0.5 rounded-full border border-[#00F0D1]/20">
                <CheckCircle2 className="w-3 h-3" />
                {storageStats.isLocalStorageSupported ? '100% Operativo' : 'No disponible'}
              </span>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div className="neo-surface p-2.5 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                  Registros
                </span>
                <span className="text-base font-extrabold text-white font-mono">
                  {storageStats.totalRecords}
                </span>
              </div>

              <div className="neo-surface p-2.5 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                  Memoria Usada
                </span>
                <span className="text-base font-extrabold text-[#00F0D1] font-mono">
                  ~{storageStats.storageSizeKB} KB
                </span>
              </div>

              <div className="neo-surface p-2.5 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                  Tasa en Caché
                </span>
                <span className="text-base font-extrabold text-[#00F0D1] font-mono">
                  Bs. {bcvRate.toFixed(2)}
                </span>
              </div>

              <div className="neo-surface p-2.5 rounded-xl text-center">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                  Saldo Neto
                </span>
                <span className="text-base font-extrabold text-white font-mono">
                  {formatUSD(netAvailableBalanceUSD)}
                </span>
              </div>
            </div>

            {/* Inventory breakdown */}
            <div className="mt-2 pt-2 border-t border-white/5 space-y-1.5 text-xs text-slate-300">
              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-black/20">
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-[#00F0D1]" />
                  Ingresos registrados
                </span>
                <span className="font-mono font-bold text-white">{storageStats.incomesCount}</span>
              </div>

              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-black/20">
                <span className="flex items-center gap-1.5">
                  <TrendingDown className="w-3.5 h-3.5 text-[#FF5A79]" />
                  Egresos registrados (pagados y pendientes)
                </span>
                <span className="font-mono font-bold text-white">{storageStats.expensesCount}</span>
              </div>

              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-black/20">
                <span className="flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-amber-400" />
                  Deudas & Compromisos
                </span>
                <span className="font-mono font-bold text-white">{storageStats.debtsCount}</span>
              </div>

              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-black/20">
                <span className="flex items-center gap-1.5">
                  <HandCoins className="w-3.5 h-3.5 text-[#00F0D1]" />
                  Cuentas por Cobrar
                </span>
                <span className="font-mono font-bold text-white">{storageStats.receivablesCount}</span>
              </div>

              <div className="flex items-center justify-between py-1 px-2.5 rounded-lg bg-black/20">
                <span className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-cyan-400" />
                  Categorías configuradas
                </span>
                <span className="font-mono font-bold text-white">{storageStats.categoriesCount}</span>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 pt-1 flex items-center justify-between">
              <span>Último autoguardado en dispositivo:</span>
              <span className="font-mono text-slate-300">{formattedSavedDate}</span>
            </div>

            <div className="pt-2 border-t border-white/5 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">¿Deseas exportar o importar un archivo?</span>
              <button
                onClick={() => {
                  setIsOfflineStatusModalOpen(false);
                  setIsBackupModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#00F0D1]/10 hover:bg-[#00F0D1]/20 text-[#00F0D1] border border-[#00F0D1]/30 text-xs font-bold transition-colors cursor-pointer"
              >
                <FileJson className="w-3.5 h-3.5" />
                <span>Copia de Seguridad (JSON)</span>
              </button>
            </div>
          </div>

          {/* Guarantee Box */}
          <div className="p-3.5 rounded-2xl neo-inset text-slate-300 text-xs leading-relaxed space-y-1.5">
            <div className="flex items-center gap-1.5 text-white font-bold text-xs">
              <ShieldCheck className="w-4 h-4 text-[#00F0D1]" />
              <span>Garantía de Persistencia Local</span>
            </div>
            <p>
              Tus finanzas no dependen de un servidor remoto para ser consultadas. La información permanece intacta en el almacenamiento de este dispositivo (`LocalStorage`) ante caídas eléctricas o fallas de internet.
            </p>
          </div>

          {/* Offline Simulation Control for user testing */}
          <div className="p-3.5 rounded-2xl neo-surface flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-white block">
                Simular Modo Sin Conexión para Pruebas
              </span>
              <span className="text-[11px] text-slate-400">
                Permite verificar el aspecto visual del indicador y confirmar que la consulta local funciona sin red.
              </span>
            </div>

            <button
              onClick={toggleSimulateOffline}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition-colors cursor-pointer border ${
                isSimulatingOffline
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                  : 'neo-surface text-slate-300 border-white/5 hover:text-white'
              }`}
            >
              {isSimulatingOffline ? (
                <>
                  <ToggleRight className="w-5 h-5 text-amber-400" />
                  <span>Desactivar Simulación</span>
                </>
              ) : (
                <>
                  <ToggleLeft className="w-5 h-5 text-slate-400" />
                  <span>Activar Simulación</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-end">
          <button
            onClick={() => setIsOfflineStatusModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#00F0D1] to-[#00C2A8] text-slate-950 text-xs font-bold transition-all cursor-pointer shadow-[0_4px_16px_rgba(0,240,209,0.3)] hover:brightness-110"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
