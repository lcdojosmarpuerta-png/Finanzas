import React, { useState } from 'react';
import { Tag, Plus, Trash2, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { Category } from '../../types/finance.ts';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_COLORS = [
  '#00F0D1',
  '#0099FF',
  '#10B981',
  '#FFD700',
  '#FF5B68',
  '#A855F7',
  '#EC4899',
  '#64748B',
];

export const CategoryModal: React.FC<CategoryModalProps> = ({ isOpen, onClose }) => {
  const { data, addCategory, deleteCategory } = useFinance();
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('income');
  const [name, setName] = useState('');
  const [color, setColor] = useState('#00F0D1');
  const [imageUrl, setImageUrl] = useState('');

  if (!isOpen) return null;

  const currentCategories = data.categories.filter((c) => c.type === activeTab);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addCategory({
      name: name.trim(),
      type: activeTab,
      color,
      imageUrl: imageUrl.trim() || undefined,
    });

    setName('');
    setImageUrl('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative neo-surface border border-slate-700/80 rounded-3xl w-full max-w-lg p-6 shadow-[10px_10px_35px_rgba(10,13,20,0.95),-8px_-8px_25px_rgba(45,57,80,0.35)] z-10 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        <button
          onClick={onClose}
          className="neo-circle absolute top-4 right-4 text-slate-400 hover:text-white w-8 h-8 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-base font-black text-white tracking-tight flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#00F0D1]" />
          Administrar Categorías
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Crea nuevas categorías personalizadas y asígnales colores distintivos.
        </p>

        {/* Tab switch */}
        <div className="mt-4 flex rounded-2xl neo-inset p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('income');
              setColor('#00F0D1');
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'income'
                ? 'bg-gradient-to-r from-[#00F0D1] to-[#0099FF] text-[#19202D] font-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Categorías de Ingresos
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('expense');
              setColor('#FF5B68');
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'expense'
                ? 'bg-gradient-to-r from-[#FF5B68] to-red-600 text-white font-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Categorías de Egresos
          </button>
        </div>

        {/* Form to add new */}
        <form onSubmit={handleAdd} className="mt-4 p-4 neo-inset rounded-2xl space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`Nueva categoría de ${activeTab === 'income' ? 'ingreso' : 'egreso'}...`}
              className="flex-1 neo-surface border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
            />
            <button
              type="submit"
              className="flex items-center gap-1 px-4 py-1.5 bg-gradient-to-r from-[#00F0D1] to-[#0099FF] text-[#19202D] text-xs font-black rounded-xl shadow-md cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Agregar</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Color picker */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-slate-400 mr-1">Color:</span>
              {PRESET_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                    color === c ? 'scale-125 ring-2 ring-white shadow-sm' : 'opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>

            {/* Optional Image URL */}
            <div className="flex-1">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="URL de icono/imagen (opcional)"
                className="w-full neo-surface border border-slate-700/80 rounded-xl px-2.5 py-1 text-xs text-white placeholder-slate-500 focus:outline-none text-[11px]"
              />
            </div>
          </div>
        </form>

        {/* List of existing categories */}
        <div className="mt-4 flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-60">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Existentes ({currentCategories.length})
          </span>
          {currentCategories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between p-2.5 rounded-xl neo-surface border border-slate-700/60 hover:border-slate-500 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                  style={{ backgroundColor: cat.color }}
                />
                {cat.imageUrl && (
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="w-5 h-5 rounded object-cover border border-slate-700"
                    onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                  />
                )}
                <span className="text-xs text-slate-200 font-medium">{cat.name}</span>
              </div>

              <button
                type="button"
                onClick={() => deleteCategory(cat.id)}
                className="neo-circle p-1 text-slate-500 hover:text-[#FF5B68] transition-colors cursor-pointer"
                title="Eliminar categoría"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="neo-surface px-4 py-1.5 text-xs font-bold text-slate-300 hover:text-white rounded-xl border border-slate-700 cursor-pointer"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
