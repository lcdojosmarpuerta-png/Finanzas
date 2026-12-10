import React, { useState, useRef } from 'react';
import {
  Download,
  Upload,
  FileJson,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ShieldCheck,
  X,
  HardDrive,
  RefreshCw,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { formatUSD } from '../../services/bcvService.ts';
import { BackupFileStructure, RestoreResult } from '../../types/finance.ts';

export const BackupModal: React.FC = () => {
  const {
    isBackupModalOpen,
    setIsBackupModalOpen,
    exportBackupJSON,
    downloadBackupFile,
    parseBackupFile,
    restoreFromBackup,
    storageStats,
    data,
    bcvRate,
    netAvailableBalanceUSD,
  } = useFinance();

  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [copied, setCopied] = useState(false);

  const [rawJsonInput, setRawJsonInput] = useState('');
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [parsedBackup, setParsedBackup] = useState<BackupFileStructure | null>(null);
  const [parseResult, setParseResult] = useState<RestoreResult | null>(null);
  const [restoreMode, setRestoreMode] = useState<'replace' | 'merge'>('replace');
  const [restoreSuccessMsg, setRestoreSuccessMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isBackupModalOpen) return null;

  const handleCopyJSON = async () => {
    try {
      const json = exportBackupJSON();
      await navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error('Error copying to clipboard', e);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFileName(file.name);
    setRestoreSuccessMsg(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setRawJsonInput(text);
      validateAndSet(text);
    };
    reader.readAsText(file);
  };

  const handleTextInputChange = (text: string) => {
    setRawJsonInput(text);
    setRestoreSuccessMsg(null);
    if (text.trim().length > 10) {
      validateAndSet(text);
    } else {
      setParsedBackup(null);
      setParseResult(null);
    }
  };

  const validateAndSet = (text: string) => {
    const result = parseBackupFile(text);
    setParseResult(result);
    if (result.success) {
      try {
        const parsed = JSON.parse(text);
        setParsedBackup(parsed);
      } catch {
        setParsedBackup(null);
      }
    } else {
      setParsedBackup(null);
    }
  };

  const handleExecuteRestore = () => {
    if (!parsedBackup) return;
    setIsProcessing(true);

    setTimeout(() => {
      const res = restoreFromBackup(parsedBackup, restoreMode);
      setIsProcessing(false);
      if (res.success) {
        setRestoreSuccessMsg(res.message);
        setParsedBackup(null);
        setParseResult(null);
        setRawJsonInput('');
        setSelectedFileName(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        setParseResult(res);
      }
    }, 400);
  };

  const handleResetImport = () => {
    setRawJsonInput('');
    setSelectedFileName(null);
    setParsedBackup(null);
    setParseResult(null);
    setRestoreSuccessMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div
        className="fixed inset-0 bg-[#09184D]/60 backdrop-blur-xs transition-opacity"
        onClick={() => setIsBackupModalOpen(false)}
      />

      <div className="relative bg-white border border-[#09184D]/15 rounded-3xl w-full max-w-2xl shadow-2xl z-10 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        {/* Header Menu #09184D */}
        <div className="bg-[#09184D] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0066FF] text-white font-bold flex items-center justify-center shrink-0">
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Copia de Seguridad &amp; Restauración
              </h3>
              <p className="text-xs text-[#EDF2FA]/75">
                Exporta tus datos en formato JSON o restáuralos en cualquier dispositivo
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsBackupModalOpen(false)}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 flex-1 overflow-y-auto flex flex-col">
          {/* Tab Navigation */}
          <div className="flex items-center gap-2 p-1 neo-inset rounded-2xl">
            <button
              onClick={() => {
                setActiveTab('export');
                setRestoreSuccessMsg(null);
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'export'
                  ? 'bg-[#0066FF] text-white shadow-xs'
                  : 'text-[#808085] hover:text-[#2F2E2E]'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Crear Copia de Seguridad</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('import');
                setRestoreSuccessMsg(null);
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'import'
                  ? 'bg-[#0066FF] text-white shadow-xs'
                  : 'text-[#808085] hover:text-[#2F2E2E]'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Restaurar Copia (.json)</span>
            </button>
          </div>

          {/* Tab Content Container */}
          <div className="mt-4 flex-1 overflow-y-auto space-y-4 pr-1">
            {activeTab === 'export' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div className="neo-inset rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#09184D]/10">
                    <span className="text-xs font-bold text-[#2F2E2E] uppercase tracking-wider flex items-center gap-2">
                      <HardDrive className="w-4 h-4 text-[#0066FF]" />
                      Resumen de Datos Actuales a Respaldar
                    </span>
                    <span className="text-[11px] font-mono text-[#0066FF] bg-[#0066FF]/12 px-2 py-0.5 rounded-lg font-bold">
                      {storageStats.totalRecords} Registros
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="bg-white p-2.5 rounded-xl border border-[#09184D]/10 text-center">
                      <span className="text-[10px] text-[#808085] uppercase font-semibold block">
                        Ingresos
                      </span>
                      <span className="text-base font-bold text-[#2F2E2E] font-mono">
                        {storageStats.incomesCount}
                      </span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-[#09184D]/10 text-center">
                      <span className="text-[10px] text-[#808085] uppercase font-semibold block">
                        Egresos
                      </span>
                      <span className="text-base font-bold text-[#2F2E2E] font-mono">
                        {storageStats.expensesCount}
                      </span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-[#09184D]/10 text-center">
                      <span className="text-[10px] text-[#808085] uppercase font-semibold block">
                        Deudas
                      </span>
                      <span className="text-base font-bold text-[#2F2E2E] font-mono">
                        {storageStats.debtsCount}
                      </span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-[#09184D]/10 text-center">
                      <span className="text-[10px] text-[#808085] uppercase font-semibold block">
                        Por Cobrar
                      </span>
                      <span className="text-base font-bold text-[#2F2E2E] font-mono">
                        {storageStats.receivablesCount}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#808085] pt-1 font-mono flex-wrap gap-2">
                    <span>Usuario: <strong className="text-[#2F2E2E]">{data.profile.name || 'Josmar Puerta'}</strong></span>
                    <span>Tasa BCV: <strong className="text-[#0066FF]">Bs. {bcvRate.toFixed(2)}</strong></span>
                    <span>Saldo Neto: <strong className="text-[#2F2E2E]">{formatUSD(netAvailableBalanceUSD)}</strong></span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    onClick={downloadBackupFile}
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar Archivo de Respaldo (.json)</span>
                  </button>

                  <button
                    onClick={handleCopyJSON}
                    className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl neo-circle text-[#2F2E2E] hover:bg-[#09184D] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#0066FF]" />
                        <span>¡JSON Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copiar al Portapapeles</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-4 rounded-2xl neo-inset text-[#808085] text-xs leading-relaxed space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[#2F2E2E] font-bold">
                    <ShieldCheck className="w-4 h-4 text-[#0066FF]" />
                    <span>¿Por qué descargar una copia de seguridad?</span>
                  </div>
                  <p>
                    El archivo `.json` generado contiene una copia íntegra de todos tus registros financieros y categorías personalizadas para restaurarlos en cualquier dispositivo.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'import' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                {restoreSuccessMsg && (
                  <div className="p-4 rounded-2xl bg-[#0066FF]/10 border border-[#0066FF]/30 text-[#2F2E2E] flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#0066FF] shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <strong className="block text-[#0066FF] text-sm font-bold mb-0.5">
                        ¡Restauración Completada!
                      </strong>
                      {restoreSuccessMsg}
                    </div>
                  </div>
                )}

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#09184D]/20 hover:border-[#0066FF] bg-[#EDF2FA] rounded-2xl p-6 text-center transition-all cursor-pointer group"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div className="w-12 h-12 rounded-2xl bg-[#0066FF]/12 text-[#0066FF] flex items-center justify-center mx-auto mb-2 group-hover:scale-105 transition-transform">
                    <Upload className="w-6 h-6" />
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-[#2F2E2E]">
                    {selectedFileName ? selectedFileName : 'Haz clic para seleccionar tu archivo de respaldo (.json)'}
                  </h4>
                  <p className="text-[11px] text-[#808085] mt-1">
                    Formatos compatibles: respaldos generados por Finanzas S&amp;S (.json)
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#808085] px-1">
                    <span>O pega el contenido JSON aquí:</span>
                    {rawJsonInput && (
                      <button
                        onClick={handleResetImport}
                        className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                      >
                        Limpiar campo
                      </button>
                    )}
                  </div>
                  <textarea
                    value={rawJsonInput}
                    onChange={(e) => handleTextInputChange(e.target.value)}
                    placeholder='{"version": "1.0", "appName": "FinanzasBCV", "data": { ... }}'
                    rows={3}
                    className="w-full neo-inset rounded-xl p-3 text-xs font-mono text-[#2F2E2E] placeholder-[#808085] focus:outline-none focus:border-[#0066FF] resize-none"
                  />
                </div>

                {parseResult && parseResult.success && parseResult.preview && (
                  <div className="p-4 rounded-2xl neo-inset space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#09184D]/10">
                      <span className="text-xs font-bold text-[#0066FF] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        Archivo Válido para Restaurar
                      </span>
                      <span className="text-[11px] font-mono text-[#808085]">
                        {parseResult.recordsCount} registros encontrados
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                      <div className="bg-white p-2 rounded-xl border border-[#09184D]/10">
                        <span className="text-[10px] text-[#808085] uppercase block">Ingresos</span>
                        <strong className="text-[#2F2E2E] font-mono">{parseResult.preview.incomesCount}</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-[#09184D]/10">
                        <span className="text-[10px] text-[#808085] uppercase block">Egresos</span>
                        <strong className="text-[#2F2E2E] font-mono">{parseResult.preview.expensesCount}</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-[#09184D]/10">
                        <span className="text-[10px] text-[#808085] uppercase block">Deudas</span>
                        <strong className="text-[#2F2E2E] font-mono">{parseResult.preview.debtsCount}</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-[#09184D]/10">
                        <span className="text-[10px] text-[#808085] uppercase block">Por Cobrar</span>
                        <strong className="text-[#2F2E2E] font-mono">{parseResult.preview.receivablesCount}</strong>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#09184D]/10 space-y-2">
                      <span className="text-xs font-bold text-[#2F2E2E] block">
                        Selecciona el modo de restauración:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <label
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                            restoreMode === 'replace'
                              ? 'bg-white border-[#0066FF] text-[#2F2E2E]'
                              : 'bg-white/60 border-[#09184D]/10 text-[#808085]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="restoreMode"
                            value="replace"
                            checked={restoreMode === 'replace'}
                            onChange={() => setRestoreMode('replace')}
                            className="mt-0.5 accent-[#0066FF]"
                          />
                          <div>
                            <strong className="text-xs block text-[#2F2E2E]">Reemplazar todo</strong>
                            <span className="text-[11px] text-[#808085]">
                              Sustituye la base de datos actual con este respaldo.
                            </span>
                          </div>
                        </label>

                        <label
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                            restoreMode === 'merge'
                              ? 'bg-white border-[#0066FF] text-[#2F2E2E]'
                              : 'bg-white/60 border-[#09184D]/10 text-[#808085]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="restoreMode"
                            value="merge"
                            checked={restoreMode === 'merge'}
                            onChange={() => setRestoreMode('merge')}
                            className="mt-0.5 accent-[#0066FF]"
                          />
                          <div>
                            <strong className="text-xs block text-[#2F2E2E]">Fusionar con datos actuales</strong>
                            <span className="text-[11px] text-[#808085]">
                              Agrega los registros sin borrar lo que ya tienes.
                            </span>
                          </div>
                        </label>
                      </div>
                    </div>

                    <button
                      onClick={handleExecuteRestore}
                      disabled={isProcessing}
                      className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50 mt-2"
                    >
                      <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                      <span>{isProcessing ? 'Restaurando...' : 'Confirmar & Restaurar Respaldo Ahora'}</span>
                    </button>
                  </div>
                )}

                {parseResult && !parseResult.success && (
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-bold mb-0.5">Archivo No Válido</strong>
                      {parseResult.message}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="mt-4 pt-3 border-t border-[#09184D]/10 flex items-center justify-between text-xs text-[#808085]">
            <span className="flex items-center gap-1.5 text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0066FF]" />
              Compatibilidad con LocalStorage &amp; Offline
            </span>
            <button
              onClick={() => setIsBackupModalOpen(false)}
              className="px-4 py-1.5 bg-[#09184D] hover:bg-[#0c2169] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
