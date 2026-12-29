import React, { useState, useRef, useEffect } from 'react';
import { User, Users, Check, ChevronDown } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.tsx';

export const UserProfileBar: React.FC = () => {
  const { data, profiles, activeProfileId, switchProfile } = useFinance();
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [lastLoginDate] = useState<string>(() => {
    const saved = localStorage.getItem('finanzas_last_login_date');
    if (saved) return saved;
    const current = new Date().toLocaleDateString('es-VE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    localStorage.setItem('finanzas_last_login_date', current);
    return current;
  });

  useEffect(() => {
    if (!isSwitcherOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsSwitcherOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSwitcherOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isSwitcherOpen]);

  const activeUserName = data.profile.name || 'Josmar Puerta';

  const handleSelectProfile = (profileId: string) => {
    switchProfile(profileId);
    setIsSwitcherOpen(false);
  };

  return (
    <div className="relative flex items-center justify-between gap-3 neo-surface rounded-2xl px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl overflow-hidden bg-[#F4F1EA] border-2 flex items-center justify-center shrink-0"
          style={{ borderColor: data.profile.colorTag || '#E6B84C' }}
        >
          {data.profile.avatarUrl ? (
            <img
              src={data.profile.avatarUrl}
              alt={activeUserName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-5 h-5 text-[#143A2A]" />
          )}
        </div>

        <div className="min-w-0 text-left">
          <h2 className="font-display text-sm sm:text-base font-bold text-[#1A241E] tracking-tight truncate">
            {activeUserName}
          </h2>

          <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-[#5C6760]">
            <span className="text-[#1E5C3E] font-semibold">
              {data.profile.title || 'Administrador'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#5C6760] truncate tabular-nums">
              Acceso: {lastLoginDate}
            </span>
          </div>
        </div>
      </div>

      {/* Acción rápida para cambiar entre usuarios creados (la edición vive solo en el menú lateral) */}
      <div ref={dropdownRef} className="relative shrink-0">
        <button
          type="button"
          onClick={() => setIsSwitcherOpen((prev) => !prev)}
          className="px-3.5 py-2 rounded-xl bg-[#143A2A] hover:bg-[#0E291D] flex items-center gap-1.5 text-xs font-semibold text-white cursor-pointer shrink-0 transition-all active:scale-95 whitespace-nowrap shadow-xs"
          title="Cambiar rápidamente entre usuarios creados"
          aria-expanded={isSwitcherOpen}
          aria-haspopup="listbox"
        >
          <Users className="w-3.5 h-3.5 text-[#E6B84C]" />
          <span className="hidden xs:inline">Cambiar</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-white/80 transition-transform duration-150 ${
              isSwitcherOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isSwitcherOpen && (
          <div
            role="listbox"
            aria-label="Usuarios creados"
            className="absolute right-0 mt-2 w-64 bg-white border border-[#143A2A]/15 rounded-2xl shadow-xl overflow-hidden z-40 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="px-3.5 py-2.5 bg-[#FBF9F5] border-b border-[#143A2A]/10 flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#1A241E]">
                Usuarios creados
              </span>
              <span className="text-[11px] font-mono text-[#5C6760]">
                {profiles.length}
              </span>
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-[#143A2A]/8">
              {profiles.map((p) => {
                const isActive = p.id === activeProfileId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => handleSelectProfile(p.id)}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                      isActive ? 'bg-[#143A2A]/6' : 'hover:bg-[#F4F1EA]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-8 h-8 rounded-lg overflow-hidden bg-[#F4F1EA] border flex items-center justify-center shrink-0"
                        style={{ borderColor: p.colorTag || '#E6B84C' }}
                      >
                        {p.avatarUrl ? (
                          <img
                            src={p.avatarUrl}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-4 h-4 text-[#143A2A]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="block text-xs font-bold text-[#1A241E] truncate">
                          {p.name}
                        </span>
                        <span className="block text-[10px] text-[#5C6760] truncate">
                          {p.title || 'Administrador'}
                        </span>
                      </div>
                    </div>

                    {isActive && (
                      <Check className="w-4 h-4 text-[#1E5C3E] shrink-0 stroke-[2.5]" />
                    )}
                  </button>
                );
              })}
            </div>

            {profiles.length === 1 && (
              <div className="px-3.5 py-2 bg-[#FBF9F5] border-t border-[#143A2A]/10 text-[10px] text-[#5C6760] leading-snug">
                Crea o edita usuarios desde el menú lateral izquierdo.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
