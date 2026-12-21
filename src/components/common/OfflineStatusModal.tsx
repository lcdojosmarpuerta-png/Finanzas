import React, { useState } from 'react';
import {
  Wifi,
  WifiOff,
  HardDrive,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  X,
  TrendingUp,
  TrendingDown,
  Landmark,
  HandCoins,
  Tag,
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
    isSimulatingOffline,
    toggleSimulateOffline,
    checkConnectivity,
    storageStats,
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
      <div
        className="fixed inset-0 bg-[#1A241E]/65 backdrop-blur-xs transition-opacity"
        onClick={() => setIsOfflineStatusModalOpen(false)}
      />

      <div className="relative bg-white border border-[#143A2A]/15 rounded-3xl w-full max-w-xl shadow-2xl z-10 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        {/* Header Fig #143A2A */}
        <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                effectiveIsOnline ? 'bg-[#1E5C3E] text-white' : 'bg-[#B52328] text-white'
              }`}
            >
              {effectiveIsOnline ? (
                <Wifi className="w-5 h-5" />
              ) : (
                <WifiOff className="w-5 h-5 animate-pulse" />
              )}
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
                Estado de Red &amp; Almacenamiento Local
              </h3>
              <p className="text-xs text-white/75">
                Disponibilidad de datos y persistencia offline garantizada
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsOfflineStatusModalOpen(false)}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          <div className="p-4 rounded-2xl neo-inset flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    effectiveIsOnline ? 'bg-[#1E5C3E]' : 'bg-[#B52328]'
                  }`}
                />
                <span className="text-xs font-bold uppercase tracking-wider text-[#1A241E]">
                  {effectiveIsOnline ? 'Conexión a Internet Activa' : 'Modo Sin Conexión (Offline)'}
                </span>
              </div>
              <p className="text-xs text-[#5C6760] mt-1 leading-relaxed">
                {effectiveIsOnline
                  ? 'El sistema está conectado a internet para consultar en tiempo real las tasas oficiales del BCV.'
                  : 'No hay conexión a internet disponible. Todos los datos están seguros y puedes consultar saldos y movimientos normalmente.'}
              </p>
            </div>

            <button
              onClick={handleTestConnection}
              disabled={isTesting}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#143A2A] hover:bg-[#0E291D] text-white text-xs font-bold shrink-0 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
              <span>{isTesting ? 'Probando...' : 'Probar'}</span>
            </button>
          </div>

          {testResult && (
            <div className="p-3 rounded-xl neo-inset text-xs text-[#1A241E] font-mono">
              {testResult}
            </div>
          )}

          {/* LocalStorage Health & Stats Box */}
          <div className="neo-inset rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#143A2A]/10">
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-[#143A2A]" />
                <span className="text-xs font-bold text-[#1A241E] uppercase tracking-wider">
                  Persistencia LocalStorage
                </span>
              </div>
              <span className="text-[11px] font-mono text-[#1E5C3E] font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {storageStats.isLocalStorageSupported ? '100% Operativo' : 'No disponible'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div className="bg-white p-2.5 rounded-xl text-center border border-[#143A2A]/10">
                <span className="text-[10px] text-[#5C6760] uppercase font-semibold block">
                  Registros
                </span>
                <span className="text-base font-bold text-[#1A241E] font-mono tabular-nums">
                  {storageStats.totalRecords}
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-xl text-center border border-[#143A2A]/10">
                <span className="text-[10px] text-[#5C6760] uppercase font-semibold block">
                  Memoria Usada
                </span>
                <span className="text-base font-bold text-[#143A2A] font-mono tabular-nums">
                  ~{storageStats.storageSizeKB} KB
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-xl text-center border border-[#143A2A]/10">
                <span className="text-[10px] text-[#5C6760] uppercase font-semibold block">
                  Tasa en Caché
                </span>
                <span className="text-base font-bold text-[#9E7416] font-mono tabular-nums">
                  Bs. {bcvRate.toFixed(2)}
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-xl text-center border border-[#143A2A]/10">
                <span className="text-[10px] text-[#5C6760] uppercase font-semibold block">
                  Saldo Neto
                </span>
                <span className="text-base font-bold text-[#1E5C3E] font-mono tabular-nums">
                  {formatUSD(netAvailableBalanceUSD)}
                </span>
              </div>
            </div>

            <div className="mt-2 pt-2 border-t border-[#143A2A]/10 space-y-1.5 text-xs text-[#1A241E]">
              <div className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-white">
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-[#1E5C3E]" />
                  Ingresos registrados
                </span>
                <span className="font-mono font-bold text-[#1A241E]">{storageStats.incomesCount}</span>
              </div>

              <div className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-white">
                <span className="flex items-center gap-1.5">
                  <TrendingDown className="w-3.5 h-3.5 text-[#B52328]" />
                  Egresos registrados
                </span>
                <span className="font-mono font-bold text-[#1A241E]">{storageStats.expensesCount}</span>
              </div>

              <div className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-white">
                <span className="flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-[#9E7416]" />
                  Deudas &amp; Compromisos
                </span>
                <span className="font-mono font-bold text-[#1A241E]">{storageStats.debtsCount}</span>
              </div>

              <div className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-white">
                <span className="flex items-center gap-1.5">
                  <HandCoins className="w-3.5 h-3.5 text-[#1E5C3E]" />
                  Cuentas por Cobrar
                </span>
                <span className="font-mono font-bold text-[#1A241E]">{storageStats.receivablesCount}</span>
              </div>

              <div className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-white">
                <span className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#143A2A]" />
                  Categorías configuradas
                </span>
                <span className="font-mono font-bold text-[#1A241E]">{storageStats.categoriesCount}</span>
              </div>
            </div>

            <div className="text-[11px] text-[#5C6760] pt-1 flex items-center justify-between">
              <span>Último autoguardado en dispositivo:</span>
              <span className="font-mono text-[#1A241E] font-medium">{formattedSavedDate}</span>
            </div>

            <div className="pt-2 border-t border-[#143A2A]/10 flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#5C6760]">¿Deseas exportar o importar un archivo?</span>
              <button
                onClick={() => {
                  setIsOfflineStatusModalOpen(false);
                  setIsBackupModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E6B84C] hover:bg-[#CFA034] text-[#1A241E] text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                <FileJson className="w-3.5 h-3.5" />
                <span>Copia de Seguridad (JSON)</span>
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl neo-inset text-[#5C6760] text-xs leading-relaxed space-y-1">
            <div className="flex items-center gap-1.5 text-[#1A241E] font-bold text-xs">
              <ShieldCheck className="w-4 h-4 text-[#1E5C3E]" />
              <span>Garantía de Persistencia Local</span>
            </div>
            <p>
              La información permanece intacta en el almacenamiento de este dispositivo (`LocalStorage`) ante caídas eléctricas o fallas de internet.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl neo-inset flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[#1A241E] block">
                Simular Modo Sin Conexión para Pruebas
              </span>
              <span className="text-[11px] text-[#5C6760]">
                Verifica el aspecto visual del indicador offline.
              </span>
            </div>

            <button
              onClick={toggleSimulateOffline}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                isSimulatingOffline
                  ? 'bg-[#B52328] text-white'
                  : 'bg-white text-[#1A241E] border border-[#143A2A]/15'
              }`}
            >
              {isSimulatingOffline ? (
                <>
                  <ToggleRight className="w-5 h-5" />
                  <span>Desactivar</span>
                </>
              ) : (
                <>
                  <ToggleLeft className="w-5 h-5 text-[#5C6760]" />
                  <span>Activar</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#143A2A]/10 flex items-center justify-end bg-white">
          <button
            onClick={() => setIsOfflineStatusModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-[#143A2A] hover:bg-[#0E291D] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
