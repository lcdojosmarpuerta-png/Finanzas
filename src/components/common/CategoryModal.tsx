import React, { useState } from 'react';
import { Tag, Plus, Trash2, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_COLORS = [
  '#B52328', // Apple Red
  '#1E5C3E', // Basil
  '#D99B26', // Swiss Cheese Gold
  '#143A2A', // Fig
  '#C2592E', // Terracotta
  '#2E7D6F', // Deep Sage Teal
  '#8B3A62', // Plum Berry
  '#3A5A8C', // Slate Cobalt
  '#A66A2C', // Warm Ochre
  '#5C6760', // Warm Slate
];

export const CategoryModal: React.FC<CategoryModalProps> = ({ isOpen, onClose }) => {
  const { data, addCategory, deleteCategory } = useFinance();
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('expense');
  const [name, setName] = useState('');
  const [color, setColor] = useState('#B52328');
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
        className="fixed inset-0 bg-[#1A241E]/65 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-white border border-[#143A2A]/15 rounded-3xl w-full max-w-lg shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header Fig #143A2A */}
        <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#E6B84C]" />
              Administrar Categorías
            </h3>
            <p className="text-xs text-white/75 mt-0.5">
              Crea categorías personalizadas y asígnales colores distintivos.
            </p>
          </div>
          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 text-white w-8 h-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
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
                setColor('#1E5C3E');
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'income'
                  ? 'bg-[#1E5C3E] text-white shadow-sm'
                  : 'text-[#5C6760] hover:text-[#1A241E]'
              }`}
            >
              Categorías de Ingresos
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('expense');
                setColor('#B52328');
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'expense'
                  ? 'bg-[#B52328] text-white shadow-sm'
                  : 'text-[#5C6760] hover:text-[#1A241E]'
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
                className="flex-1 bg-white border border-[#143A2A]/15 rounded-xl px-3 py-1.5 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#143A2A]"
              />
              <button
                type="submit"
                className={`flex items-center gap-1 px-4 py-1.5 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer shrink-0 transition-colors ${
                  activeTab === 'income'
                    ? 'bg-[#1E5C3E] hover:bg-[#15452E]'
                    : 'bg-[#B52328] hover:bg-[#8E1A1E]'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {/* Color picker */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-[#5C6760] mr-1 font-semibold">Color:</span>
                {PRESET_COLORS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                      color === c ? 'scale-125 ring-2 ring-[#1A241E] shadow-xs' : 'opacity-75 hover:opacity-100'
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
                  className="w-full bg-white border border-[#143A2A]/15 rounded-xl px-2.5 py-1 text-[11px] text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#143A2A]"
                />
              </div>
            </div>
          </form>

          {/* List of existing categories */}
          <div className="mt-4 flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-60">
            <span className="text-[11px] font-bold text-[#5C6760] uppercase tracking-wider block mb-1">
              Existentes ({currentCategories.length})
            </span>
            {currentCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[#F4F1EA] border border-[#143A2A]/10 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 shadow-xs"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.imageUrl && (
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="w-5 h-5 rounded object-cover border border-[#143A2A]/15"
                      onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                    />
                  )}
                  <span className="text-xs text-[#1A241E] font-bold">{cat.name}</span>
                </div>

                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  className="p-1 text-[#5C6760] hover:text-[#B52328] transition-colors cursor-pointer"
                  title="Eliminar categoría"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="mt-4 pt-3 border-t border-[#143A2A]/10 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-bold bg-[#143A2A] hover:bg-[#0E291D] text-white rounded-xl cursor-pointer shadow-xs"
            >
              Listo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
