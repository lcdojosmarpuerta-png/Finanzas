import React, { useState, useRef, useEffect } from 'react';
import {
  X,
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
  { label: 'Fig', color: '#143A2A' },
  { label: 'Basil', color: '#1E5C3E' },
  { label: 'Swiss Cheese', color: '#E6B84C' },
  { label: 'Apple Red', color: '#B52328' },
  { label: 'Terracotta', color: '#C2592E' },
  { label: 'Slate', color: '#5C6760' },
];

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
    switchProfile,
    createProfile,
    deleteProfile,
  } = useFinance();

  const [activeTab, setActiveTab] = useState<'edit' | 'manage'>('edit');

  const [name, setName] = useState(data.profile.name);
  const [title, setTitle] = useState(data.profile.title);
  const [avatarUrl, setAvatarUrl] = useState(data.profile.avatarUrl);
  const [accountType, setAccountType] = useState<UserProfile['accountType']>(
    data.profile.accountType || 'personal'
  );
  const [colorTag, setColorTag] = useState<string>(data.profile.colorTag || '#E6B84C');

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileTitle, setNewProfileTitle] = useState('');
  const [newProfileAccountType, setNewProfileAccountType] = useState<UserProfile['accountType']>('negocio');
  const [newProfileColor] = useState('#1E5C3E');
  const [newProfileAvatar, setNewProfileAvatar] = useState(PRESET_AVATARS[1]);
  const [copyCategories] = useState(true);

  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(data.profile.name);
    setTitle(data.profile.title);
    setAvatarUrl(data.profile.avatarUrl);
    setAccountType(data.profile.accountType || 'personal');
    setColorTag(data.profile.colorTag || '#E6B84C');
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

  const handleDelete = (id: string) => {
    const res = deleteProfile(id);
    if (res.success) {
      setFeedbackMsg({ text: res.message });
    } else {
      setFeedbackMsg({ text: res.message, error: true });
    }
    setTimeout(() => setFeedbackMsg(null), 3000);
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
        className="fixed inset-0 bg-[#1A241E]/65 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-white border border-[#143A2A]/15 rounded-3xl w-full max-w-xl shadow-2xl z-10 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-150 overflow-hidden">
        {/* Header Fig #143A2A */}
        <div className="bg-[#143A2A] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-[#1A241E] shadow-sm shrink-0"
              style={{
                backgroundColor: colorTag || '#E6B84C',
                color: colorTag === '#E6B84C' ? '#1A241E' : '#FFFFFF',
              }}
            >
              {getAccountTypeIcon(accountType)}
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
                Gestión de Perfil de Usuario
              </h3>
              <p className="text-xs text-white/75">
                Foto, nombre, rubro y datos guardados de forma 100% local
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 flex-1 overflow-y-auto flex flex-col">
          {/* Tab Selector */}
          <div className="flex items-center gap-2 p-1 neo-inset rounded-2xl">
            <button
              onClick={() => setActiveTab('edit')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'edit'
                  ? 'bg-[#143A2A] text-white shadow-xs'
                  : 'text-[#5C6760] hover:text-[#1A241E]'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Editar Perfil Activo</span>
            </button>

            <button
              onClick={() => setActiveTab('manage')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'manage'
                  ? 'bg-[#143A2A] text-white shadow-xs'
                  : 'text-[#5C6760] hover:text-[#1A241E]'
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
                  ? 'bg-[#B52328]/10 border-[#B52328]/30 text-[#B52328]'
                  : 'bg-[#1E5C3E]/10 border-[#1E5C3E]/30 text-[#1E5C3E]'
              }`}
            >
              {feedbackMsg.error ? (
                <AlertCircle className="w-4 h-4 text-[#B52328] shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#1E5C3E] shrink-0" />
              )}
              <span className="font-semibold">{feedbackMsg.text}</span>
            </div>
          )}

          {/* Tab Content */}
          <div className="mt-4 flex-1 overflow-y-auto space-y-4 pr-1">
            {activeTab === 'edit' && (
              <form onSubmit={handleSaveCurrent} className="space-y-4 animate-in fade-in duration-200">
                {/* Avatar Preview & Actions */}
                <div className="flex items-center gap-4 p-4 neo-inset rounded-2xl">
                  <div
                    className="relative w-20 h-20 rounded-2xl overflow-hidden bg-white border-2 shrink-0 flex items-center justify-center shadow-xs"
                    style={{ borderColor: colorTag || '#E6B84C' }}
                  >
                    {isProcessingPhoto ? (
                      <RefreshCw className="w-6 h-6 text-[#143A2A] animate-spin" />
                    ) : avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt="Avatar de usuario"
                        className="w-full h-full object-cover"
                        onError={() => setAvatarUrl('')}
                      />
                    ) : (
                      <User className="w-9 h-9 text-[#5C6760]" />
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
                        className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold bg-[#143A2A] hover:bg-[#0E291D] text-white rounded-xl transition-all cursor-pointer shadow-xs disabled:opacity-50"
                      >
                        <Camera className="w-3.5 h-3.5 text-[#E6B84C]" />
                        <span>{avatarUrl ? 'Cambiar Foto' : 'Subir Foto'}</span>
                      </button>

                      {avatarUrl && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="p-1.5 rounded-lg bg-white text-[#5C6760] hover:text-[#B52328] transition-colors cursor-pointer"
                          title="Quitar foto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-[10px] text-[#5C6760]">
                      Se comprime y almacena automáticamente en tu dispositivo (PNG, JPG o WebP).
                    </p>
                  </div>
                </div>

                {/* Name & Title */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#1A241E] mb-1">
                      Nombre del Usuario / Titular
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej. Josmar Puerta"
                      className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#143A2A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1A241E] mb-1">
                      Cargo o Descripción
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ej. Finanzas S&S / Gerencia"
                      className="w-full neo-inset rounded-xl px-3 py-2 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#143A2A]"
                    />
                  </div>
                </div>

                {/* Account Type Selector */}
                <div>
                  <label className="block text-xs font-bold text-[#1A241E] mb-1.5">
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
                            ? 'bg-[#143A2A] border-[#143A2A] text-white shadow-xs'
                            : 'neo-inset text-[#5C6760] hover:text-[#1A241E]'
                        }`}
                      >
                        <div>{getAccountTypeIcon(t)}</div>
                        <span className="text-[11px] font-bold capitalize">{t}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Tag Selector */}
                <div>
                  <label className="block text-xs font-bold text-[#1A241E] mb-1.5">
                    Color Distintivo del Perfil
                  </label>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {PRESET_COLORS.map((c) => (
                      <button
                        type="button"
                        key={c.color}
                        onClick={() => setColorTag(c.color)}
                        className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                          colorTag === c.color ? 'ring-2 ring-[#1A241E] scale-110 shadow-xs' : 'opacity-75 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.color }}
                        title={c.label}
                      >
                        {colorTag === c.color && (
                          <Check
                            className={`w-3.5 h-3.5 stroke-[3] ${
                              c.color === '#E6B84C' ? 'text-[#1A241E]' : 'text-white'
                            }`}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Presets */}
                <div>
                  <label className="block text-[11px] font-semibold text-[#5C6760] mb-1.5">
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
                            ? 'border-[#1E5C3E] scale-105 shadow-xs'
                            : 'border-[#143A2A]/15 opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img src={url} alt={`Preset ${idx}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#143A2A]/10">
                  <button
                    type="button"
                    onClick={onClose}
                    className="neo-circle px-4 py-2 text-xs font-semibold text-[#5C6760] hover:text-[#1A241E] rounded-xl transition-colors cursor-pointer"
                  >
                    Cerrar
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-6 py-2.5 text-xs font-bold text-white bg-[#1E5C3E] hover:bg-[#15452E] rounded-xl transition-all shadow-sm cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Guardar Cambios</span>
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'manage' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-[#1A241E] block">
                      Perfiles Almacenados en este Dispositivo
                    </span>
                    <p className="text-[11px] text-[#5C6760]">
                      Cada perfil posee su propia contabilidad independiente.
                    </p>
                  </div>

                  {!showCreateForm && (
                    <button
                      onClick={() => setShowCreateForm(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1E5C3E] hover:bg-[#15452E] text-white text-xs font-bold shadow-xs transition-all cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Crear Nuevo Perfil</span>
                    </button>
                  )}
                </div>

                {showCreateForm && (
                  <form
                    onSubmit={handleCreateNewProfile}
                    className="p-4 rounded-2xl neo-inset space-y-3 animate-in slide-in-from-top-3 duration-200"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-[#143A2A]/10">
                      <span className="text-xs font-bold text-[#1A241E] flex items-center gap-1.5">
                        <Plus className="w-4 h-4 text-[#1E5C3E]" />
                        Registrar Nuevo Perfil Financiero
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowCreateForm(false)}
                        className="text-[#5C6760] hover:text-[#1A241E] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#1A241E] mb-1">
                          Nombre del Perfil *
                        </label>
                        <input
                          type="text"
                          required
                          value={newProfileName}
                          onChange={(e) => setNewProfileName(e.target.value)}
                          placeholder="Ej. Mi Negocio / Tienda..."
                          className="w-full bg-white border border-[#143A2A]/15 rounded-xl px-3 py-2 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#143A2A]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#1A241E] mb-1">
                          Descripción o Rubro
                        </label>
                        <input
                          type="text"
                          value={newProfileTitle}
                          onChange={(e) => setNewProfileTitle(e.target.value)}
                          placeholder="Ej. Venta de Repuestos..."
                          className="w-full bg-white border border-[#143A2A]/15 rounded-xl px-3 py-2 text-xs text-[#1A241E] placeholder-[#5C6760] focus:outline-none focus:border-[#143A2A]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1A241E] mb-1">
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
                                ? 'bg-[#143A2A] border-[#143A2A] text-white font-bold'
                                : 'bg-white border-[#143A2A]/12 text-[#5C6760] hover:text-[#1A241E]'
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
                        className="px-3 py-1.5 text-xs text-[#5C6760] hover:text-[#1A241E] rounded-xl cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-bold text-white bg-[#1E5C3E] hover:bg-[#15452E] rounded-xl shadow-xs cursor-pointer"
                      >
                        Crear y Activar
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {profiles.map((p) => {
                    const isCurrent = p.id === activeProfileId;
                    return (
                      <div
                        key={p.id}
                        className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                          isCurrent
                            ? 'bg-[#F4F1EA] border-[#143A2A]'
                            : 'bg-white border-[#143A2A]/10 hover:border-[#143A2A]/40'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-xl overflow-hidden bg-white border-2 flex items-center justify-center shrink-0"
                            style={{ borderColor: p.colorTag || '#E6B84C' }}
                          >
                            {p.avatarUrl ? (
                              <img src={p.avatarUrl} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              <User className="w-5 h-5 text-[#5C6760]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[#1A241E] truncate">{p.name}</span>
                              {isCurrent && (
                                <span className="text-[9px] font-mono font-bold text-white bg-[#1E5C3E] px-1.5 py-0.5 rounded">
                                  ACTIVO
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-[#5C6760] block truncate">{p.title}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {!isCurrent && (
                            <button
                              type="button"
                              onClick={() => switchProfile(p.id)}
                              className="px-3 py-1 text-xs font-bold text-[#143A2A] hover:bg-[#143A2A] hover:text-white rounded-xl border border-[#143A2A]/30 cursor-pointer transition-colors"
                            >
                              Activar
                            </button>
                          )}
                          {profiles.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDelete(p.id)}
                              className="p-1.5 text-[#5C6760] hover:text-[#B52328] transition-colors cursor-pointer"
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
    </div>
  );
};
