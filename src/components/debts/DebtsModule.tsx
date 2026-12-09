import React, { useState } from 'react';
import {
  Landmark,
  Plus,
  Trash2,
  CheckCircle2,
  Coins,
  AlertCircle,
  X,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { formatUSD, formatBs, calcBs } from '../../services/bcvService.ts';
import { ConfirmModal } from '../common/ConfirmModal.tsx';
import { UserProfileBar } from '../common/UserProfileBar.tsx';

interface DebtsModuleProps {
  onOpenProfile?: () => void;
}

export const DebtsModule: React.FC<DebtsModuleProps> = ({ onOpenProfile }) => {
  const {
    data,
    bcvRate,
    addDebt,
    deleteDebt,
    abonarDebt,
    payDebtFull,
    clearDebts,
    totalDebtsRemainingUSD,
  } = useFinance();

  // Toggle form state
  const [showForm, setShowForm] = useState(false);

  // Form states
  const [description, setDescription] = useState('');
  const [creditor, setCreditor] = useState('');
  const [totalAmountUSD, setTotalAmountUSD] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');

  // Abono Modal states
  const [abonoDebtId, setAbonoDebtId] = useState<string | null>(null);
  const [abonoAmount, setAbonoAmount] = useState('');
  const [abonoDate, setAbonoDate] = useState(new Date().toISOString().split('T')[0]);
  const [abonoNote, setAbonoNote] = useState('');
  const [registerExpense] = useState(true);

  // Full Pay Modal
  const [payFullDebtId, setPayFullDebtId] = useState<string | null>(null);

  // Modals
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const parsedFormAmount = parseFloat(totalAmountUSD) || 0;

  const handleAddDebt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || parsedFormAmount <= 0) return;

    addDebt({
      description: description.trim(),
      creditor: creditor.trim() || 'Acreedor General',
      totalAmountUSD: parsedFormAmount,
      date,
      dueDate: dueDate || undefined,
    });

    setDescription('');
    setCreditor('');
    setTotalAmountUSD('');
    setDueDate('');
    setShowForm(false);
  };

  const handleAbonoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!abonoDebtId) return;
    const num = parseFloat(abonoAmount);
    if (isNaN(num) || num <= 0) return;

    abonarDebt(abonoDebtId, num, abonoDate, abonoNote.trim() || undefined, registerExpense);
    setAbonoDebtId(null);
    setAbonoAmount('');
    setAbonoNote('');
  };

  const handlePayFullConfirm = () => {
    if (!payFullDebtId) return;
    payDebtFull(payFullDebtId, new Date().toISOString().split('T')[0], true);
    setPayFullDebtId(null);
  };

  const selectedDebtForAbono = data.debts.find((d) => d.id === abonoDebtId);
  const abonoDebtRemaining = selectedDebtForAbono
    ? selectedDebtForAbono.totalAmountUSD -
      selectedDebtForAbono.payments.reduce((acc, p) => acc + p.amountUSD, 0)
    : 0;

  return (
    <div className="space-y-5">
      {onOpenProfile && <UserProfileBar onOpenProfile={onOpenProfile} />}

      {/* Banner Minimalista: Total Deudas Acumuladas */}
      <div className="neo-surface rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex items-center justify-center shrink-0">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-400 block">
              Total Deudas por Pagar
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl sm:text-3xl font-semibold text-rose-300 font-mono tabular-nums">
                {formatUSD(totalDebtsRemainingUSD)}
              </span>
              <span className="text-xs text-slate-400 font-mono">USD</span>
            </div>
            <div className="text-xs font-mono text-slate-400 mt-0.5 tabular-nums">
              {formatBs(calcBs(totalDebtsRemainingUSD, bcvRate))} · @ Bs. {bcvRate.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Actions group */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-teal-300/15 hover:bg-teal-300/25 border border-teal-300/30 text-teal-200 font-medium text-xs rounded-xl transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{showForm ? 'Ocultar Formulario' : 'Nueva Deuda'}</span>
          </button>

          {data.debts.length > 0 && (
            <button
              onClick={() => setConfirmClearOpen(true)}
              className="neo-circle flex items-center gap-1.5 px-3 py-2.5 text-xs text-slate-400 hover:text-rose-300 rounded-xl transition-all cursor-pointer"
              title="Limpiar todas las deudas"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          )}
        </div>
      </div>

      {/* Formulario Agregar Deuda Minimalista */}
      {showForm && (
        <div className="neo-surface rounded-2xl p-5 sm:p-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-300" />
              Registrar Nueva Deuda
            </h3>
            <button
              onClick={() => setShowForm(false)}
              className="neo-circle p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleAddDebt} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Acreedor / Entidad *
                </label>
                <input
                  type="text"
                  required
                  value={creditor}
                  onChange={(e) => setCreditor(e.target.value)}
                  placeholder="Ej. Banco, Proveedor, Persona..."
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-300/50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Descripción / Concepto *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ej. Compra de inventario, préstamo..."
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-300/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Monto Total (USD) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={totalAmountUSD}
                  onChange={(e) => setTotalAmountUSD(e.target.value)}
                  placeholder="0.00"
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono font-semibold text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-300/50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Fecha Adquisición
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-300/50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Fecha Vencimiento (opcional)
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-300/50"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="neo-circle px-4 py-2 text-xs font-medium text-slate-300 hover:text-white rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-[#13171F] bg-teal-300 hover:bg-teal-200 rounded-xl transition-colors cursor-pointer"
              >
                Guardar Deuda
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Listado Minimalista de Deudas */}
      <div className="neo-surface rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/[0.06] flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">
            Obligaciones Financieras &amp; Acreedores
          </h3>
          <span className="text-xs font-mono text-slate-400">
            {data.debts.length} {data.debts.length === 1 ? 'registro' : 'registros'}
          </span>
        </div>

        {data.debts.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2">
            <AlertCircle className="w-6 h-6 text-slate-500 mx-auto" />
            <p className="text-xs sm:text-sm font-medium text-slate-300">
              No hay deudas registradas
            </p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Registra una deuda o envía un egreso pendiente para gestionar abonos y liquidaciones.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {data.debts.map((debt) => {
              const paidSoFar = debt.payments.reduce((acc, p) => acc + p.amountUSD, 0);
              const remainingUSD = Math.max(0, debt.totalAmountUSD - paidSoFar);
              const percentPaid = Math.min(
                100,
                Math.round((paidSoFar / debt.totalAmountUSD) * 100)
              );
              const isPaid = debt.status === 'pagada' || remainingUSD <= 0;

              return (
                <div
                  key={debt.id}
                  className={`p-4 sm:p-5 transition-colors ${
                    isPaid ? 'opacity-65 bg-[#151A23]' : 'hover:bg-white/[0.015]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-100">
                          {debt.creditor}
                        </span>
                        <span className="text-slate-600">·</span>
                        <span
                          className={`text-xs font-medium ${
                            isPaid ? 'text-teal-300' : 'text-rose-300'
                          }`}
                        >
                          {isPaid ? 'Liquidada' : 'Activa'}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 mt-1">{debt.description}</p>

                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1.5 font-mono">
                        <span>Adquirida: {debt.date}</span>
                        {debt.dueDate && (
                          <>
                            <span>·</span>
                            <span className="text-amber-300/90">Vence: {debt.dueDate}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Financial Figures */}
                    <div className="text-left sm:text-right shrink-0">
                      <span className="text-[11px] text-slate-400 block">Resta por pagar</span>
                      <p
                        className={`text-base font-semibold font-mono tabular-nums ${
                          isPaid ? 'text-slate-400 line-through' : 'text-rose-300'
                        }`}
                      >
                        {formatUSD(remainingUSD)} USD
                      </p>
                      <p className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {formatBs(calcBs(remainingUSD, bcvRate))} · Orig: {formatUSD(debt.totalAmountUSD)}
                      </p>
                    </div>
                  </div>

                  {/* Minimalist Progress Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1 font-mono">
                      <span>
                        Abonado: {formatUSD(paidSoFar)} ({percentPaid}%)
                      </span>
                      <span>Total: {formatUSD(debt.totalAmountUSD)}</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#11151C] rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isPaid ? 'bg-teal-300' : 'bg-teal-400/80'
                        }`}
                        style={{ width: `${percentPaid}%` }}
                      />
                    </div>
                  </div>

                  {/* Abonos History if any */}
                  {debt.payments.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-white/[0.05]">
                      <span className="text-[11px] font-medium text-slate-400 block mb-1.5">
                        Abonos realizados ({debt.payments.length})
                      </span>
                      <div className="space-y-1">
                        {debt.payments.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between text-[11px] bg-[#13171F] px-3 py-1.5 rounded-lg text-slate-300 font-mono"
                          >
                            <span>
                              {p.date} · {p.note || 'Abono'}
                            </span>
                            <span className="text-teal-300 font-medium">
                              +{formatUSD(p.amountUSD)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-3.5 pt-2.5 border-t border-white/[0.05] flex items-center justify-between gap-2">
                    <button
                      onClick={() => deleteDebt(debt.id)}
                      className="neo-circle p-2 rounded-lg text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
                      title="Eliminar deuda"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    {!isPaid && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAbonoDebtId(debt.id)}
                          className="neo-circle px-3 py-1.5 text-xs font-medium text-teal-300 hover:text-white rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Coins className="w-3.5 h-3.5" />
                          <span>Abonar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPayFullDebtId(debt.id)}
                          className="px-3.5 py-1.5 bg-teal-300 hover:bg-teal-200 text-[#13171F] text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Liquidar Total</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal para Registrar Abono */}
      {abonoDebtId && selectedDebtForAbono && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setAbonoDebtId(null)}
          />

          <div className="relative neo-surface rounded-2xl w-full max-w-md p-5 sm:p-6 z-10 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <Coins className="w-4 h-4 text-teal-300" />
                Registrar Abono a Deuda
              </h3>
              <button
                onClick={() => setAbonoDebtId(null)}
                className="neo-circle p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="neo-inset p-3.5 rounded-xl text-xs space-y-1">
              <p className="text-slate-400">
                Acreedor: <strong className="text-slate-100">{selectedDebtForAbono.creditor}</strong>
              </p>
              <p className="text-slate-400">
                Resta actual:{' '}
                <strong className="text-rose-300 font-mono">
                  {formatUSD(abonoDebtRemaining)} USD
                </strong>
              </p>
            </div>

            <form onSubmit={handleAbonoSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Monto del Abono (USD) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={abonoDebtRemaining}
                  required
                  value={abonoAmount}
                  onChange={(e) => setAbonoAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono font-semibold text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-300/50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Fecha del Abono
                </label>
                <input
                  type="date"
                  required
                  value={abonoDate}
                  onChange={(e) => setAbonoDate(e.target.value)}
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Nota o Referencia
                </label>
                <input
                  type="text"
                  value={abonoNote}
                  onChange={(e) => setAbonoNote(e.target.value)}
                  placeholder="Ej. Transferencia, Pago Móvil..."
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAbonoDebtId(null)}
                  className="neo-circle px-3.5 py-2 text-xs text-slate-300 hover:text-white rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-[#13171F] bg-teal-300 hover:bg-teal-200 rounded-xl cursor-pointer"
                >
                  Registrar Abono
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation to pay full modal */}
      <ConfirmModal
        isOpen={payFullDebtId !== null}
        title="¿Liquidar Totalmente la Deuda?"
        message="Se registrará el pago restante completo y la deuda cambiará a estado Liquidada."
        confirmText="Sí, liquidar total"
        onConfirm={handlePayFullConfirm}
        onClose={() => setPayFullDebtId(null)}
      />

      {/* Confirmation to clear all */}
      <ConfirmModal
        isOpen={confirmClearOpen}
        title="¿Eliminar todas las deudas?"
        message="Se eliminarán todos los registros de deudas y sus abonos."
        confirmText="Sí, limpiar todo"
        isDestructive={true}
        onConfirm={clearDebts}
        onClose={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
