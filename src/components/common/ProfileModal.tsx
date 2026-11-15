import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Upload,
  Check,
  User,
  Plus,
  Trash2,
  CheckCircle2,
  Users,
  Briefcase,
  Building2,
  TrendingUp,
  AlertCircle,
  Camera,
  RefreshCw,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';
import { UserProfile } from '../../types/finance.ts';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
];

const PRESET_COLORS = [
  { label: 'Cian Neón', color: '#00F0D1' },
  { label: 'Azul Eléctrico', color: '#0099FF' },
  { label: 'Esmeralda', color: '#10B981' },
  { label: 'Oro BCV', color: '#FFD700' },
  { label: 'Coral', color: '#FF5B68' },
  { label: 'Púrpura', color: '#A855F7' },
];

/**
 * Comprime y redimensiona cualquier imagen subida a un tamaño óptimo (256x256 max, JPEG 0.82)
 * Esto garantiza que el tamaño en base64 sea de ~15-25 KB, evitando el error QuotaExceededError de localStorage.
 */
const compressImage = (dataUrl: string, maxWidth = 256, maxHeight = 256, quality = 0.82): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } else {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
};

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const {
    data,
    updateProfile,
    profiles,
    activeProfileId,
    activeProfile,
    switchProfile,
    createProfile,
    deleteProfile,
  } = useFinance();

  const [activeTab, setActiveTab] = useState<'edit' | 'manage'>('edit');

  // Edit current profile fields
  const [name, setName] = useState(data.profile.name);
  const [title, setTitle] = useState(data.profile.title);
  const [avatarUrl, setAvatarUrl] = useState(data.profile.avatarUrl);
  const [accountType, setAccountType] = useState<UserProfile['accountType']>(
    data.profile.accountType || 'personal'
  );
  const [colorTag, setColorTag] = useState<string>(data.profile.colorTag || '#00F0D1');

  // New profile creation fields
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileTitle, setNewProfileTitle] = useState('');
  const [newProfileAccountType, setNewProfileAccountType] = useState<UserProfile['accountType']>('negocio');
  const [newProfileColor, setNewProfileColor] = useState('#00F0D1');
  const [newProfileAvatar, setNewProfileAvatar] = useState(PRESET_AVATARS[1]);
  const [copyCategories, setCopyCategories] = useState(true);

  // Status message
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const newFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(data.profile.name);
    setTitle(data.profile.title);
    setAvatarUrl(data.profile.avatarUrl);
    setAccountType(data.profile.accountType || 'personal');
    setColorTag(data.profile.colorTag || '#00F0D1');
  }, [data.profile, activeProfileId]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isNew = false) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessingPhoto(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        if (typeof reader.result === 'string') {
          try {
            const compressed = await compressImage(reader.result, 256, 256, 0.82);
            if (isNew) {
              setNewProfileAvatar(compressed);
            } else {
              setAvatarUrl(compressed);
              // Auto-guardado inmediato y persistente en almacenamiento local
              updateProfile({ avatarUrl: compressed });
              setFeedbackMsg({ text: '¡Foto guardada correctamente en el dispositivo!' });
              setTimeout(() => setFeedbackMsg(null), 3000);
            }
          } catch (err) {
            console.error('Error comprimiendo foto:', err);
            setFeedbackMsg({ text: 'Error procesando la imagen. Intenta con otra.', error: true });
          } finally {
            setIsProcessingPhoto(false);
          }
        }
      };
      reader.readAsDataURL(file);
    }
    // Reset input value so user can upload the same file again if desired
    e.target.value = '';
  };

  const handleRemovePhoto = () => {
    setAvatarUrl('');
    updateProfile({ avatarUrl: '' });
    setFeedbackMsg({ text: 'Foto eliminada. Se muestra icono predeterminado.' });
    setTimeout(() => setFeedbackMsg(null), 2500);
  };

  const handleSaveCurrent = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || 'Usuario',
      title: title.trim() || 'Administrador',
      avatarUrl: avatarUrl.trim(),
      accountType,
      colorTag,
    });
    setFeedbackMsg({ text: 'Perfil y foto guardados con éxito.' });
    setTimeout(() => {
      setFeedbackMsg(null);
      onClose();
    }, 1000);
  };

  const handleCreateNewProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;

    createProfile(
      {
        name: newProfileName.trim(),
        title: newProfileTitle.trim() || 'Administrador',
        avatarUrl: newProfileAvatar,
        accountType: newProfileAccountType,
        colorTag: newProfileColor,
      },
      copyCategories
    );

    setShowCreateForm(false);
    setNewProfileName('');
    setNewProfileTitle('');
    setFeedbackMsg({ text: `¡Perfil "${newProfileName.trim()}" creado y activado!` });
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleDelete = (id: string, profileName: string) => {
    if (window.confirm(`¿Seguro que deseas eliminar el perfil "${profileName}" y TODOS sus registros? Esta acción es irreversible.`)) {
      const res = deleteProfile(id);
      if (res.success) {
        setFeedbackMsg({ text: res.message });
      } else {
        setFeedbackMsg({ text: res.message, error: true });
      }
      setTimeout(() => setFeedbackMsg(null), 3000);
    }
  };

  const getAccountTypeIcon = (type?: string) => {
    switch (type) {
      case 'negocio':
        return <Briefcase className="w-3.5 h-3.5" />;
      case 'empresa':
        return <Building2 className="w-3.5 h-3.5" />;
      case 'inversion':
        return <TrendingUp className="w-3.5 h-3.5" />;
      default:
        return <User className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative neo-surface border border-slate-700/80 rounded-2xl sm:rounded-3xl w-full max-w-xl p-5 sm:p-7 shadow-[10px_10px_35px_rgba(10,13,20,0.95),-8px_-8px_25px_rgba(45,57,80,0.35)] z-10 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-150 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-slate-900 shadow-md shrink-0 border border-white/20"
              style={{ backgroundColor: colorTag || '#00F0D1' }}
            >
              {getAccountTypeIcon(accountType)}
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
                Gestión de Perfil de Usuario
              </h3>
              <p className="text-xs text-slate-400">
                Foto, nombre, rubro y datos guardados de forma 100% local
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="neo-circle w-9 h-9 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-2 mt-4 p-1 neo-inset rounded-2xl">
          <button
            onClick={() => setActiveTab('edit')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'edit'
                ? 'bg-gradient-to-r from-[#00F0D1] to-[#00A3FF] text-[#19202D] font-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Editar Perfil Activo</span>
          </button>

          <button
            onClick={() => setActiveTab('manage')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'manage'
                ? 'bg-gradient-to-r from-[#00F0D1] to-[#00A3FF] text-[#19202D] font-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Mis Perfiles ({profiles.length})</span>
          </button>
        </div>

        {feedbackMsg && (
          <div
            className={`mt-3 p-3 rounded-xl border text-xs flex items-center gap-2 animate-in fade-in duration-200 ${
              feedbackMsg.error
                ? 'bg-red-950/40 border-red-500/50 text-red-200'
                : 'bg-emerald-950/40 border-[#00F0D1]/50 text-[#00F0D1]'
            }`}
          >
            {feedbackMsg.error ? (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#00F0D1] shrink-0" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {/* Tab Content */}
        <div className="mt-4 flex-1 overflow-y-auto space-y-4 pr-1">
          {/* ========================================================
              TAB 1: EDIT ACTIVE PROFILE
             ======================================================== */}
          {activeTab === 'edit' && (
            <form onSubmit={handleSaveCurrent} className="space-y-4 animate-in fade-in duration-200">
              {/* Avatar Preview & Actions */}
              <div className="flex items-center gap-4 p-4 neo-inset rounded-2xl">
                <div
                  className="relative w-20 h-20 rounded-2xl overflow-hidden bg-slate-900 border-2 shrink-0 flex items-center justify-center shadow-lg"
                  style={{ borderColor: colorTag || '#00F0D1' }}
                >
                  {isProcessingPhoto ? (
                    <RefreshCw className="w-6 h-6 text-[#00F0D1] animate-spin" />
                  ) : avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Avatar de usuario"
                      className="w-full h-full object-cover"
                      onError={() => setAvatarUrl('')}
                    />
                  ) : (
                    <User className="w-9 h-9 text-slate-500" />
                  )}
                </div>

                <div className="space-y-2 flex-1">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => handleFileUpload(e, false)}
                    accept="image/*"
                    className="hidden"
                  />
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      disabled={isProcessingPhoto}
                      onClick={() => fileInputRef.current?.click()}
                      className="neo-surface flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-white border border-[#00F0D1]/40 rounded-xl hover:border-[#00F0D1] transition-all cursor-pointer shadow-sm disabled:opacity-50"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#00F0D1]" />
                      <span>{avatarUrl ? 'Cambiar Foto' : 'Subir Foto'}</span>
                    </button>

                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="neo-circle p-1.5 text-slate-400 hover:text-[#FF5B68] transition-colors cursor-pointer"
                        title="Quitar foto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Se comprime y almacena automáticamente en tu dispositivo (PNG, JPG o WebP).
                  </p>
                </div>
              </div>

              {/* Name & Title */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Nombre del Usuario / Titular
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Josmar Puerta"
                    className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Cargo o Descripción
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ej. Finanzas S&S / Gerencia"
                    className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                  />
                </div>
              </div>

              {/* Account Type Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Tipo de Cuenta / Rubro
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['personal', 'negocio', 'empresa', 'inversion'] as const).map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setAccountType(t)}
                      className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1 cursor-pointer ${
                        accountType === t
                          ? 'neo-surface border-[#00F0D1] text-[#00F0D1] shadow-md ring-1 ring-[#00F0D1]/50'
                          : 'neo-surface border-slate-700/60 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className={accountType === t ? 'text-[#00F0D1]' : 'text-slate-400'}>
                        {getAccountTypeIcon(t)}
                      </div>
                      <span className="text-[11px] font-bold capitalize">{t}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Tag Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Color Distintivo del Perfil
                </label>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {PRESET_COLORS.map((c) => (
                    <button
                      type="button"
                      key={c.color}
                      onClick={() => setColorTag(c.color)}
                      className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                        colorTag === c.color ? 'ring-2 ring-white scale-110 shadow-md' : 'opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.color }}
                      title={c.label}
                    >
                      {colorTag === c.color && <Check className="w-3.5 h-3.5 text-slate-900 stroke-[3]" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Presets */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  O elige una foto de galería predeterminada:
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {PRESET_AVATARS.map((url, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => {
                        setAvatarUrl(url);
                        updateProfile({ avatarUrl: url });
                        setFeedbackMsg({ text: 'Avatar seleccionado y guardado.' });
                        setTimeout(() => setFeedbackMsg(null), 2000);
                      }}
                      className={`w-10 h-10 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        avatarUrl === url
                          ? 'border-[#00F0D1] scale-105 shadow-[0_0_12px_rgba(0,240,209,0.5)]'
                          : 'border-slate-700 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt={`Preset ${idx}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="neo-surface px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white rounded-xl transition-colors cursor-pointer border border-slate-700"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-6 py-2.5 text-xs font-black text-[#19202D] bg-gradient-to-r from-[#00F0D1] to-[#0099FF] rounded-xl transition-all shadow-[0_0_15px_rgba(0,240,209,0.4)] hover:scale-[1.02] cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Guardar Cambios</span>
                </button>
              </div>
            </form>
          )}

          {/* ========================================================
              TAB 2: MANAGE PROFILES & CREATE
             ======================================================== */}
          {activeTab === 'manage' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Header with New Profile button */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">
                    Perfiles Almacenados en este Dispositivo
                  </span>
                  <p className="text-[11px] text-slate-400">
                    Cada perfil posee su propia contabilidad independiente.
                  </p>
                </div>

                {!showCreateForm && (
                  <button
                    onClick={() => setShowCreateForm(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#00F0D1] to-[#0099FF] text-[#19202D] text-xs font-black shadow-sm transition-all cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Crear Nuevo Perfil</span>
                  </button>
                )}
              </div>

              {/* Inline Create Form */}
              {showCreateForm && (
                <form
                  onSubmit={handleCreateNewProfile}
                  className="p-4 rounded-2xl neo-surface border border-[#00F0D1]/40 space-y-3 shadow-lg animate-in slide-in-from-top-3 duration-200"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <span className="text-xs font-bold text-[#00F0D1] flex items-center gap-1.5">
                      <Plus className="w-4 h-4 stroke-[3]" />
                      Registrar Nuevo Perfil Financiero
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Nombre del Perfil *
                      </label>
                      <input
                        type="text"
                        required
                        value={newProfileName}
                        onChange={(e) => setNewProfileName(e.target.value)}
                        placeholder="Ej. Mi Negocio / Tienda..."
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Descripción o Rubro
                      </label>
                      <input
                        type="text"
                        value={newProfileTitle}
                        onChange={(e) => setNewProfileTitle(e.target.value)}
                        placeholder="Ej. Venta de Repuestos..."
                        className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#00F0D1]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Tipo de Perfil
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(['personal', 'negocio', 'empresa', 'inversion'] as const).map((t) => (
                        <button
                          type="button"
                          key={t}
                          onClick={() => setNewProfileAccountType(t)}
                          className={`p-2 rounded-xl border text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                            newProfileAccountType === t
                              ? 'neo-surface border-[#00F0D1] text-[#00F0D1] font-bold'
                              : 'neo-surface border-slate-700/60 text-slate-400 hover:text-white'
                          }`}
                        >
                          {getAccountTypeIcon(t)}
                          <span className="text-[11px] capitalize">{t}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="neo-surface px-3 py-1.5 text-xs text-slate-400 hover:text-white rounded-xl"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-black text-[#19202D] bg-gradient-to-r from-[#00F0D1] to-[#0099FF] rounded-xl shadow-md cursor-pointer"
                    >
                      Crear y Activar
                    </button>
                  </div>
                </form>
              )}

              {/* Profiles list */}
              <div className="space-y-2">
                {profiles.map((p) => {
                  const isCurrent = p.id === activeProfileId;
                  return (
                    <div
                      key={p.id}
                      className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'neo-surface border-[#00F0D1] ring-1 ring-[#00F0D1]/40'
                          : 'neo-surface border-slate-700/60 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-10 h-10 rounded-xl overflow-hidden bg-slate-900 border flex items-center justify-center shrink-0 shadow-sm"
                          style={{ borderColor: p.colorTag || '#00F0D1' }}
                        >
                          {p.avatarUrl ? (
                            <img src={p.avatarUrl} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-5 h-5 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white truncate">{p.name}</span>
                            {isCurrent && (
                              <span className="text-[9px] font-mono font-black text-[#19202D] bg-[#00F0D1] px-1.5 py-0.2 rounded shadow-sm">
                                ACTIVO
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 block truncate">{p.title}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!isCurrent && (
                          <button
                            type="button"
                            onClick={() => switchProfile(p.id)}
                            className="neo-surface px-3 py-1 text-xs font-bold text-[#00F0D1] hover:text-white rounded-xl border border-[#00F0D1]/30 cursor-pointer"
                          >
                            Activar
                          </button>
                        )}
                        {profiles.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id, p.name)}
                            className="neo-circle p-1.5 text-slate-500 hover:text-[#FF5B68] transition-colors cursor-pointer"
                            title="Eliminar perfil"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
