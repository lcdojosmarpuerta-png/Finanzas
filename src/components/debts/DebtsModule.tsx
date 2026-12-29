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
import { HollyCornerAccent } from '../common/ChristmasDecor.tsx';

interface DebtsModuleProps {
  onOpenProfile?: () => void;
}

export const DebtsModule: React.FC<DebtsModuleProps> = () => {
  const {
    data,
    bcvRate,
    addDebt,
    deleteDebt,
    abonarDebt,
    payDebtFull,
    clearDebts,
    totalDebtsRemainingUSD,
    sortOrder,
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

  const sortedDebts = [...data.debts].sort((a, b) => {
    const timeA = new Date(a.date || a.createdAt || 0).getTime() || 0;
    const timeB = new Date(b.date || b.createdAt || 0).getTime() || 0;
    return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
  });

  return (
    <div className="space-y-5">
      {/* Banner Navideño: Total Deudas Acumuladas */}
      <div className="rounded-3xl bg-[#143A2A] text-white p-5 sm:p-6 shadow-md relative overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#B52328] via-[#E6B84C] to-[#1E5C3E] absolute top-0 left-0 right-0" />
        <HollyCornerAccent position="top-right" className="opacity-70" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#E6B84C] text-[#1A241E] flex items-center justify-center shrink-0 shadow-xs">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/75 block">
                Total Deudas por Pagar
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="font-display text-2xl sm:text-4xl font-extrabold text-white tabular-nums">
                  {formatUSD(totalDebtsRemainingUSD)}
                </span>
                <span className="text-xs text-[#E6B84C] font-mono font-bold">USD</span>
              </div>
              <div className="text-xs font-mono text-white/80 mt-0.5 tabular-nums">
                {formatBs(calcBs(totalDebtsRemainingUSD, bcvRate))} · @ Bs. {bcvRate.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Actions group */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-[#B52328] hover:bg-[#8E1A1E] text-white font-bold text-xs rounded-xl transition-all cursor-pointer active:scale-95 shadow-sm whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{showForm ? 'Ocultar Formulario' : 'Nueva Deuda'}</span>
            </button>

            {data.debts.length > 0 && (
              <button
                onClick={() => setConfirmClearOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold bg-white/10 hover:bg-[#B52328] text-white rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0"
                title="Limpiar todas las deudas"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpiar</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Formulario Agregar Deuda */}
      {showForm && (
        <div className="neo-surface rounded-2xl p-5 sm:p-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between pb-3 border-b border-[#143A2A]/10">
            <h3 className="font-display text-base font-bold text-[#1A241E] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#B52328]" />
              Registrar Nueva Deuda
            </h3>
            <button
              onClick={() => setShowForm(false)}
              className="neo-circle p-1.5 rounded-lg text-[#5C6760] hover:text-[#1A241E] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleAddDebt} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
                  Acreedor / Entidad *
                </label>
                <input
                  type="text"
                  required
                  value={creditor}
                  onChange={(e) => setCreditor(e.target.value)}
                  placeholder="Ej. Banco, Proveedor, Persona..."
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#143A2A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
                  Descripción / Concepto *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ej. Compra de inventario, préstamo..."
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#143A2A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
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
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#143A2A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
                  Fecha Adquisición
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono text-[#1A241E] focus:outline-none focus:border-[#143A2A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
                  Fecha Vencimiento (opcional)
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono text-[#1A241E] focus:outline-none focus:border-[#143A2A]"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="neo-circle px-4 py-2 text-xs font-semibold text-[#5C6760] hover:text-[#1A241E] rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-[#B52328] hover:bg-[#8E1A1E] rounded-xl transition-colors cursor-pointer shadow-sm"
              >
                Guardar Deuda
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Listado de Deudas */}
      <div className="neo-surface rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#143A2A]/10 flex items-center justify-between">
          <h3 className="font-display text-sm sm:text-base font-bold text-[#1A241E]">
            Obligaciones Financieras &amp; Acreedores
          </h3>
          <span className="text-xs font-mono text-[#5C6760]">
            {data.debts.length} {data.debts.length === 1 ? 'registro' : 'registros'}
          </span>
        </div>

        {data.debts.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-[#143A2A]/8 text-[#143A2A] flex items-center justify-center mx-auto">
              <AlertCircle className="w-5 h-5" />
            </div>
            <p className="font-display text-sm font-bold text-[#1A241E]">
              No hay deudas registradas
            </p>
            <p className="text-xs text-[#5C6760] max-w-sm mx-auto">
              Registra una deuda o envía un egreso pendiente para gestionar abonos y liquidaciones.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#143A2A]/8">
            {sortedDebts.map((debt) => {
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
                    isPaid ? 'opacity-75 bg-[#F4F1EA]/80' : 'hover:bg-[#F4F1EA]/50'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display text-sm sm:text-base font-bold text-[#1A241E]">
                          {debt.creditor}
                        </span>
                        <span className="text-[#5C6760]">·</span>
                        <span
                          className={`text-xs font-bold ${
                            isPaid ? 'text-[#1E5C3E]' : 'text-[#B52328]'
                          }`}
                        >
                          {isPaid ? 'Liquidada' : 'Activa'}
                        </span>
                      </div>

                      <p className="text-xs text-[#1A241E]/90 mt-1 font-medium">{debt.description}</p>

                      <div className="flex items-center gap-2 text-[11px] text-[#5C6760] mt-1.5 font-mono flex-wrap">
                        <span>Adquirida: {debt.date}</span>
                        {debt.dueDate && (
                          <>
                            <span>·</span>
                            <span className="text-[#9E7416] font-bold">Vence: {debt.dueDate}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Financial Figures */}
                    <div className="text-left sm:text-right shrink-0">
                      <span className="text-[11px] text-[#5C6760] block">Resta por pagar</span>
                      <p
                        className={`text-base sm:text-lg font-bold font-mono tabular-nums ${
                          isPaid ? 'text-[#5C6760] line-through' : 'text-[#B52328]'
                        }`}
                      >
                        {formatUSD(remainingUSD)} USD
                      </p>
                      <p className="text-[11px] font-mono text-[#5C6760] tabular-nums">
                        {formatBs(calcBs(remainingUSD, bcvRate))} · Orig: {formatUSD(debt.totalAmountUSD)}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] text-[#5C6760] mb-1.5 font-mono">
                      <span>
                        Abonado: <strong className="text-[#1E5C3E]">{formatUSD(paidSoFar)}</strong> ({percentPaid}%)
                      </span>
                      <span>Total: {formatUSD(debt.totalAmountUSD)}</span>
                    </div>
                    <div className="w-full h-2 bg-[#F4F1EA] rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 rounded-full ${
                          isPaid ? 'bg-[#1E5C3E]' : 'bg-[#E6B84C]'
                        }`}
                        style={{ width: `${percentPaid}%` }}
                      />
                    </div>
                  </div>

                  {/* Abonos History if any */}
                  {debt.payments.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-[#143A2A]/8">
                      <span className="text-[11px] font-bold text-[#5C6760] block mb-1.5">
                        Abonos realizados ({debt.payments.length})
                      </span>
                      <div className="space-y-1">
                        {debt.payments.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between text-[11px] bg-[#F4F1EA] px-3 py-1.5 rounded-lg text-[#1A241E] font-mono"
                          >
                            <span>
                              {p.date} · {p.note || 'Abono'}
                            </span>
                            <span className="text-[#1E5C3E] font-bold">
                              +{formatUSD(p.amountUSD)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-3.5 pt-2.5 border-t border-[#143A2A]/8 flex items-center justify-between gap-2">
                    <button
                      onClick={() => deleteDebt(debt.id)}
                      className="neo-circle p-2 rounded-xl text-[#5C6760] hover:text-[#B52328] hover:border-[#B52328]/30 transition-colors cursor-pointer"
                      title="Eliminar deuda"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    {!isPaid && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAbonoDebtId(debt.id)}
                          className="px-3.5 py-2 text-xs font-bold bg-[#E6B84C] hover:bg-[#CFA034] text-[#1A241E] rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-xs whitespace-nowrap"
                        >
                          <Coins className="w-3.5 h-3.5" />
                          <span>Abonar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPayFullDebtId(debt.id)}
                          className="px-3.5 py-2 bg-[#1E5C3E] hover:bg-[#15452E] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-xs whitespace-nowrap"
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
            className="fixed inset-0 bg-[#1A241E]/65 backdrop-blur-xs"
            onClick={() => setAbonoDebtId(null)}
          />

          <div className="relative bg-white rounded-3xl w-full max-w-md z-10 overflow-hidden shadow-2xl border border-[#143A2A]/15 animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Coins className="w-4 h-4 text-[#E6B84C]" />
                Registrar Abono a Deuda
              </h3>
              <button
                onClick={() => setAbonoDebtId(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="neo-inset p-3.5 rounded-xl text-xs space-y-1">
                <p className="text-[#5C6760]">
                  Acreedor: <strong className="text-[#1A241E]">{selectedDebtForAbono.creditor}</strong>
                </p>
                <p className="text-[#5C6760]">
                  Resta actual:{' '}
                  <strong className="text-[#B52328] font-mono">
                    {formatUSD(abonoDebtRemaining)} USD
                  </strong>
                </p>
              </div>

              <form onSubmit={handleAbonoSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#1A241E] mb-1">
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
                    className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#143A2A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1A241E] mb-1">
                    Fecha del Abono
                  </label>
                  <input
                    type="date"
                    required
                    value={abonoDate}
                    onChange={(e) => setAbonoDate(e.target.value)}
                    className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono text-[#1A241E] focus:outline-none focus:border-[#143A2A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1A241E] mb-1">
                    Nota o Referencia
                  </label>
                  <input
                    type="text"
                    value={abonoNote}
                    onChange={(e) => setAbonoNote(e.target.value)}
                    placeholder="Ej. Transferencia, Pago Móvil..."
                    className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#143A2A]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAbonoDebtId(null)}
                    className="neo-circle px-3.5 py-2 text-xs font-semibold text-[#5C6760] hover:text-[#1A241E] rounded-xl cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-bold text-[#1A241E] bg-[#E6B84C] hover:bg-[#CFA034] rounded-xl cursor-pointer shadow-xs"
                  >
                    Registrar Abono
                  </button>
                </div>
              </form>
            </div>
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
