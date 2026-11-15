import React, { useState } from 'react';
import {
  HandCoins,
  Plus,
  Trash2,
  Edit2,
  DollarSign,
  Calendar,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  Phone,
  User,
  Share2,
  X,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { formatUSD, formatBs, calcBs } from '../../services/bcvService.ts';
import { ReceivableItem } from '../../types/finance.ts';
import { ConfirmModal } from '../common/ConfirmModal.tsx';

export const ReceivablesModule: React.FC = () => {
  const {
    data,
    bcvRate,
    addReceivable,
    updateReceivable,
    deleteReceivable,
    markReceivableAsPaid,
    clearReceivables,
    totalReceivablesPendingUSD,
  } = useFinance();

  // Toggle form state
  const [showForm, setShowForm] = useState(false);

  // Form states
  const [clientName, setClientName] = useState('');
  const [description, setDescription] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [amountUSD, setAmountUSD] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');

  // Edit states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editClient, setEditClient] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAmount, setEditAmount] = useState('');

  // Modals
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [itemToPay, setItemToPay] = useState<ReceivableItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const parsedFormAmount = parseFloat(amountUSD) || 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !clientName.trim() || parsedFormAmount <= 0) return;

    addReceivable({
      clientName: clientName.trim(),
      description: description.trim(),
      clientPhone: clientPhone.trim() || undefined,
      amountUSD: parsedFormAmount,
      date,
      dueDate: dueDate || undefined,
    });

    setClientName('');
    setDescription('');
    setClientPhone('');
    setAmountUSD('');
    setDueDate('');
    setShowForm(false);
  };

  const startEdit = (item: ReceivableItem) => {
    setEditingId(item.id);
    setEditClient(item.clientName);
    setEditDesc(item.description);
    setEditPhone(item.clientPhone || '');
    setEditAmount(item.amountUSD.toString());
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    const num = parseFloat(editAmount);
    if (isNaN(num) || num <= 0 || !editDesc.trim() || !editClient.trim()) return;

    updateReceivable(editingId, {
      clientName: editClient.trim(),
      description: editDesc.trim(),
      clientPhone: editPhone.trim() || undefined,
      amountUSD: num,
    });
    setEditingId(null);
  };

  const handleShareWhatsApp = (item: ReceivableItem) => {
    const formattedUsd = formatUSD(item.amountUSD);
    const amountBs = calcBs(item.amountUSD, bcvRate);
    const formattedBsStr = formatBs(amountBs);

    const message = `Estimado(a) *${item.clientName}*, un cordial saludo.\n\nLe escribo para recordarle amablemente el pago pendiente por concepto de:\n📌 *${item.description}*\n\n💰 *Monto a cancelar:*\n• ${formattedUsd} USD\n• Equivalente: ${formattedBsStr} (Tasa oficial BCV: Bs. ${bcvRate.toFixed(2)})\n\n${item.dueDate ? `📅 Fecha límite/vencimiento: *${item.dueDate}*\n\n` : ''}Por favor indíquenos una vez efectuado el pago para registrar su comprobante. ¡Muchas gracias por su atención!`;

    let phoneDigits = (item.clientPhone || '').replace(/[^\d]/g, '');
    const encoded = encodeURIComponent(message);
    const waUrl = phoneDigits
      ? `https://api.whatsapp.com/send?phone=${phoneDigits}&text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const sortedReceivables = [...data.receivables].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="space-y-6">
      {/* Top KPI Card */}
      <div className="neo-surface border border-slate-700/80 rounded-3xl p-6 sm:p-7 shadow-[8px_8px_24px_rgba(10,13,20,0.9),-6px_-6px_18px_rgba(45,57,80,0.3)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl neo-inset text-[#00F0D1] flex items-center justify-center shrink-0 border border-[#00F0D1]/20">
            <HandCoins className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Total Cuentas Pendientes por Cobrar
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl sm:text-4xl font-black text-[#00F0D1] font-mono tabular-nums">
                {formatUSD(totalReceivablesPendingUSD)}
              </span>
              <span className="text-xs text-slate-400 font-bold font-mono">USD</span>
            </div>
            <div className="text-xs font-mono text-slate-300 mt-0.5 tabular-nums">
              Equivalente: {formatBs(calcBs(totalReceivablesPendingUSD, bcvRate))}
            </div>
          </div>
        </div>

        {/* Actions: Cuenta por Cobrar + Limpiar todo */}
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#00F0D1] to-[#0099FF] text-[#19202D] font-black text-xs rounded-xl shadow-[0_0_15px_rgba(0,240,209,0.35)] transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>{showForm ? 'Ocultar Formulario' : 'Cuenta por Cobrar'}</span>
          </button>

          <button
            onClick={() => setConfirmClearOpen(true)}
            disabled={data.receivables.length === 0}
            className="neo-surface flex items-center gap-1.5 px-3 py-2.5 text-xs text-slate-400 hover:text-[#FF5B68] rounded-xl transition-all disabled:opacity-40 cursor-pointer border border-slate-700/60 hover:border-red-500/30"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Limpiar Todo</span>
          </button>
        </div>
      </div>

      {/* Conditional Formulario Agregar Cuenta por Cobrar */}
      {showForm && (
        <div className="neo-surface border border-[#00F0D1]/40 rounded-3xl p-6 shadow-[10px_10px_35px_rgba(10,13,20,0.95),-8px_-8px_25px_rgba(45,57,80,0.35)] animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm sm:text-base font-black text-white tracking-tight flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#00F0D1]" />
              Formulario: Registrar Cuenta por Cobrar
            </h3>
            <button
              onClick={() => setShowForm(false)}
              className="neo-circle p-1.5 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleAdd} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Nombre del Cliente / Deudor *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ej. Empresa ABC, Carlos Méndez..."
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Descripción / Concepto del Cobro *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ej. Diseño de catálogo, venta de mercancía..."
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Teléfono WhatsApp (opcional)
                </label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="Ej. +58 412 1234567"
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Monto a Cobrar (USD) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amountUSD}
                  onChange={(e) => setAmountUSD(e.target.value)}
                  placeholder="0.00"
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs font-mono font-bold text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Fecha Emisión
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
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
                className="px-5 py-2 text-xs font-black text-[#19202D] bg-gradient-to-r from-[#00F0D1] to-[#0099FF] rounded-xl shadow-md cursor-pointer"
              >
                Guardar Cuenta por Cobrar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Receivables List */}
      <div className="neo-surface border border-slate-700/80 rounded-3xl p-6 shadow-[8px_8px_24px_rgba(10,13,20,0.9),-6px_-6px_18px_rgba(45,57,80,0.3)]">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider pb-3 border-b border-slate-800">
          Listado de Clientes &amp; Cuentas por Cobrar
        </h3>

        {sortedReceivables.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <HandCoins className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-sm text-slate-400 font-semibold">
              No tienes cuentas por cobrar registradas.
            </p>
          </div>
        ) : (
          <div className="space-y-3 mt-4">
            {sortedReceivables.map((item) => {
              const isPaid = item.status === 'pagado';
              const isEditing = editingId === item.id;

              if (isEditing) {
                return (
                  <form
                    key={item.id}
                    onSubmit={handleSaveEdit}
                    className="p-4 neo-inset rounded-2xl space-y-3 border border-slate-700"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={editClient}
                        onChange={(e) => setEditClient(e.target.value)}
                        placeholder="Cliente"
                        className="neo-surface rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="text"
                        required
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Descripción"
                        className="neo-surface rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="Teléfono WhatsApp"
                        className="neo-surface rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        placeholder="Monto USD"
                        className="neo-surface rounded-xl px-3 py-2 text-xs font-mono text-white"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="neo-surface px-3 py-1.5 text-xs text-slate-400 hover:text-white rounded-xl"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-[#00F0D1] text-[#19202D] text-xs font-black rounded-xl"
                      >
                        Guardar
                      </button>
                    </div>
                  </form>
                );
              }

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isPaid
                      ? 'neo-inset opacity-70 border-slate-800'
                      : 'neo-surface border-slate-700/70 hover:border-[#00F0D1]/50'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">
                          {item.clientName}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            isPaid
                              ? 'bg-emerald-500/15 text-[#00F0D1] border border-[#00F0D1]/30'
                              : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {isPaid ? 'Cobrado / Liquidado' : 'Pendiente de Cobro'}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 mt-1 font-medium">
                        {item.description}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1.5 font-mono">
                        <span>Fecha: {item.date}</span>
                        {item.dueDate && (
                          <>
                            <span>·</span>
                            <span className="text-amber-400">Vence: {item.dueDate}</span>
                          </>
                        )}
                        {item.clientPhone && (
                          <>
                            <span>·</span>
                            <span>Tel: {item.clientPhone}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Financial Figure */}
                    <div className="text-left sm:text-right shrink-0">
                      <p
                        className={`text-base font-black font-mono tabular-nums ${
                          isPaid ? 'text-slate-400 line-through' : 'text-[#00F0D1]'
                        }`}
                      >
                        {formatUSD(item.amountUSD)}
                      </p>
                      <p className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {formatBs(calcBs(item.amountUSD, bcvRate))}
                      </p>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleShareWhatsApp(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#00F0D1] to-[#0099FF] text-[#19202D] text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Recordar por WhatsApp</span>
                    </button>

                    <div className="flex items-center gap-2">
                      {!isPaid && (
                        <button
                          type="button"
                          onClick={() => setItemToPay(item)}
                          className="neo-surface px-3 py-1.5 text-xs font-bold text-[#00F0D1] hover:text-white rounded-xl border border-[#00F0D1]/40 cursor-pointer"
                        >
                          Marcar Cobrado
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="neo-circle p-1.5 text-slate-400 hover:text-white cursor-pointer"
                        title="Editar"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setItemToDelete(item.id)}
                        className="neo-circle p-1.5 text-slate-500 hover:text-[#FF5B68] cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation to pay modal */}
      <ConfirmModal
        isOpen={itemToPay !== null}
        title="¿Confirmar Cobro Realizado?"
        message={`¿Marcar como cobrada la cuenta de ${itemToPay?.clientName} por ${formatUSD(
          itemToPay?.amountUSD || 0
        )}?`}
        confirmText="Sí, marcar cobrado"
        onConfirm={() => {
          if (itemToPay) {
            markReceivableAsPaid(itemToPay.id);
            setItemToPay(null);
          }
        }}
        onClose={() => setItemToPay(null)}
      />

      {/* Confirmation to delete single item */}
      <ConfirmModal
        isOpen={itemToDelete !== null}
        title="¿Eliminar Cuenta por Cobrar?"
        message="Esta acción no se puede deshacer."
        confirmText="Eliminar"
        isDestructive={true}
        onConfirm={() => {
          if (itemToDelete) {
            deleteReceivable(itemToDelete);
            setItemToDelete(null);
          }
        }}
        onClose={() => setItemToDelete(null)}
      />

      {/* Confirmation to clear all */}
      <ConfirmModal
        isOpen={confirmClearOpen}
        title="¿Eliminar todas las cuentas por cobrar?"
        message="Se eliminarán todos los registros de cobro de clientes."
        confirmText="Sí, limpiar todo"
        isDestructive={true}
        onConfirm={clearReceivables}
        onClose={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
