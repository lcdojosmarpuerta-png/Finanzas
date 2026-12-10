import React, { useState } from 'react';
import { Tag, Plus, Trash2, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_COLORS = [
  '#7B5BF2',
  '#09184D',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#A855F7',
  '#EC4899',
  '#808085',
];

export const CategoryModal: React.FC<CategoryModalProps> = ({ isOpen, onClose }) => {
  const { data, addCategory, deleteCategory } = useFinance();
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('income');
  const [name, setName] = useState('');
  const [color, setColor] = useState('#7B5BF2');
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
        className="fixed inset-0 bg-[#09184D]/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-white border border-[#09184D]/15 rounded-3xl w-full max-w-lg shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header con color Menu #09184D */}
        <div className="bg-[#09184D] px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#7B5BF2]" />
              Administrar Categorías
            </h3>
            <p className="text-xs text-[#EDF2FA]/75 mt-0.5">
              Crea nuevas categorías personalizadas y asígnales colores distintivos.
            </p>
          </div>
          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 text-white w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto flex flex-col">
          {/* Tab switch */}
          <div className="flex rounded-2xl neo-inset p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('income');
                setColor('#7B5BF2');
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'income'
                  ? 'bg-[#7B5BF2] text-white shadow-sm'
                  : 'text-[#808085] hover:text-[#2F2E2E]'
              }`}
            >
              Categorías de Ingresos
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('expense');
                setColor('#09184D');
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'expense'
                  ? 'bg-[#7B5BF2] text-white shadow-sm'
                  : 'text-[#808085] hover:text-[#2F2E2E]'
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
                className="flex-1 bg-white border border-[#09184D]/12 rounded-xl px-3 py-1.5 text-xs text-[#2F2E2E] placeholder-[#808085] focus:outline-none focus:border-[#7B5BF2]"
              />
              <button
                type="submit"
                className="flex items-center gap-1 px-4 py-1.5 bg-[#7B5BF2] hover:bg-[#6846E8] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {/* Color picker */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-[#808085] mr-1">Color:</span>
                {PRESET_COLORS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                      color === c ? 'scale-125 ring-2 ring-[#2F2E2E] shadow-xs' : 'opacity-75 hover:opacity-100'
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
                  className="w-full bg-white border border-[#09184D]/12 rounded-xl px-2.5 py-1 text-[11px] text-[#2F2E2E] placeholder-[#808085] focus:outline-none"
                />
              </div>
            </div>
          </form>

          {/* List of existing categories */}
          <div className="mt-4 flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-60">
            <span className="text-[11px] font-bold text-[#808085] uppercase tracking-wider block mb-1">
              Existentes ({currentCategories.length})
            </span>
            {currentCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[#EDF2FA] border border-[#09184D]/10 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full shrink-0 shadow-xs"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.imageUrl && (
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="w-5 h-5 rounded object-cover border border-[#09184D]/15"
                      onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                    />
                  )}
                  <span className="text-xs text-[#2F2E2E] font-semibold">{cat.name}</span>
                </div>

                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  className="p-1 text-[#808085] hover:text-rose-600 transition-colors cursor-pointer"
                  title="Eliminar categoría"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="mt-4 pt-3 border-t border-[#09184D]/10 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-bold bg-[#7B5BF2] hover:bg-[#6846E8] text-white rounded-xl cursor-pointer shadow-xs"
            >
              Listo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
