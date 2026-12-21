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
        className="fixed inset-0 bg-[#1A241E]/65 backdrop-blur-xs transition-opacity"
        onClick={() => setIsBackupModalOpen(false)}
      />

      <div className="relative bg-white border border-[#143A2A]/15 rounded-3xl w-full max-w-2xl shadow-2xl z-10 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        {/* Header Fig #143A2A */}
        <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E6B84C] text-[#1A241E] font-bold flex items-center justify-center shrink-0">
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
                Copia de Seguridad &amp; Restauración
              </h3>
              <p className="text-xs text-white/75">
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
                  ? 'bg-[#143A2A] text-white shadow-xs'
                  : 'text-[#5C6760] hover:text-[#1A241E]'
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
                  ? 'bg-[#143A2A] text-white shadow-xs'
                  : 'text-[#5C6760] hover:text-[#1A241E]'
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
                  <div className="flex items-center justify-between pb-2 border-b border-[#143A2A]/10">
                    <span className="text-xs font-bold text-[#1A241E] uppercase tracking-wider flex items-center gap-2">
                      <HardDrive className="w-4 h-4 text-[#143A2A]" />
                      Resumen de Datos Actuales a Respaldar
                    </span>
                    <span className="text-[11px] font-mono text-[#1E5C3E] font-bold">
                      {storageStats.totalRecords} Registros
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="bg-white p-2.5 rounded-xl border border-[#143A2A]/10 text-center">
                      <span className="text-[10px] text-[#5C6760] uppercase font-semibold block">
                        Ingresos
                      </span>
                      <span className="text-base font-bold text-[#1E5C3E] font-mono tabular-nums">
                        {storageStats.incomesCount}
                      </span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-[#143A2A]/10 text-center">
                      <span className="text-[10px] text-[#5C6760] uppercase font-semibold block">
                        Egresos
                      </span>
                      <span className="text-base font-bold text-[#B52328] font-mono tabular-nums">
                        {storageStats.expensesCount}
                      </span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-[#143A2A]/10 text-center">
                      <span className="text-[10px] text-[#5C6760] uppercase font-semibold block">
                        Deudas
                      </span>
                      <span className="text-base font-bold text-[#9E7416] font-mono tabular-nums">
                        {storageStats.debtsCount}
                      </span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-[#143A2A]/10 text-center">
                      <span className="text-[10px] text-[#5C6760] uppercase font-semibold block">
                        Por Cobrar
                      </span>
                      <span className="text-base font-bold text-[#143A2A] font-mono tabular-nums">
                        {storageStats.receivablesCount}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#5C6760] pt-1 font-mono flex-wrap gap-2">
                    <span>Usuario: <strong className="text-[#1A241E]">{data.profile.name || 'Josmar Puerta'}</strong></span>
                    <span>Tasa BCV: <strong className="text-[#9E7416]">Bs. {bcvRate.toFixed(2)}</strong></span>
                    <span>Saldo Neto: <strong className="text-[#1A241E]">{formatUSD(netAvailableBalanceUSD)}</strong></span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    onClick={downloadBackupFile}
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#1E5C3E] hover:bg-[#15452E] text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar Archivo de Respaldo (.json)</span>
                  </button>

                  <button
                    onClick={handleCopyJSON}
                    className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl neo-circle text-[#1A241E] hover:bg-[#143A2A] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#1E5C3E]" />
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

                <div className="p-4 rounded-2xl neo-inset text-[#5C6760] text-xs leading-relaxed space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[#1A241E] font-bold">
                    <ShieldCheck className="w-4 h-4 text-[#1E5C3E]" />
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
                  <div className="p-4 rounded-2xl bg-[#1E5C3E]/10 border border-[#1E5C3E]/30 text-[#1A241E] flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#1E5C3E] shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <strong className="block text-[#1E5C3E] text-sm font-bold mb-0.5">
                        ¡Restauración Completada!
                      </strong>
                      {restoreSuccessMsg}
                    </div>
                  </div>
                )}

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#143A2A]/25 hover:border-[#1E5C3E] bg-[#F4F1EA] rounded-2xl p-6 text-center transition-all cursor-pointer group"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div className="w-12 h-12 rounded-2xl bg-[#143A2A] text-[#E6B84C] flex items-center justify-center mx-auto mb-2 group-hover:scale-105 transition-transform">
                    <Upload className="w-6 h-6" />
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-[#1A241E]">
                    {selectedFileName ? selectedFileName : 'Haz clic para seleccionar tu archivo de respaldo (.json)'}
                  </h4>
                  <p className="text-[11px] text-[#5C6760] mt-1">
                    Formatos compatibles: respaldos generados por Finanzas S&amp;S (.json)
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#5C6760] px-1">
                    <span>O pega el contenido JSON aquí:</span>
                    {rawJsonInput && (
                      <button
                        onClick={handleResetImport}
                        className="text-[11px] text-[#B52328] font-semibold hover:underline cursor-pointer"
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
                    className="w-full neo-inset rounded-xl p-3 text-xs font-mono text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#143A2A] resize-none"
                  />
                </div>

                {parseResult && parseResult.success && parseResult.preview && (
                  <div className="p-4 rounded-2xl neo-inset space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#143A2A]/10">
                      <span className="text-xs font-bold text-[#1E5C3E] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        Archivo Válido para Restaurar
                      </span>
                      <span className="text-[11px] font-mono text-[#5C6760]">
                        {parseResult.recordsCount} registros encontrados
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                      <div className="bg-white p-2 rounded-xl border border-[#143A2A]/10">
                        <span className="text-[10px] text-[#5C6760] uppercase block">Ingresos</span>
                        <strong className="text-[#1E5C3E] font-mono">{parseResult.preview.incomesCount}</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-[#143A2A]/10">
                        <span className="text-[10px] text-[#5C6760] uppercase block">Egresos</span>
                        <strong className="text-[#B52328] font-mono">{parseResult.preview.expensesCount}</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-[#143A2A]/10">
                        <span className="text-[10px] text-[#5C6760] uppercase block">Deudas</span>
                        <strong className="text-[#9E7416] font-mono">{parseResult.preview.debtsCount}</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-[#143A2A]/10">
                        <span className="text-[10px] text-[#5C6760] uppercase block">Por Cobrar</span>
                        <strong className="text-[#143A2A] font-mono">{parseResult.preview.receivablesCount}</strong>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#143A2A]/10 space-y-2">
                      <span className="text-xs font-bold text-[#1A241E] block">
                        Selecciona el modo de restauración:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <label
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                            restoreMode === 'replace'
                              ? 'bg-white border-[#143A2A] text-[#1A241E]'
                              : 'bg-white/60 border-[#143A2A]/10 text-[#5C6760]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="restoreMode"
                            value="replace"
                            checked={restoreMode === 'replace'}
                            onChange={() => setRestoreMode('replace')}
                            className="mt-0.5 accent-[#143A2A]"
                          />
                          <div>
                            <strong className="text-xs block text-[#1A241E]">Reemplazar todo</strong>
                            <span className="text-[11px] text-[#5C6760]">
                              Sustituye la base de datos actual con este respaldo.
                            </span>
                          </div>
                        </label>

                        <label
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                            restoreMode === 'merge'
                              ? 'bg-white border-[#143A2A] text-[#1A241E]'
                              : 'bg-white/60 border-[#143A2A]/10 text-[#5C6760]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="restoreMode"
                            value="merge"
                            checked={restoreMode === 'merge'}
                            onChange={() => setRestoreMode('merge')}
                            className="mt-0.5 accent-[#143A2A]"
                          />
                          <div>
                            <strong className="text-xs block text-[#1A241E]">Fusionar con datos actuales</strong>
                            <span className="text-[11px] text-[#5C6760]">
                              Agrega los registros sin borrar lo que ya tienes.
                            </span>
                          </div>
                        </label>
                      </div>
                    </div>

                    <button
                      onClick={handleExecuteRestore}
                      disabled={isProcessing}
                      className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#1E5C3E] hover:bg-[#15452E] text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50 mt-2"
                    >
                      <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                      <span>{isProcessing ? 'Restaurando...' : 'Confirmar & Restaurar Respaldo Ahora'}</span>
                    </button>
                  </div>
                )}

                {parseResult && !parseResult.success && (
                  <div className="p-3.5 rounded-xl bg-[#B52328]/10 border border-[#B52328]/30 text-[#B52328] text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-[#B52328] shrink-0 mt-0.5" />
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
          <div className="mt-4 pt-3 border-t border-[#143A2A]/10 flex items-center justify-between text-xs text-[#5C6760]">
            <span className="flex items-center gap-1.5 text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1E5C3E]" />
              Compatibilidad con LocalStorage &amp; Offline
            </span>
            <button
              onClick={() => setIsBackupModalOpen(false)}
              className="px-4 py-1.5 bg-[#143A2A] hover:bg-[#0E291D] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
