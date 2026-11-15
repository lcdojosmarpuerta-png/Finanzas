import React, { useState } from 'react';
import {
  Landmark,
  Plus,
  Trash2,
  Edit2,
  DollarSign,
  Calendar,
  CheckCircle2,
  Coins,
  History,
  AlertCircle,
  X,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { formatUSD, formatBs, calcBs } from '../../services/bcvService.ts';
import { DebtItem } from '../../types/finance.ts';
import { ConfirmModal } from '../common/ConfirmModal.tsx';

export const DebtsModule: React.FC = () => {
  const {
    data,
    bcvRate,
    addDebt,
    updateDebt,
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
  const [registerExpense, setRegisterExpense] = useState(true);

  // Full Pay Modal
  const [payFullDebtId, setPayFullDebtId] = useState<string | null>(null);

  // Edit states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDesc, setEditDesc] = useState('');
  const [editCreditor, setEditCreditor] = useState('');
  const [editAmount, setEditAmount] = useState('');

  // Modals
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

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
    <div className="space-y-6">
      {/* Top KPI Card */}
      <div className="neo-surface border border-slate-700/80 rounded-3xl p-6 sm:p-7 shadow-[8px_8px_24px_rgba(10,13,20,0.9),-6px_-6px_18px_rgba(45,57,80,0.3)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl neo-inset text-[#FF5B68] border border-red-500/20 flex items-center justify-center shrink-0">
            <Landmark className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Total Deudas Acumuladas por Pagar
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl sm:text-4xl font-black text-[#FF5B68] font-mono tabular-nums">
                {formatUSD(totalDebtsRemainingUSD)}
              </span>
              <span className="text-xs text-slate-400 font-bold font-mono">USD</span>
            </div>
            <div className="text-xs font-mono text-slate-300 mt-0.5 tabular-nums">
              Equivalente: {formatBs(calcBs(totalDebtsRemainingUSD, bcvRate))}
            </div>
          </div>
        </div>

        {/* Actions group: Registrar Nueva Deuda + Limpiar todo */}
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#FF5B68] to-red-600 text-white font-black text-xs rounded-xl shadow-[0_0_15px_rgba(255,91,104,0.35)] transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>{showForm ? 'Ocultar Formulario' : 'Registrar Nueva Deuda'}</span>
          </button>

          <button
            onClick={() => setConfirmClearOpen(true)}
            disabled={data.debts.length === 0}
            className="neo-surface flex items-center gap-1.5 px-3 py-2.5 text-xs text-slate-400 hover:text-[#FF5B68] rounded-xl transition-all disabled:opacity-40 cursor-pointer border border-slate-700/60 hover:border-red-500/30"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Limpiar Todo</span>
          </button>
        </div>
      </div>

      {/* Conditional Formulario Agregar Deuda */}
      {showForm && (
        <div className="neo-surface border border-red-500/40 rounded-3xl p-6 shadow-[10px_10px_35px_rgba(10,13,20,0.95),-8px_-8px_25px_rgba(45,57,80,0.35)] animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm sm:text-base font-black text-white tracking-tight flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#FF5B68]" />
              Formulario: Registrar Nueva Deuda
            </h3>
            <button
              onClick={() => setShowForm(false)}
              className="neo-circle p-1.5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleAddDebt} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Acreedor / Entidad / Prestamista *
                </label>
                <input
                  type="text"
                  required
                  value={creditor}
                  onChange={(e) => setCreditor(e.target.value)}
                  placeholder="Ej. Banco, Proveedor X, Juan Pérez..."
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#FF5B68]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Descripción / Concepto *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ej. Compra de inventario a crédito, préstamo personal..."
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#FF5B68]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Monto Total de la Deuda (USD) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={totalAmountUSD}
                  onChange={(e) => setTotalAmountUSD(e.target.value)}
                  placeholder="0.00"
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-mono font-bold text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#FF5B68]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Fecha Adquisición
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#FF5B68]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Fecha Vencimiento (opcional)
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#FF5B68]"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="neo-surface px-4 py-2 text-xs font-bold text-slate-400 hover:text-white rounded-xl"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-black text-white bg-gradient-to-r from-[#FF5B68] to-red-600 rounded-xl shadow-md cursor-pointer"
              >
                Guardar Deuda
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Debts List */}
      <div className="neo-surface border border-slate-700/80 rounded-3xl p-6 shadow-[8px_8px_24px_rgba(10,13,20,0.9),-6px_-6px_18px_rgba(45,57,80,0.3)]">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider pb-3 border-b border-slate-800">
          Listado de Acreedores &amp; Obligaciones Financieras
        </h3>

        {data.debts.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-sm font-medium text-slate-300">No hay deudas registradas</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Agrega una deuda para controlar tus obligaciones financieras, abonos y liquidaciones.
            </p>
          </div>
        ) : (
          <div className="space-y-4 mt-4">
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
                  className={`p-4 rounded-2xl border transition-all ${
                    isPaid
                      ? 'neo-inset opacity-75 border-slate-800'
                      : 'neo-surface border-slate-700/70 hover:border-[#FF5B68]/40'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white uppercase tracking-wider">
                          {debt.creditor}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            isPaid
                              ? 'bg-emerald-500/15 text-[#00F0D1] border border-[#00F0D1]/30'
                              : 'bg-red-500/15 text-[#FF5B68] border border-red-500/30'
                          }`}
                        >
                          {isPaid ? 'Liquidada / Pagada' : 'Deuda Activa'}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 mt-1 font-medium">
                        {debt.description}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1.5 font-mono">
                        <span>Adquirida: {debt.date}</span>
                        {debt.dueDate && (
                          <>
                            <span>·</span>
                            <span className="text-amber-400">Vence: {debt.dueDate}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Financial Figures */}
                    <div className="text-left sm:text-right shrink-0">
                      <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                        Resta por pagar:
                      </span>
                      <p
                        className={`text-base font-black font-mono tabular-nums ${
                          isPaid ? 'text-slate-400 line-through' : 'text-[#FF5B68]'
                        }`}
                      >
                        {formatUSD(remainingUSD)}
                      </p>
                      <p className="text-[10px] font-mono text-slate-400 tabular-nums">
                        {formatBs(calcBs(remainingUSD, bcvRate))}
                      </p>
                      <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                        Original: {formatUSD(debt.totalAmountUSD)}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1 font-mono">
                      <span>Abonado: {formatUSD(paidSoFar)} ({percentPaid}%)</span>
                      <span>Total: {formatUSD(debt.totalAmountUSD)}</span>
                    </div>
                    <div className="w-full h-2 neo-inset rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isPaid ? 'bg-[#00F0D1]' : 'bg-[#0099FF]'
                        }`}
                        style={{ width: `${percentPaid}%` }}
                      />
                    </div>
                  </div>

                  {/* Abonos History if any */}
                  {debt.payments.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-800">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                        Historial de Abonos ({debt.payments.length})
                      </span>
                      <div className="space-y-1">
                        {debt.payments.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between text-[11px] neo-inset px-2.5 py-1 rounded-xl text-slate-300 font-mono"
                          >
                            <span>{p.date} · {p.note || 'Abono'}</span>
                            <span className="text-[#00F0D1] font-bold">
                              +{formatUSD(p.amountUSD)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                    <button
                      onClick={() => deleteDebt(debt.id)}
                      className="neo-circle p-1.5 text-slate-400 hover:text-[#FF5B68] transition-colors cursor-pointer"
                      title="Eliminar deuda"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    {!isPaid && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAbonoDebtId(debt.id)}
                          className="neo-surface px-3 py-1.5 text-xs font-bold text-[#00F0D1] hover:text-white rounded-xl border border-[#00F0D1]/30 transition-all cursor-pointer"
                        >
                          <Coins className="w-3.5 h-3.5 inline mr-1" />
                          Abonar
                        </button>

                        <button
                          type="button"
                          onClick={() => setPayFullDebtId(debt.id)}
                          className="px-3 py-1.5 bg-gradient-to-r from-[#00F0D1] to-[#0099FF] text-[#19202D] text-xs font-black rounded-xl shadow-sm transition-all cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />
                          Liquidar Total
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
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setAbonoDebtId(null)}
          />

          <div className="relative neo-surface border border-slate-700/80 rounded-3xl w-full max-w-md p-6 shadow-[10px_10px_35px_rgba(10,13,20,0.95)] z-10 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Coins className="w-4 h-4 text-[#00F0D1]" />
                Registrar Abono a Deuda
              </h3>
              <button
                onClick={() => setAbonoDebtId(null)}
                className="neo-circle p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="neo-inset p-3 rounded-2xl text-xs space-y-1">
              <p className="text-slate-400">Acreedor: <strong className="text-white">{selectedDebtForAbono.creditor}</strong></p>
              <p className="text-slate-400">Resta actual: <strong className="text-[#FF5B68] font-mono">{formatUSD(abonoDebtRemaining)}</strong></p>
            </div>

            <form onSubmit={handleAbonoSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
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
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-mono font-bold text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Fecha del Abono
                </label>
                <input
                  type="date"
                  required
                  value={abonoDate}
                  onChange={(e) => setAbonoDate(e.target.value)}
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Nota o Referencia
                </label>
                <input
                  type="text"
                  value={abonoNote}
                  onChange={(e) => setAbonoNote(e.target.value)}
                  placeholder="Ej. Transferencia Banesco, Pago Móvil..."
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAbonoDebtId(null)}
                  className="neo-surface px-3 py-1.5 text-xs text-slate-400 hover:text-white rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-black text-[#19202D] bg-gradient-to-r from-[#00F0D1] to-[#0099FF] rounded-xl shadow-md cursor-pointer"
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
