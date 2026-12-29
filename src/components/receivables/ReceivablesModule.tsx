import React, { useState } from 'react';
import {
  HandCoins,
  Plus,
  Trash2,
  Edit2,
  MessageCircle,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { formatUSD, formatBs, calcBs } from '../../services/bcvService.ts';
import { ReceivableItem } from '../../types/finance.ts';
import { ConfirmModal } from '../common/ConfirmModal.tsx';
import { HollyCornerAccent } from '../common/ChristmasDecor.tsx';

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
    sortOrder,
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

    const phoneDigits = (item.clientPhone || '').replace(/[^\d]/g, '');
    const encoded = encodeURIComponent(message);
    const waUrl = phoneDigits
      ? `https://api.whatsapp.com/send?phone=${phoneDigits}&text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;

    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  const sortedReceivables = [...data.receivables].sort((a, b) => {
    const timeA = new Date(a.date).getTime() || 0;
    const timeB = new Date(b.date).getTime() || 0;
    return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
  });

  return (
    <div className="space-y-5">
      {/* Top Festive Evergreen Hero Card */}
      <div className="rounded-3xl bg-[#143A2A] text-white p-5 sm:p-6 shadow-md relative overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#B52328] via-[#E6B84C] to-[#1E5C3E] absolute top-0 left-0 right-0" />
        <HollyCornerAccent position="top-right" className="opacity-70" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#E6B84C] text-[#1A241E] flex items-center justify-center shrink-0 shadow-xs">
              <HandCoins className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-white/75 uppercase tracking-wider block">
                Total Cuentas Pendientes por Cobrar
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="font-display text-2xl sm:text-4xl font-extrabold text-white tabular-nums">
                  {formatUSD(totalReceivablesPendingUSD)}
                </span>
                <span className="text-xs text-[#E6B84C] font-bold font-mono">USD</span>
              </div>
              <div className="text-xs font-mono text-white/80 mt-0.5 tabular-nums">
                Equivalente: {formatBs(calcBs(totalReceivablesPendingUSD, bcvRate))} · @ Bs. {bcvRate.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Actions: Cuenta por Cobrar + Limpiar todo */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-[#E6B84C] hover:bg-[#CFA034] text-[#1A241E] font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{showForm ? 'Ocultar Formulario' : 'Cuenta por Cobrar'}</span>
            </button>

            <button
              onClick={() => setConfirmClearOpen(true)}
              disabled={data.receivables.length === 0}
              className="flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold bg-white/10 hover:bg-[#B52328] text-white rounded-xl transition-all disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Conditional Formulario Agregar Cuenta por Cobrar */}
      {showForm && (
        <div className="neo-surface rounded-2xl p-5 sm:p-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-[#143A2A]/10">
            <h3 className="font-display text-base font-bold text-[#1A241E] tracking-tight flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#1E5C3E]" />
              Registrar Cuenta por Cobrar
            </h3>
            <button
              onClick={() => setShowForm(false)}
              className="neo-circle p-1.5 text-[#5C6760] hover:text-[#1A241E] rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleAdd} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
                  Nombre del Cliente / Deudor *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ej. Empresa ABC, Carlos Méndez..."
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#1E5C3E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
                  Descripción / Concepto del Cobro *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ej. Diseño de catálogo, venta de mercancía..."
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#1E5C3E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
                  Teléfono WhatsApp (opcional)
                </label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="Ej. +58 412 1234567"
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#1E5C3E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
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
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#1E5C3E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A241E] mb-1">
                  Fecha Emisión
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full neo-inset rounded-xl px-3.5 py-2 text-xs font-mono text-[#1A241E] focus:outline-none focus:border-[#1E5C3E]"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="neo-circle px-4 py-2 text-xs font-bold text-[#5C6760] hover:text-[#1A241E] rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-[#1E5C3E] hover:bg-[#15452E] rounded-xl shadow-sm cursor-pointer"
              >
                Guardar Cuenta por Cobrar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Receivables List */}
      <div className="neo-surface rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#143A2A]/10 flex items-center justify-between">
          <h3 className="font-display text-sm sm:text-base font-bold text-[#1A241E]">
            Listado de Clientes &amp; Cuentas por Cobrar
          </h3>
          <span className="text-xs font-mono text-[#5C6760]">
            {sortedReceivables.length} {sortedReceivables.length === 1 ? 'registro' : 'registros'}
          </span>
        </div>

        {sortedReceivables.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-[#1E5C3E]/10 text-[#1E5C3E] flex items-center justify-center mx-auto">
              <HandCoins className="w-5 h-5" />
            </div>
            <p className="font-display text-sm text-[#1A241E] font-bold">
              No tienes cuentas por cobrar registradas
            </p>
            <p className="text-xs text-[#5C6760]">
              Registra una nueva cuenta para llevar control de cobros y enviar recordatorios.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#143A2A]/8">
            {sortedReceivables.map((item) => {
              const isPaid = item.status === 'pagado';
              const isEditing = editingId === item.id;

              if (isEditing) {
                return (
                  <form
                    key={item.id}
                    onSubmit={handleSaveEdit}
                    className="p-4 sm:p-5 bg-[#F4F1EA]/70 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={editClient}
                        onChange={(e) => setEditClient(e.target.value)}
                        placeholder="Cliente"
                        className="bg-white border border-[#143A2A]/15 rounded-xl px-3 py-2 text-xs text-[#1A241E] focus:outline-none focus:border-[#1E5C3E]"
                      />
                      <input
                        type="text"
                        required
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Descripción"
                        className="bg-white border border-[#143A2A]/15 rounded-xl px-3 py-2 text-xs text-[#1A241E] focus:outline-none focus:border-[#1E5C3E]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="Teléfono WhatsApp"
                        className="bg-white border border-[#143A2A]/15 rounded-xl px-3 py-2 text-xs text-[#1A241E] focus:outline-none focus:border-[#1E5C3E]"
                      />
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        placeholder="Monto USD"
                        className="bg-white border border-[#143A2A]/15 rounded-xl px-3 py-2 text-xs font-mono font-bold text-[#1A241E] focus:outline-none focus:border-[#1E5C3E]"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="neo-circle px-3 py-1.5 text-xs font-semibold text-[#5C6760] hover:text-[#1A241E] rounded-xl cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-[#1E5C3E] hover:bg-[#15452E] text-white text-xs font-bold rounded-xl cursor-pointer"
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
                  className={`p-4 sm:p-5 transition-colors ${
                    isPaid
                      ? 'bg-[#F4F1EA]/80 opacity-75'
                      : 'hover:bg-[#F4F1EA]/50'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display text-sm sm:text-base font-bold text-[#1A241E]">
                          {item.clientName}
                        </span>
                        <span className="text-[#5C6760]">·</span>
                        <span
                          className={`text-xs font-bold ${
                            isPaid ? 'text-[#1E5C3E]' : 'text-[#9E7416]'
                          }`}
                        >
                          {isPaid ? 'Cobrado / Liquidado' : 'Pendiente de Cobro'}
                        </span>
                      </div>

                      <p className="text-xs text-[#1A241E]/90 mt-1 font-medium">
                        {item.description}
                      </p>

                      <div className="flex items-center gap-2 text-[11px] text-[#5C6760] mt-1.5 font-mono flex-wrap">
                        <span>Fecha: {item.date}</span>
                        {item.dueDate && (
                          <>
                            <span>·</span>
                            <span className="text-[#B52328] font-bold">Vence: {item.dueDate}</span>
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
                        className={`text-base sm:text-lg font-bold font-mono tabular-nums ${
                          isPaid ? 'text-[#5C6760] line-through' : 'text-[#1E5C3E]'
                        }`}
                      >
                        {formatUSD(item.amountUSD)} USD
                      </p>
                      <p className="text-[11px] font-mono text-[#5C6760] tabular-nums">
                        {formatBs(calcBs(item.amountUSD, bcvRate))}
                      </p>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#143A2A]/8 gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleShareWhatsApp(item)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E5C3E] hover:bg-[#15452E] text-white text-xs font-bold transition-all shadow-xs cursor-pointer whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Recordar por WhatsApp</span>
                    </button>

                    <div className="flex items-center gap-2">
                      {!isPaid && (
                        <button
                          type="button"
                          onClick={() => setItemToPay(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#E6B84C] hover:bg-[#CFA034] text-[#1A241E] rounded-xl cursor-pointer transition-colors whitespace-nowrap shadow-xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Marcar Cobrado</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="neo-circle p-2 text-[#5C6760] hover:text-[#143A2A] rounded-xl cursor-pointer"
                        title="Editar"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setItemToDelete(item.id)}
                        className="neo-circle p-2 text-[#5C6760] hover:text-[#B52328] rounded-xl cursor-pointer"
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
